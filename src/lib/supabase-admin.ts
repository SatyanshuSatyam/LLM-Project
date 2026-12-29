import { createHmac } from "node:crypto";

export type SupabaseAdminConfig = { url: string; serviceKey: string };

export function getSupabaseAdminConfig(): SupabaseAdminConfig | null {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const serviceKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && serviceKey ? { url, serviceKey } : null;
}

/** Server-only helper: never import this module from a client component. */
export async function supabaseAdminFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const config = getSupabaseAdminConfig();
  if (!config) throw new Error("Supabase server configuration is missing.");

  const response = await fetch(`${config.url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: config.serviceKey,
      ...(config.serviceKey.startsWith("sb_secret_") ? {} : { Authorization: `Bearer ${config.serviceKey}` }),
      "Content-Type": "application/json",
      ...init.headers,
    },
    cache: "no-store",
  });
  if (!response.ok) {
    // Do not return Supabase error bodies to visitors; they can contain schema details.
    throw new Error(`Supabase request failed with status ${response.status}.`);
  }
  if (response.status === 204) return undefined as T;
  return await response.json() as T;
}

/**
 * Hash the network address before it reaches the database. This relies on the
 * hosting platform to overwrite the forwarding headers; client IP headers are
 * not trustworthy when the app is run outside a managed reverse proxy.
 */
export function getRequestIpHash(request: Request): string | null {
  const secret = process.env.RATE_LIMIT_HASH_SECRET;
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const address = request.headers.get("x-real-ip")?.trim() || forwarded;
  if (!secret || secret.length < 32 || !address || address.length > 80) return null;
  return createHmac("sha256", secret).update(address).digest("hex");
}

export async function reservePublicRequest(request: Request, limit = 10): Promise<boolean | null> {
  const config = getSupabaseAdminConfig();
  const ipHash = getRequestIpHash(request);
  if (!config || !ipHash) return null;
  const result = await supabaseAdminFetch<boolean>("rpc/reserve_public_request", {
    method: "POST",
    body: JSON.stringify({ p_ip_hash: ipHash, p_ip_limit: limit }),
  });
  return result;
}

export type AiReservation = { allowed: boolean; reason?: string; reservation_id?: string; day_utc?: string };

export async function reserveAiRequest(request: Request): Promise<AiReservation | null> {
  const config = getSupabaseAdminConfig();
  const ipHash = getRequestIpHash(request);
  if (!config || !ipHash) return null;
  return await supabaseAdminFetch<AiReservation>("rpc/reserve_ai_request", {
    method: "POST",
    body: JSON.stringify({
      p_ip_hash: ipHash,
      p_ip_limit: 10,
      p_reservation_usd: 0.01,
      p_daily_cap_usd: 5,
    }),
  });
}
