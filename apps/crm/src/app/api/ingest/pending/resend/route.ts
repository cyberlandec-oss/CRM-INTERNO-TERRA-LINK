import { NextResponse } from "next/server";
import { resendPending } from "@/lib/engine/verification";
import { readSigned } from "@/lib/util/ingest-guard";

export async function POST(request: Request) {
  const read = await readSigned(request);
  if (read instanceof NextResponse) return read;
  const { pendingId } = read.body as { pendingId?: string };
  const res = await resendPending(String(pendingId ?? ""));
  return NextResponse.json(res, { status: res.ok ? 200 : res.error === "not_found" ? 404 : 429 });
}
