import { NextResponse } from "next/server";
import { readGuardedJson } from "@/lib/http/guard";
import { crmConfigured, sendToCrm } from "@/lib/crm/client";
import { analyticsAllowed } from "@/lib/visitor/server";
import { clientIp, confirmedResponse, limited, type CrmConfirmed } from "@/lib/crm/verify";

/** /confirmar envía aquí el token del enlace (POST, para que los antivirus de correo no lo «abran» por la persona). */
export async function POST(request: Request) {
  if (limited(`confirm:${clientIp(request)}`, 20)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  const parsed = await readGuardedJson<{ token?: string }>(request, { maxBytes: 2000 });
  if (!parsed.ok) return parsed.response;
  const { token } = parsed.body;
  if (!crmConfigured()) return NextResponse.json({ ok: false, error: "crm_not_configured" }, { status: 503 });
  if (typeof token !== "string" || token.length < 20 || token.length > 100) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  try {
    const res = await sendToCrm<CrmConfirmed | { ok: false; error: string }>("/api/ingest/pending/confirm", { token });
    if (!res.ok || !res.body?.ok) return NextResponse.json({ ok: false, error: (res.body as { error?: string } | null)?.error ?? "invalid" }, { status: res.status === 500 ? 502 : 410 });
    return confirmedResponse(res.body, analyticsAllowed(request));
  } catch (e) {
    console.error(JSON.stringify({ level: "error", msg: "verify_confirm_failed", error: String(e) }));
    return NextResponse.json({ ok: false, error: "delivery_failed" }, { status: 502 });
  }
}
