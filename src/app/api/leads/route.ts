import { reservePublicRequest, supabaseAdminFetch } from "@/lib/supabase-admin";
import { getPublicSiteUrl } from "@/lib/site-url";

export const runtime = "nodejs";
const spendRanges = ["under-1k", "1k-5k", "5k-20k", "20k-plus", "prefer-not-to-say"];

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Enter a valid email address." }, { status: 400 }); }
  if (!isObject(body) || typeof body.token !== "string" || !/^[A-Za-z0-9_-]{40,}$/.test(body.token)
    || typeof body.email !== "string" || body.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)
    || body.consent !== true) {
    return Response.json({ error: "Enter a valid email and agree to receive this report." }, { status: 400 });
  }
  const company = optionalText(body.company, 160);
  const role = optionalText(body.role, 120);
  const spendRange = body.spendRange === "" || body.spendRange === undefined ? null : body.spendRange;
  if (company === false || role === false || (spendRange !== null && (typeof spendRange !== "string" || !spendRanges.includes(spendRange)))) {
    return Response.json({ error: "Check the optional details and try again." }, { status: 400 });
  }
  try {
    const allowed = await reservePublicRequest(request, 10);
    if (allowed === null) return Response.json({ error: "Report delivery is not configured yet." }, { status: 503 });
    if (!allowed) return Response.json({ error: "Too many requests. Please wait 15 minutes and try again." }, { status: 429 });

    const query = new URLSearchParams({ select: "id", share_token: `eq.${body.token}`, limit: "1" });
    const reports = await supabaseAdminFetch<Array<{ id: string }>>(`workload_reports?${query}`);
    if (!reports[0]?.id) return Response.json({ error: "This report link is unavailable. Save the report again." }, { status: 404 });
    const email = body.email.trim();
    const wantsPriceAlert = body.wantsPriceAlert === true;
    const rows = await supabaseAdminFetch<Array<{ id: string }>>("leads?on_conflict=report_id,email_normalized", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify({ report_id: reports[0].id, email, email_normalized: email.toLowerCase(), company, role, spend_range: spendRange, wants_price_alert: wantsPriceAlert }),
    });
    if (!rows[0]?.id) throw new Error("Lead storage did not return a record.");

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM;
    if (!apiKey || !from) return Response.json({ saved: true, emailSent: false, message: "Your request was saved, but report email is not configured yet. Use the report link shown on the page." }, { status: 200 });
    const siteUrl = getPublicSiteUrl(request);
    if (!siteUrl) return Response.json({ saved: true, emailSent: false, message: "Your request was saved, but the public site URL is not configured. Use the report link shown on the page." }, { status: 200 });
    const reportUrl = new URL(`/report/${body.token}`, siteUrl).toString();
    const escapedUrl = escapeHtml(reportUrl);
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": `report/${rows[0].id}` },
      body: JSON.stringify({ from, to: [email], subject: "Your Meterwise LLM cost estimate", html: `<p>Your report is ready.</p><p><a href="${escapedUrl}">View your shared cost estimate</a></p><p>This estimate is based on the workload assumptions you entered and is not a provider quote.</p>`, text: `Your report is ready: ${reportUrl}\n\nThis estimate is based on your assumptions and is not a provider quote.` }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!emailResponse.ok) return Response.json({ saved: true, emailSent: false, message: "Your request was saved, but the email could not be sent. Keep the report link shown on the page." }, { status: 200 });
    return Response.json({ saved: true, emailSent: true, message: "Your report link has been emailed." }, { status: 200 });
  } catch {
    return Response.json({ error: "Could not save or email the report. You can still use the share link on this page." }, { status: 503 });
  }
}

function optionalText(value: unknown, max: number): string | null | false {
  if (value === undefined || value === "") return null;
  if (typeof value !== "string" || value.length > max) return false;
  return value.trim() || null;
}
function isObject(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }
function escapeHtml(value: string) { return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!); }
