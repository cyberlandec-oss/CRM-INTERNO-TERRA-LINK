import { NextResponse } from "next/server";
import { readGuardedJson } from "@/lib/http/guard";
import { crmConfigured, sendToCrm } from "@/lib/crm/client";
import { clientIp, limited } from "@/lib/crm/verify";

const UUID = /^[0-9a-f-]{36}$/i;

/** Reenviar el enlace de confirmación (el CRM aplica 60 s de espera y un máximo diario por correo). */
export async function POST(request: Request) {
  if (limited(`resend:${clientIp(request)}`, 6)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  const parsed = await readGuardedJson<{ pendingId?: string }>(request, { maxBytes: 2000 });
  if (!parsed.ok) return parsed.response;
  const { pendingId } = parsed.body;
  if (!crmConfigured()) return NextResponse.json({ ok: false, error: "crm_not_configured" }, { status: 503 });
  if (typeof pendingId !== "string" || !UUID.test(pendingId)) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  try {
    const res = await sendToCrm<{ ok: boolean; error?: string; waitSeconds?: number; testLink?: string | null }>("/api/ingest/pending/resend", { pendingId });
    return NextResponse.json(res.body ?? { ok: false }, { status: res.status });
  } catch {
    return NextResponse.json({ ok: false, error: "delivery_failed" }, { status: 502 });
  }
}
