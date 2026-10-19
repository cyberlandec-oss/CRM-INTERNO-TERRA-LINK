import { NextResponse } from "next/server";
import { ingestContentDownload } from "@/lib/engine/ingest";
import { env } from "@/lib/util/env";
import { readSigned } from "@/lib/util/ingest-guard";
import { readContactToken } from "@/lib/util/sign";

/** Descarga de un recurso por un contacto identificado con su token firmado (sin volver a pedir el formulario). */
export async function POST(request: Request) {
  const read = await readSigned(request);
  if (read instanceof NextResponse) return read;
  const body = read.body as { contactToken?: string; resourceId?: string; cta_id?: string };
  const contactId = readContactToken(env.ingestSecret, body.contactToken);
  if (!contactId || typeof body.resourceId !== "string") return NextResponse.json({ ok: false, error: "invalid" }, { status: 422 });
  const res = await ingestContentDownload(contactId, body.resourceId, { cta_id: body.cta_id });
  return NextResponse.json(res, { status: res.ok ? 202 : 422 });
}
