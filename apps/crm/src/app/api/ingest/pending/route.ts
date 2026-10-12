import { NextResponse } from "next/server";
import { createPending, type PendingKind } from "@/lib/engine/verification";
import { readSigned } from "@/lib/util/ingest-guard";

/** Formulario del sitio (diagnóstico, demo, contacto) pendiente de confirmar el correo. Firmado con CRM_INGEST_SECRET. */
export async function POST(request: Request) {
  const read = await readSigned(request);
  if (read instanceof NextResponse) return read;
  const b = read.body as { kind?: PendingKind; requestId?: string; contact?: Record<string, unknown>; answers?: unknown };
  try {
    const res = await createPending({ kind: b.kind as PendingKind, requestId: b.requestId, contact: b.contact ?? {}, answers: b.answers });
    if (!res.ok) return NextResponse.json(res, { status: res.error === "too_many" ? 429 : 422 });
    return NextResponse.json(res, { status: 202 });
  } catch (e) {
    console.error(JSON.stringify({ level: "error", msg: "pending_create_failed", error: String(e) }));
    return NextResponse.json({ ok: false, error: "internal" }, { status: 500 });
  }
}
