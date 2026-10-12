import { NextResponse } from "next/server";
import { ingestDiagnosis, type DiagnosisPayload } from "@/lib/engine/ingest";
import { env } from "@/lib/util/env";
import { readSigned } from "@/lib/util/ingest-guard";
import { contactToken } from "@/lib/util/sign";

/** WF-03 desde el sitio (apps/marketing → /api/diagnosis). El CRM recalcula el diagnóstico. */
export async function POST(request: Request) {
  const read = await readSigned(request);
  if (read instanceof NextResponse) return read;
  try {
    const result = await ingestDiagnosis(read.body as DiagnosisPayload);
    if (!result.ok) return NextResponse.json(result, { status: 422 });
    return NextResponse.json({ ok: true, created: result.created, contactToken: contactToken(env.ingestSecret, result.contactId) }, { status: 201 });
  } catch (e) {
    console.error(JSON.stringify({ level: "error", msg: "ingest_diagnosis_failed", error: String(e) }));
    return NextResponse.json({ ok: false, error: "internal" }, { status: 500 });
  }
}
