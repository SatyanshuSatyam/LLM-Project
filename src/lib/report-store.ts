import { estimateMonthlyCost, type CostEstimate } from "./cost-engine.ts";
import { isWorkloadFormState, normalizeWorkloadLine, type WorkloadLine } from "./workload.ts";
import { supabaseAdminFetch } from "./supabase-admin.ts";

export type PublicReport = {
  id: string;
  createdAt: string;
  lines: WorkloadLine[];
  estimate: CostEstimate;
};

export async function loadPublicReport(token: string): Promise<PublicReport | null> {
  const query = new URLSearchParams({ select: "id,payload,created_at", share_token: `eq.${token}`, limit: "1" });
  const rows = await supabaseAdminFetch<unknown[]>(`workload_reports?${query.toString()}`);
  if (!Array.isArray(rows) || rows.length !== 1 || !isObject(rows[0])) return null;

  const row = rows[0];
  if (typeof row.id !== "string" || typeof row.created_at !== "string" || !isWorkloadFormState(row.payload)) return null;
  const lines = row.payload.lines.map(normalizeWorkloadLine);
  try {
    return { id: row.id, createdAt: row.created_at, lines, estimate: estimateMonthlyCost(lines) };
  } catch {
    return null;
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
