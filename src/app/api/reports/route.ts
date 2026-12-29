import { randomBytes } from "node:crypto";
import { estimateMonthlyCost } from "@/lib/cost-engine";
import { isWorkloadFormState, normalizeWorkloadLine, validateWorkloads } from "@/lib/workload";
import { reservePublicRequest, supabaseAdminFetch } from "@/lib/supabase-admin";
import { getPublicSiteUrl } from "@/lib/site-url";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Report data was not valid JSON." }, { status: 400 });
  }

  if (!isObject(body) || !Array.isArray(body.lines) || !isWorkloadFormState({ version: 1, lines: body.lines })) {
    return Response.json({ error: "Check your workload values before saving a report." }, { status: 400 });
  }
  const lines = body.lines.map(normalizeWorkloadLine);
  const errors = validateWorkloads(lines);
  if (errors.length > 0) return Response.json({ error: errors.join(" ") }, { status: 400 });
  const siteUrl = getPublicSiteUrl(request);
  if (!siteUrl) return Response.json({ error: "The public site URL is not configured." }, { status: 503 });

  let allowed: boolean | null;
  try {
    allowed = await reservePublicRequest(request, 10);
  } catch {
    return Response.json({ error: "Report saving is temporarily unavailable." }, { status: 503 });
  }
  if (allowed === null) return Response.json({ error: "Report saving is not configured yet." }, { status: 503 });
  if (!allowed) return Response.json({ error: "Too many report requests. Please wait 15 minutes and try again." }, { status: 429 });

  try {
    const estimate = estimateMonthlyCost(lines);
    const token = randomBytes(32).toString("base64url");
    const rows = await supabaseAdminFetch<Array<{ id: string }>>("workload_reports", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        share_token: token,
        payload: { version: 1, lines },
      }),
    });
    if (!Array.isArray(rows) || typeof rows[0]?.id !== "string") throw new Error("Report was not saved.");
    return Response.json({ token, reportUrl: new URL(`/report/${token}`, siteUrl).toString(), estimate }, { status: 201 });
  } catch {
    return Response.json({ error: "Could not save this report. Your calculator still works in this browser." }, { status: 503 });
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
