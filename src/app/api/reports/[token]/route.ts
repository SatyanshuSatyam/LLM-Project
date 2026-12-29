import { loadPublicReport } from "@/lib/report-store";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ token: string }> }) {
  const { token } = await context.params;
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(token)) return Response.json({ error: "Report not found." }, { status: 404 });
  try {
    const report = await loadPublicReport(token);
    if (!report) return Response.json({ error: "Report not found." }, { status: 404 });
    return Response.json(report, { headers: { "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600" } });
  } catch {
    return Response.json({ error: "Report is temporarily unavailable." }, { status: 503 });
  }
}
