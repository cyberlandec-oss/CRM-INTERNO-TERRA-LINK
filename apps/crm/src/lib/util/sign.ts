import { createHmac, timingSafeEqual } from "node:crypto";

/** Firma HMAC-SHA256 de las llamadas sitio → CRM: cabeceras x-crm-timestamp y x-crm-signature = hmac(ts + "." + cuerpo). */
export function signBody(secret: string, body: string, timestamp = Date.now().toString()) {
  const signature = createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex");
  return { timestamp, signature };
}

export function verifyBody(secret: string, body: string, timestamp: string | null, signature: string | null, maxSkewMs = 5 * 60_000): boolean {
  if (!secret || !timestamp || !signature || !/^\d{10,16}$/.test(timestamp) || !/^[a-f0-9]{64}$/.test(signature)) return false;
  if (Math.abs(Date.now() - Number(timestamp)) > maxSkewMs) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${body}`).digest();
  const given = Buffer.from(signature, "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Token de contacto para el sitio (cookie agrodevec_cid): id + firma. No revela datos personales. */
export function contactToken(secret: string, contactId: string) {
  const sig = createHmac("sha256", secret).update(`cid.${contactId}`).digest("base64url").slice(0, 32);
  return `${contactId}.${sig}`;
}

export function readContactToken(secret: string, token: string | null | undefined): string | null {
  if (!token || !secret) return null;
  const i = token.lastIndexOf(".");
  if (i < 1) return null;
  const id = token.slice(0, i);
  const expected = contactToken(secret, id);
  const a = Buffer.from(expected);
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}
