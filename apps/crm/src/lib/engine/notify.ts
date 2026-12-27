import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { notifications, users } from "@/db/schema";
import { sendInternal } from "./mailer";

export type NotifyInput = {
  kind: "handoff_nuevo" | "sla_vencido" | "reasignar" | "mql" | "abm_eligible" | "abm_sin_actividad" | "demo_sin_cierre" | "opp_vencida" | "respuesta" | "interes_web" | "en_el_sitio" | "sistema" | "demo" | "tarea_asignada" | "aviso_gerencia";
  title: string;
  body?: string;
  href?: string;
  userIds?: string[]; // vacío = todo el equipo comercial + superusuarios
  dedupeKey?: string;
  email?: boolean; // además del aviso en el CRM, enviar correo interno
};

/** Avisos internos: bandeja del CRM y, si se pide, correo al responsable. */
export async function notify(input: NotifyInput) {
  let recipients = input.userIds?.filter(Boolean) ?? [];
  if (recipients.length === 0) {
    // MQL y cuentas ABM también interesan a Marketing; el resto es seguimiento comercial
    const roles: ("COMERCIAL" | "SUPERADMIN" | "MARKETING")[] = ["mql", "abm_eligible"].includes(input.kind) ? ["COMERCIAL", "SUPERADMIN", "MARKETING"] : ["COMERCIAL", "SUPERADMIN"];
    const team = await db.select({ id: users.id }).from(users).where(and(eq(users.active, true), inArray(users.role, roles)));
    recipients = team.map((u) => u.id);
  }
  const created: string[] = [];
  for (const userId of recipients) {
    const dedupe = input.dedupeKey ? `${input.dedupeKey}:${userId}` : null;
    const rows = await db
      .insert(notifications)
      .values({ kind: input.kind, title: input.title, body: input.body, href: input.href, userId, dedupeKey: dedupe })
      .onConflictDoNothing()
      .returning({ id: notifications.id });
    if (rows.length) created.push(userId);
  }
  if (input.email && created.length) {
    const list = await db.select({ email: users.email, name: users.name }).from(users).where(inArray(users.id, created));
    for (const u of list) {
      await sendInternal(u.email, "int_alerta", { titulo: input.title, detalle: input.body ?? "", url_crm: input.href ?? "" });
    }
  }
  return created.length;
}
