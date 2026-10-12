import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { contacts } from "@/db/schema";
import { applyPreference } from "@/lib/engine/ingest";

/** Baja en un clic (RFC 8058, cabecera List-Unsubscribe-Post de los correos de marketing). */
export async function POST(_request: Request, ctx: RouteContext<"/api/public/unsubscribe/[token]">) {
  const { token } = await ctx.params;
  const [c] = await db.select().from(contacts).where(eq(contacts.prefToken, token));
  if (c && !c.suppressed) await applyPreference(c, "baja", "one_click");
  return new NextResponse(null, { status: 204 });
}
