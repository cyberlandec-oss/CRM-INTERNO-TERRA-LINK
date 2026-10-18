import { NextResponse } from "next/server";
import { forgetVisitor } from "@/lib/engine/web";
import { readSigned } from "@/lib/util/ingest-guard";

/** Retiro del consentimiento de analítica: se borran el visitante y sus páginas. */
export async function POST(request: Request) {
  const read = await readSigned(request);
  if (read instanceof NextResponse) return read;
  const { visitorId } = read.body as { visitorId?: string };
  const deleted = await forgetVisitor(String(visitorId ?? ""));
  return NextResponse.json({ ok: true, deleted });
}
