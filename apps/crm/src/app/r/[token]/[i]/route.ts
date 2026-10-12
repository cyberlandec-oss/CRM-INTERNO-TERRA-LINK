import { eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { emailMessages } from "@/db/schema";
import { recordEvent } from "@/lib/engine/events";
import { afterChange } from "@/lib/engine/lifecycle";
import { getSetting } from "@/lib/settings";

/**
 * Seguimiento de clics de los correos: registra EMAIL_CLICKED (+2, 1 vez por correo, máx. +8 por semana) y redirige.
 * Solo redirige a URLs guardadas en el propio mensaje (no hay redirección abierta).
 */
const BOT_UA = /(bot|crawler|spider|preview|scanner|safelinks|proofpoint|mimecast|barracuda|googleimageproxy)/i;

export async function GET(request: Request, ctx: RouteContext<"/r/[token]/[i]">) {
  const { token, i } = await ctx.params;
  const [msg] = await db.select().from(emailMessages).where(eq(emailMessages.token, token));
  const link = msg?.links?.find((l) => String(l.i) === i);
  if (!msg || !link) {
    const general = await getSetting("general");
    return NextResponse.redirect(general.siteUrl, 302);
  }
  const ua = request.headers.get("user-agent") ?? "";
  if (msg.contactId && !BOT_UA.test(ua) && request.method === "GET") {
    await db.update(emailMessages).set({ clicks: sql`${emailMessages.clicks} + 1`, firstClickAt: msg.firstClickAt ?? new Date() }).where(eq(emailMessages.id, msg.id));
    const ev = await recordEvent({ contactId: msg.contactId, type: "EMAIL_CLICKED", source: "email", key: msg.id, data: { template: msg.templateKey, url: link.url, workflow: msg.workflow } });
    if (!ev.duplicate) await afterChange(msg.contactId, { meaningful: true });
  }
  return NextResponse.redirect(link.url, 302);
}
