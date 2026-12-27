import { NextResponse } from "next/server";
import { CAMPANAS } from "@/campanas";
import { crmConfigured, limited, sendToCrm } from "@/lib/crm";
import { clientIp, readGuardedJson } from "@/lib/guard";

type Confirmed = { ok: true; kind: string; firstName: string; resourceId?: string; alreadyConfirmed?: boolean };

/** /confirmar envía aquí el token del correo (POST: los antivirus de correo no lo «abren» por la persona). */
export async function POST(request: Request) {
  if (limited(`confirm:${clientIp(request)}`, 20)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  const parsed = await readGuardedJson<{ token?: string }>(request, { maxBytes: 2000 });
  if (!parsed.ok) return parsed.response;
  const { token } = parsed.body;
  if (!crmConfigured()) return NextResponse.json({ ok: false, error: "crm_not_configured" }, { status: 503 });
  if (typeof token !== "string" || token.length < 20 || token.length > 100) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  try {
    const res = await sendToCrm<Confirmed | { ok: false; error: string }>("/api/ingest/pending/confirm", { token });
    if (!res.ok || !res.body?.ok) return NextResponse.json({ ok: false, error: (res.body as { error?: string } | null)?.error ?? "invalid" }, { status: res.status >= 500 ? 502 : 410 });
    const body = res.body as Confirmed;
    // Solo se entrega un recurso que alguna campaña ofrece.
    const recurso = body.resourceId ? Object.values(CAMPANAS).map((c) => c.recurso).find((r) => r?.id === body.resourceId) : undefined;
    const campana = Object.values(CAMPANAS).find((c) => (body.kind === "demo" ? !c.recurso : c.recurso?.id === body.resourceId))?.slug ?? null;
    return NextResponse.json({ ok: true, kind: body.kind === "demo" ? "demo" : "resource", campana, firstName: body.firstName, alreadyConfirmed: Boolean(body.alreadyConfirmed), recurso: recurso ? { titulo: recurso.titulo, href: recurso.archivo, detalle: recurso.detalle } : null });
  } catch (e) {
    console.error(JSON.stringify({ level: "error", msg: "landing_confirm_failed", error: String(e) }));
    return NextResponse.json({ ok: false, error: "delivery_failed" }, { status: 502 });
  }
}
