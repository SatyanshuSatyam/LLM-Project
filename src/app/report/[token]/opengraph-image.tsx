import { ImageResponse } from "next/og";
import { loadPublicReport } from "@/lib/report-store";

export const alt = "Shared Meterwise LLM cost estimate";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
type Props = { params: Promise<{ token: string }> };

export default async function OpenGraphImage({ params }: Props) {
  const { token } = await params;
  const report = /^[A-Za-z0-9_-]{40,}$/.test(token) ? await loadPublicReport(token).catch(() => null) : null;
  const savings = report?.estimate.estimatedMonthlySavings ?? 0;
  const savingsLabel = savings >= 0 ? `Potential savings: $${savings.toFixed(2)} / month` : `Scenario costs $${Math.abs(savings).toFixed(2)} more / month`;
  return new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 72, background: "#101d27", color: "#f4f2ec", fontFamily: "sans-serif" }}><div style={{ color: "#84d9bd", fontSize: 28 }}>METERWISE · LLM COST ESTIMATE</div><div style={{ marginTop: 44, fontSize: 54, fontWeight: 700 }}>Shared workload estimate</div><div style={{ marginTop: 28, fontSize: 34 }}>{report ? savingsLabel : "See workload cost and assumptions"}</div><div style={{ marginTop: 36, fontSize: 24, color: "#bdc9c9" }}>An estimate based on saved assumptions, not a provider quote.</div></div>, size);
}
