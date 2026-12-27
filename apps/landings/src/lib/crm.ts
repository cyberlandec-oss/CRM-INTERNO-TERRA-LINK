import { createHmac } from "node:crypto";

/**
 * Cliente del CRM interno (apps/crm): mismo canal firmado que el sitio (HMAC-SHA256 con CRM_INGEST_SECRET).
 * Las landings solo usan el flujo con confirmación del correo: el lead entra al CRM cuando la persona confirma.
 */
export function crmConfigured(): boolean {
  return Boolean(process.env.CRM_URL && (process.env.CRM_INGEST_SECRET ?? "").length >= 32);
}

type CrmPath = "/api/ingest/pending" | "/api/ingest/pending/confirm" | "/api/ingest/pending/resend" | "/api/ingest/consent";

export async function sendToCrm<T = Record<string, unknown>>(path: CrmPath, payload: unknown): Promise<{ ok: boolean; status: number; body: T | null }> {
  const base = (process.env.CRM_URL ?? "").replace(/\/$/, "");
  const raw = JSON.stringify(payload);
  const timestamp = Date.now().toString();
  const signature = createHmac("sha256", process.env.CRM_INGEST_SECRET ?? "").update(`${timestamp}.${raw}`).digest("hex");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(base + path, {
      method: "POST",
      headers: { "content-type": "application/json", "x-crm-timestamp": timestamp, "x-crm-signature": signature },
      body: raw,
      signal: controller.signal,
      cache: "no-store",
    });
    return { ok: res.ok, status: res.status, body: (await res.json().catch(() => null)) as T | null };
  } finally {
    clearTimeout(timer);
  }
}

const hits = new Map<string, number[]>();
/** Límite de frecuencia en memoria (por IP y acción). */
export function limited(key: string, max: number, windowMs = 10 * 60_000): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > max;
}
