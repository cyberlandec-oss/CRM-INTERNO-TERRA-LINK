import { createHmac } from "node:crypto";

/**
 * Cliente del CRM interno (apps/crm). Firma cada envío con HMAC-SHA256 (CRM_INGEST_SECRET).
 * Sin CRM_URL configurada el sitio sigue funcionando y solo registra el lead en el log (comportamiento anterior).
 */
export const CRM_COOKIE = "agrodevec_cid";
/** Nombre anterior a la marca AGRODEVEC: se sigue leyendo y se borra al retirar el permiso. */
export const LEGACY_CRM_COOKIE = "agtech_cid";

export function crmConfigured(): boolean {
  return Boolean(process.env.CRM_URL && (process.env.CRM_INGEST_SECRET ?? "").length >= 32);
}

export async function sendToCrm<T = Record<string, unknown>>(path: "/api/ingest/lead" | "/api/ingest/diagnosis" | "/api/ingest/event" | "/api/ingest/preferences" | "/api/ingest/pending" | "/api/ingest/pending/confirm" | "/api/ingest/pending/status" | "/api/ingest/pending/resend" | "/api/ingest/web" | "/api/ingest/web/forget" | "/api/ingest/consent" | "/api/ingest/content", payload: unknown): Promise<{ ok: boolean; status: number; body: T | null }> {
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
    const body = (await res.json().catch(() => null)) as T | null;
    return { ok: res.ok, status: res.status, body };
  } finally {
    clearTimeout(timer);
  }
}

/** Cookie firmada por el CRM que identifica al contacto en visitas posteriores (sin datos personales). */
export const crmCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 180,
};
