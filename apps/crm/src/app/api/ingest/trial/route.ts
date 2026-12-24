import { NextResponse } from "next/server";
import { ingestTrialEvent, type TrialEventPayload } from "@/lib/trial/engine";
import { tlEnv, verifyTl } from "@/lib/trial/terralink";

/**
 * Eventos de uso AGREGADOS de la demo de autoservicio enviados por Terra Link (MKT-16 §6). Firma propia:
 * X-TL-Timestamp (segundos) + X-TL-Signature = hex(HMAC-SHA256(TERRA_LINK_DEMO_SECRET, `timestamp.cuerpo`)).
 */
export async function POST(request: Request) {
  if (!tlEnv.secret || tlEnv.secret.length < 32) return NextResponse.json({ ok: false, error: "trial_ingest_not_configured" }, { status: 503 });
  const raw = await request.text();
  if (raw.length > 8_000) return NextResponse.json({ ok: false, error: "too_large" }, { status: 413 });
  if (!verifyTl(tlEnv.secret, raw, request.headers.get("x-tl-timestamp"), request.headers.get("x-tl-signature"))) {
    return NextResponse.json({ ok: false, error: "invalid_signature" }, { status: 401 });
  }
  let body: TrialEventPayload;
  try { body = JSON.parse(raw); } catch { return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 }); }
  try {
    const r = await ingestTrialEvent(body);
    // Una demo desconocida se acepta sin efecto (200): Terra Link no debe reintentar para siempre.
    return NextResponse.json(r, { status: r.ok || r.error === "demo desconocida" ? 200 : 422 });
  } catch (e) {
    console.error(JSON.stringify({ level: "error", msg: "ingest_trial_failed", error: String(e) }));
    return NextResponse.json({ ok: false, error: "internal" }, { status: 500 });
  }
}
