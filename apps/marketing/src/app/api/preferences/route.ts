import { NextResponse } from "next/server";
import { crmConfigured, sendToCrm } from "@/lib/crm/client";

/**
 * Centro de preferencias (MKT-04 §5). Registra la decisión como evento de CRM:
 * - "baja" → MARKETING_UNSUBSCRIBED + MARKETING_SUPPRESSED (prioridad sobre cualquier workflow de marketing).
 * - "solo_recursos" / "todo" → preferencia de contenido.
 * Respuesta idéntica exista o no el correo, para no revelar quién está en la base.
 */
const CHOICES = ["todo", "solo_recursos", "baja"] as const;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  let body: { email?: unknown; choice?: unknown; website?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 }); }
  if (typeof body.website === "string" && body.website) return NextResponse.json({ ok: true, requestId }, { status: 202 });
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const choice = CHOICES.find((c) => c === body.choice);
  if (!EMAIL.test(email) || !choice) return NextResponse.json({ ok: false, error: "validation", requestId }, { status: 422 });

  const crmEvents = choice === "baja" ? ["MARKETING_UNSUBSCRIBED", "MARKETING_SUPPRESSED"] : ["PREFERENCES_UPDATED"];
  if (crmConfigured()) {
    const res = await sendToCrm("/api/ingest/preferences", { email, choice });
    if (!res.ok) return NextResponse.json({ ok: false, error: "delivery_failed", requestId }, { status: 502 });
  }
  // En producción no se registra el correo completo.
  const logged = process.env.NODE_ENV === "production" ? email.replace(/^(.).*(@.*)$/, "$1***$2") : email;
  console.info(JSON.stringify({ level: "info", msg: "preferences_updated", requestId, email: logged, choice, crmEvents, at: new Date().toISOString() }));
  return NextResponse.json({ ok: true, requestId }, { status: 200 });
}
