import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Cliente del contrato CRM ↔ Terra Link para la demo de autoservicio (MKT-16 §9; Terra Link docs/09 y ADR-0010).
 *
 * Firma: X-TL-Timestamp (epoch en SEGUNDOS) y X-TL-Signature = hex(HMAC-SHA256(secreto, `timestamp.cuerpo`)) sobre el
 * cuerpo exacto que se envía. Es un secreto PROPIO (TERRA_LINK_DEMO_SECRET), distinto del de ingreso del sitio.
 * El CRM nunca escribe en la base de Terra Link ni conoce contraseñas: Terra Link crea la organización de demo, invita
 * a la persona como administradora y devuelve el enlace de acceso UNA vez; el CRM lo envía en T0 y no lo guarda.
 */
export const tlEnv = {
  apiUrl: (process.env.TERRA_LINK_API_URL ?? "").replace(/\/$/, ""),
  secret: process.env.TERRA_LINK_DEMO_SECRET ?? "",
};

export function terraLinkConfigured(): boolean {
  return Boolean(tlEnv.apiUrl && tlEnv.secret.length >= 32);
}

export function signTl(secret: string, body: string, timestamp = String(Math.floor(Date.now() / 1000))) {
  return { timestamp, signature: createHmac("sha256", secret).update(`${timestamp}.${body}`, "utf8").digest("hex") };
}

/** Verifica un evento firmado por Terra Link (segundos, ventana de 5 minutos, tiempo constante). */
export function verifyTl(secret: string, body: string, timestamp: string | null, signature: string | null, windowSeconds = 300, nowMs = Date.now()): boolean {
  if (!secret || secret.length < 32 || !timestamp || !signature || !/^\d{10}$/.test(timestamp) || !/^[a-f0-9]{64}$/.test(signature)) return false;
  if (Math.abs(nowMs / 1000 - Number(timestamp)) > windowSeconds) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${body}`, "utf8").digest();
  const given = Buffer.from(signature, "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export type ProvisionRequest = {
  trial_ref: string;
  company: string;
  contact: { email: string; first_name: string; last_name: string };
  profile: "EXPORTER" | "COOP" | "BUYER";
  duration_days: 3 | 5;
  focus_blocks?: string[];
  country?: string;
};

export type TlTrial = {
  id: string;
  trial_ref: string;
  organization_id: string;
  status: string;
  expires_at: string;
  sample_data_status: string;
  idempotent?: boolean;
  invitation_link?: string | null;
};

export class TerraLinkError extends Error {
  constructor(readonly status: number, readonly code: string, message: string) {
    super(message);
  }
}

async function call<T>(path: string, body: unknown, fetchImpl: typeof fetch = fetch): Promise<T> {
  if (!terraLinkConfigured()) throw new TerraLinkError(0, "NOT_CONFIGURED", "Falta TERRA_LINK_API_URL o TERRA_LINK_DEMO_SECRET (≥ 32 caracteres).");
  const raw = JSON.stringify(body ?? {});
  const { timestamp, signature } = signTl(tlEnv.secret, raw);
  let res: Response;
  try {
    res = await fetchImpl(`${tlEnv.apiUrl}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-tl-timestamp": timestamp, "x-tl-signature": signature },
      body: raw,
      signal: AbortSignal.timeout(20_000), // la confirmación del correo espera esta respuesta; si tarda, ERROR_PROVISION y el motor reintenta (idempotente por trial_ref)
    });
  } catch (e) {
    throw new TerraLinkError(0, "UNREACHABLE", `Terra Link no responde: ${e instanceof Error ? e.message : String(e)}`);
  }
  const text = await res.text();
  let json: { error?: { code?: string; message?: string } } & Record<string, unknown> = {};
  try { json = text ? JSON.parse(text) : {}; } catch { /* cuerpo no JSON */ }
  if (!res.ok) throw new TerraLinkError(res.status, json.error?.code ?? `HTTP_${res.status}`, json.error?.message ?? `Terra Link respondió ${res.status}`);
  return json as T;
}

export const terraLink = {
  provision: (req: ProvisionRequest, f?: typeof fetch) => call<TlTrial>("/api/v1/provisioning/demo-trials", req, f),
  status: (ref: string, f?: typeof fetch) => call<TlTrial>(`/api/v1/provisioning/demo-trials/${encodeURIComponent(ref)}/status`, {}, f),
  extend: (ref: string, days: number, f?: typeof fetch) => call<TlTrial>(`/api/v1/provisioning/demo-trials/${encodeURIComponent(ref)}/extend`, { days }, f),
  suspend: (ref: string, reason: string, f?: typeof fetch) => call<TlTrial>(`/api/v1/provisioning/demo-trials/${encodeURIComponent(ref)}/suspend`, { reason }, f),
  reissue: (ref: string, f?: typeof fetch) => call<TlTrial>(`/api/v1/provisioning/demo-trials/${encodeURIComponent(ref)}/reissue-invitation`, {}, f),
};
