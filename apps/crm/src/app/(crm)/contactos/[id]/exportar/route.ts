import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { activities, contacts, diagnoses, emailMessages, events, visitors, webEvents } from "@/db/schema";
import { currentUser } from "@/lib/auth/session";
import { audit } from "@/lib/util/audit";

/** Derecho de acceso y portabilidad (LOPDP): exporta los datos del contacto en JSON. */
export async function GET(_req: Request, ctx: RouteContext<"/contactos/[id]/exportar">) {
  const user = await currentUser();
  if (!user || user.mustChangePassword || !["SUPERADMIN", "MARKETING", "COMERCIAL"].includes(user.role)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = await ctx.params;
  const [c] = await db.select().from(contacts).where(eq(contacts.id, id));
  if (!c) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const { prefToken: _t, ...profile } = c;
  void _t;
  const data = {
    exportado: new Date().toISOString(),
    responsable: "AGRODEVEC",
    perfil: profile,
    eventos: await db.select({ tipo: events.type, fecha: events.occurredAt, origen: events.source, datos: events.data }).from(events).where(eq(events.contactId, id)).orderBy(desc(events.occurredAt)),
    diagnosticos: await db.select().from(diagnoses).where(eq(diagnoses.contactId, id)),
    correos: await db.select({ asunto: emailMessages.subject, fecha: emailMessages.createdAt, estado: emailMessages.status, plantilla: emailMessages.templateKey }).from(emailMessages).where(eq(emailMessages.contactId, id)),
    actividades: await db.select({ tipo: activities.type, resultado: activities.outcome, detalle: activities.body, fecha: activities.at }).from(activities).where(eq(activities.contactId, id)),
    navegacion_en_el_sitio: {
      nota: "Registrada con la cookie agrodevec_vid solo tras aceptar las cookies analíticas (MKT-15).",
      visitantes: await db.select({ primera_visita: visitors.firstSeenAt, ultima_visita: visitors.lastSeenAt, primer_toque: visitors.firstTouch, dispositivo: visitors.device }).from(visitors).where(eq(visitors.contactId, id)),
      paginas: await db.select({ fecha: webEvents.occurredAt, tipo: webEvents.type, pagina: webEvents.path, segundos: webEvents.seconds, desplazamiento: webEvents.scroll }).from(webEvents).where(eq(webEvents.contactId, id)).orderBy(desc(webEvents.occurredAt)),
    },
  };
  await audit("contact.export", { userId: user.id, entityType: "contact", entityId: id });
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: { "content-type": "application/json; charset=utf-8", "content-disposition": `attachment; filename="datos-${c.email.replace(/[^a-z0-9]+/gi, "-")}.json"`, "cache-control": "no-store" },
  });
}
