import { NextResponse } from "next/server";
import { recordConsentDecision } from "@/lib/engine/web";
import { readSigned } from "@/lib/util/ingest-guard";

/** Conteo anónimo de decisiones del banner de cookies (sin identificadores). */
export async function POST(request: Request) {
  const read = await readSigned(request);
  if (read instanceof NextResponse) return read;
  const { decision } = read.body as { decision?: string };
  const ok = await recordConsentDecision(String(decision ?? ""));
  return NextResponse.json({ ok }, { status: ok ? 202 : 422 });
}
