import { NextResponse } from "next/server";
import { confirmPending } from "@/lib/engine/verification";
import { env } from "@/lib/util/env";
import { readSigned } from "@/lib/util/ingest-guard";
import { contactToken } from "@/lib/util/sign";

/** Enlace de confirmación abierto: el envío entra al CRM (WF-01/03/04) y se devuelve lo necesario para el resultado. */
export async function POST(request: Request) {
  const read = await readSigned(request);
  if (read instanceof NextResponse) return read;
  const { token } = read.body as { token?: string };
  const res = await confirmPending(String(token ?? ""));
  if (!res.ok) return NextResponse.json(res, { status: res.error === "ingest_failed" ? 500 : res.error === "pending" ? 409 : 410 });
  return NextResponse.json({ ...res, contactId: undefined, contactToken: contactToken(env.ingestSecret, res.contactId) });
}
