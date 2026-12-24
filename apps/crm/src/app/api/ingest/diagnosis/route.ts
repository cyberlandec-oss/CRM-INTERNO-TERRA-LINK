import { NextResponse } from "next/server";
import { ingestDiagnosis, type DiagnosisPayload } from "@/lib/engine/ingest";
import { env } from "@/lib/util/env";
import { linkVisitor } from "@/lib/engine/web";
import { readSigned } from "@/lib/util/ingest-guard";
import { contactToken } from "@/lib/util/sign";

/** WF-03 desde el sitio (apps/marketing → /api/diagnosis). El CRM recalcula el diagnóstico. */
export async function POST(request: Request) {
  const read = await readSigned(request);
  if (read instanceof NextResponse) return read;
  try {
    const body = read.body as DiagnosisPayload;
    if (body?.contact) delete body.contact.emailVerified; // solo lo marca el CRM al confirmar el correo
    const result = await ingestDiagnosis(body);
    const vid = (read.body as { visitorId?: string; contact?: { visitorId?: string } }).visitorId ?? (read.body as { contact?: { visitorId?: string } }).contact?.visitorId;
    if (result.ok && vid) await linkVisitor(vid, result.contactId).catch(() => undefined);
    if (!result.ok) return NextResponse.json(result, { status: 422 });
    return NextResponse.json({ ok: true, created: result.created, contactToken: contactToken(env.ingestSecret, result.contactId) }, { status: 201 });
  } catch (e) {
    console.error(JSON.stringify({ level: "error", msg: "ingest_diagnosis_failed", error: String(e) }));
    return NextResponse.json({ ok: false, error: "internal" }, { status: 500 });
  }
}
