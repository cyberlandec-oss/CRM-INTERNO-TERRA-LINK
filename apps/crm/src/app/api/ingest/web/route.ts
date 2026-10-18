import { NextResponse } from "next/server";
import { ingestWeb, type WebInput } from "@/lib/engine/web";
import { env } from "@/lib/util/env";
import { readSigned } from "@/lib/util/ingest-guard";
import { readContactToken } from "@/lib/util/sign";

/** Actividad del sitio (MKT-15). El sitio solo llama aquí con consentimiento de analítica y sin «Global Privacy Control». */
export async function POST(request: Request) {
  const read = await readSigned(request);
  if (read instanceof NextResponse) return read;
  const b = read.body as Partial<WebInput> & { contactToken?: string };
  const contactId = b.contactToken ? readContactToken(env.ingestSecret, b.contactToken) : null;
  try {
    const res = await ingestWeb({ ...(b as WebInput), contactId });
    return NextResponse.json(res, { status: res.ok ? 202 : 422 });
  } catch (e) {
    console.error(JSON.stringify({ level: "error", msg: "ingest_web_failed", error: String(e) }));
    return NextResponse.json({ ok: false, error: "internal" }, { status: 500 });
  }
}
