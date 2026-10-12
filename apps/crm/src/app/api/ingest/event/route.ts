import { NextResponse } from "next/server";
import { ingestSiteEvent } from "@/lib/engine/ingest";
import { env } from "@/lib/util/env";
import { readSigned } from "@/lib/util/ingest-guard";
import { readContactToken } from "@/lib/util/sign";

/** Eventos de navegación de contactos identificados (solo con consentimiento de analítica en el sitio). */
export async function POST(request: Request) {
  const read = await readSigned(request);
  if (read instanceof NextResponse) return read;
  const body = read.body as { contactToken?: string; event?: string; page?: string; cta_id?: string };
  const contactId = readContactToken(env.ingestSecret, body.contactToken);
  if (!contactId || typeof body.event !== "string") return NextResponse.json({ ok: false, error: "invalid" }, { status: 422 });
  const res = await ingestSiteEvent(contactId, body.event, { page: body.page, cta_id: body.cta_id });
  return NextResponse.json(res, { status: res.ok ? 202 : 422 });
}
