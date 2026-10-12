import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { runEngine } from "@/lib/engine/run";
import { env } from "@/lib/util/env";

/** Ejecución programada del motor (Vercel Cron, cron del servidor o pm2). Authorization: Bearer CRM_CRON_SECRET. */
export async function GET(request: Request) {
  const auth = request.headers.get("authorization") ?? "";
  const expected = `Bearer ${env.cronSecret}`;
  const ok = env.cronSecret.length >= 32 && auth.length === expected.length && timingSafeEqual(Buffer.from(auth), Buffer.from(expected));
  if (!ok) return NextResponse.json({ ok: false }, { status: 401 });
  const result = await runEngine("cron");
  return NextResponse.json({ ok: true, ...result });
}
export const POST = GET;
