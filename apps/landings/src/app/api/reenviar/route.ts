import { NextResponse } from "next/server";
import { crmConfigured, limited, sendToCrm } from "@/lib/crm";
import { clientIp, readGuardedJson } from "@/lib/guard";

/** Reenvía el correo de confirmación (el CRM aplica su propia espera entre envíos y el límite diario). */
export async function POST(request: Request) {
  if (limited(`resend:${clientIp(request)}`, 6)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  const parsed = await readGuardedJson<{ pendingId?: string }>(request, { maxBytes: 500 });
  if (!parsed.ok) return parsed.response;
  const id = parsed.body.pendingId;
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  if (!crmConfigured()) return NextResponse.json({ ok: false, error: "crm_not_configured" }, { status: 503 });
  const res = await sendToCrm<{ ok: boolean; error?: string; waitSeconds?: number; testLink?: string | null }>("/api/ingest/pending/resend", { pendingId: id });
  // La espera entre envíos (429 del CRM) es parte normal del flujo: se responde 200 con ok:false y waitSeconds.
  const status = res.status === 429 ? 200 : res.status;
  return NextResponse.json(res.body ?? { ok: false }, { status });
}
