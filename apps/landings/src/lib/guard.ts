import { NextResponse } from "next/server";

/**
 * Protección común de las APIs públicas (copia de apps/marketing/src/lib/http/guard.ts) (auditoría de seguridad 2026-12-27).
 *
 * - IP del cliente: detrás de un proxy inverso (Nginx, Caddy, balanceador) la cabecera X-Forwarded-For la completa el
 *   proxy AÑADIENDO la IP real al final. El primer valor lo puede inventar cualquiera, así que se toma el valor que puso
 *   el último proxy de confianza: TRUSTED_PROXY_HOPS (por defecto 1) posiciones desde el final. Sin proxy (0) se usa
 *   X-Real-IP si existe. Sirve solo para los límites de frecuencia.
 * - Origen: el navegador envía Origin en cada POST. Se rechaza si no es el propio sitio (bloquea envíos desde otras
 *   páginas: CSRF, falsos consentimientos o visitas inventadas). Las llamadas sin Origin (herramientas, servidor a
 *   servidor) se aceptan solo con Sec-Fetch-Site ausente o same-origin.
 * - Cuerpo: solo application/json y como máximo `maxBytes` (16 KB por defecto).
 */
export function clientIp(request: Request): string {
  const hops = Math.max(0, Number.parseInt(process.env.TRUSTED_PROXY_HOPS ?? "1", 10) || 0);
  const xff = (request.headers.get("x-forwarded-for") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (hops > 0 && xff.length >= hops) return xff[xff.length - hops];
  return request.headers.get("x-real-ip")?.trim() || "local";
}

function allowedOrigins(): Set<string> {
  const list = [process.env.NEXT_PUBLIC_LANDINGS_URL, ...(process.env.ALLOWED_ORIGINS ?? "").split(",")].map((s) => (s ?? "").trim().replace(/\/$/, "")).filter(Boolean);
  return new Set(list);
}

export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  if (!origin) return !site || site === "same-origin" || site === "none";
  if (origin === "null") return false;
  if (allowedOrigins().has(origin)) return true;
  // Mismo host que atiende la petición (útil en desarrollo y en vistas previas con otro dominio).
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return Boolean(host) && new URL(origin).host === host;
  } catch {
    return false;
  }
}

export type GuardResult<T> = { ok: true; body: T } | { ok: false; response: NextResponse };

/** Origen + tipo de contenido + tamaño + JSON válido. Úselo al inicio de cada POST público. */
export async function readGuardedJson<T = Record<string, unknown>>(request: Request, opts: { maxBytes?: number; allowText?: boolean } = {}): Promise<GuardResult<T>> {
  if (!sameOrigin(request)) return { ok: false, response: NextResponse.json({ ok: false, error: "forbidden_origin" }, { status: 403 }) };
  const type = (request.headers.get("content-type") ?? "").toLowerCase();
  const jsonType = type.startsWith("application/json");
  // sendBeacon envía text/plain: solo se admite donde se pide explícitamente (registro de visitas y consentimiento).
  if (!jsonType && !(opts.allowText && type.startsWith("text/plain"))) return { ok: false, response: NextResponse.json({ ok: false, error: "unsupported_media_type" }, { status: 415 }) };
  const max = opts.maxBytes ?? 16_000;
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > max) return { ok: false, response: NextResponse.json({ ok: false, error: "too_large" }, { status: 413 }) };
  const raw = await request.text();
  if (Buffer.byteLength(raw) > max) return { ok: false, response: NextResponse.json({ ok: false, error: "too_large" }, { status: 413 }) };
  try {
    const body = JSON.parse(raw) as T;
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("no es un objeto");
    return { ok: true, body };
  } catch {
    return { ok: false, response: NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 }) };
  }
}

/** Limita objetos libres que vienen del navegador (p. ej. atribución utm): solo claves y textos cortos. */
export function smallRecord(v: unknown, maxKeys = 20, maxLen = 200): Record<string, string> | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const out: Record<string, string> = {};
  for (const [k, val] of Object.entries(v as Record<string, unknown>).slice(0, maxKeys)) {
    if (!/^[a-z0-9_]{1,40}$/i.test(k)) continue;
    if (typeof val === "string") out[k] = val.slice(0, maxLen);
    else if (val && typeof val === "object" && !Array.isArray(val)) {
      // atribución con primer y último toque: un nivel más
      const inner = smallRecord(val, maxKeys, maxLen);
      if (inner) out[k] = JSON.stringify(inner).slice(0, 2000);
    }
  }
  return out;
}
