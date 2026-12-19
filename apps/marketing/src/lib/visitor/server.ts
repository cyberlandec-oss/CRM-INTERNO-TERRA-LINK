/**
 * MKT-15 · Cookie de visitante agrodevec_vid (servidor).
 * Identificador aleatorio, sin datos personales, que solo se crea cuando el navegador ya aceptó las cookies analíticas
 * (el cliente llama a /api/track únicamente con ese consentimiento) y nunca si el navegador envía Global Privacy Control.
 */
export const VID_COOKIE = "agrodevec_vid";
/** Nombre anterior a la marca AGRODEVEC: se sigue leyendo para no perder el recorrido de quien ya aceptó. */
export const LEGACY_VID_COOKIE = "agtech_vid";
export const VID_MAX_AGE = 60 * 60 * 24 * 365; // 12 meses
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const vidCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: VID_MAX_AGE,
};

export function readCookie(request: Request, name: string): string | null {
  const m = request.headers.get("cookie")?.match(new RegExp(`(?:^|; )${name}=([^;]+)`));
  return m ? decodeURIComponent(m[1]) : null;
}

/** visitorId válido de la cookie, o null. Se usa en los formularios para unir el recorrido previo al contacto. */
export function readVisitorId(request: Request): string | null {
  const v = readCookie(request, VID_COOKIE) ?? readCookie(request, LEGACY_VID_COOKIE);
  return v && UUID.test(v) ? v : null;
}

/** Global Privacy Control: el navegador pide no ser rastreado. Se respeta siempre. */
export const gpcOn = (request: Request) => request.headers.get("sec-gpc") === "1";

/** El navegador indica en cada formulario si aceptó la analítica; sin ese permiso no se guarda la cookie agrodevec_cid. */
export const analyticsAllowed = (request: Request) => request.headers.get("x-agrodevec-analytics") === "1" && !gpcOn(request);
