import { NextResponse } from "next/server";
import { readGuardedJson } from "@/lib/http/guard";
import { crmConfigured, sendToCrm } from "@/lib/crm/client";
import { analyticsAllowed } from "@/lib/visitor/server";
import { clientIp, confirmedResponse, limited, type CrmConfirmed } from "@/lib/crm/verify";

const UUID = /^[0-9a-f-]{36}$/i;

/** La pestaña del formulario consulta cada pocos segundos si la persona ya confirmó su correo. */
export async function POST(request: Request) {
  if (limited(`status:${clientIp(request)}`, 400)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  const parsed = await readGuardedJson<{ pendingId?: string }>(request, { maxBytes: 2000 });
  if (!parsed.ok) return parsed.response;
  const { pendingId } = parsed.body;
  if (!crmConfigured()) return NextResponse.json({ ok: false, error: "crm_not_configured" }, { status: 503 });
  if (typeof pendingId !== "string" || !UUID.test(pendingId)) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  try {
    const res = await sendToCrm<(CrmConfirmed & { confirmed: true }) | { ok: true; confirmed: false; expired: boolean } | { ok: false }>("/api/ingest/pending/status", { pendingId });
    const b = res.body;
    if (!res.ok || !b || !b.ok) return NextResponse.json({ ok: false, error: "invalid" }, { status: 404 });
    if ("confirmed" in b && b.confirmed === false) return NextResponse.json({ ok: true, confirmed: false, expired: b.expired });
    return confirmedResponse(b as CrmConfirmed, analyticsAllowed(request));
  } catch {
    return NextResponse.json({ ok: false, error: "delivery_failed" }, { status: 502 });
  }
}
