import { NextResponse } from "next/server";
import { env } from "./env";
import { verifyBody } from "./sign";

/** Verifica la firma HMAC de las llamadas del sitio público. Devuelve el cuerpo ya leído o una respuesta de error. */
export async function readSigned(request: Request): Promise<{ body: unknown; raw: string } | NextResponse> {
  if (!env.ingestSecret || env.ingestSecret.length < 32) {
    return NextResponse.json({ ok: false, error: "ingest_not_configured" }, { status: 503 });
  }
  const raw = await request.text();
  if (raw.length > 64_000) return NextResponse.json({ ok: false, error: "too_large" }, { status: 413 });
  const ok = verifyBody(env.ingestSecret, raw, request.headers.get("x-crm-timestamp"), request.headers.get("x-crm-signature"));
  if (!ok) return NextResponse.json({ ok: false, error: "invalid_signature" }, { status: 401 });
  try {
    return { body: JSON.parse(raw), raw };
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
}
