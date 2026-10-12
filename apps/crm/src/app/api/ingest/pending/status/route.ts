import { NextResponse } from "next/server";
import { pendingStatus } from "@/lib/engine/verification";
import { env } from "@/lib/util/env";
import { readSigned } from "@/lib/util/ingest-guard";
import { contactToken } from "@/lib/util/sign";

/** La pestaña del formulario consulta si la persona ya abrió el enlace (en otra pestaña o en el celular). */
export async function POST(request: Request) {
  const read = await readSigned(request);
  if (read instanceof NextResponse) return read;
  const { pendingId } = read.body as { pendingId?: string };
  const res = await pendingStatus(String(pendingId ?? ""));
  if (!res.ok) return NextResponse.json(res, { status: 404 });
  if ("confirmed" in res) return NextResponse.json(res);
  return NextResponse.json({ ...res, confirmed: true, contactId: undefined, contactToken: contactToken(env.ingestSecret, res.contactId) });
}
