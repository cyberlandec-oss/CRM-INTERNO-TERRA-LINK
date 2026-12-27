import "server-only";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { contacts, handoffs, opportunities, tasks, users, visitors } from "@/db/schema";
import { probabilityOf } from "@/lib/forecast";
import { HANDOFF_STATUS_LABEL, HANDOFF_TRIGGER_LABEL, LIFECYCLE_LABEL, PLANS, STAGE_LABEL, labelOf } from "@/lib/options";
import { channelLabel, originOf } from "@/lib/origin";
import type { Sheet } from "./xlsx";

/** Hojas del libro de exportación del CRM (entrega 10). Solo datos operativos: sin contraseñas, tokens ni sesiones. */
export const EXPORTS = {
  contactos: "Contactos",
  oportunidades: "Oportunidades",
  demos: "Demos y handoff",
  tareas: "Tareas",
} as const;
export type ExportKind = keyof typeof EXPORTS;

async function userNames() {
  const rows = await db.select({ id: users.id, name: users.name }).from(users);
  return new Map(rows.map((u) => [u.id, u.name]));
}

export async function exportSheets(kinds: ExportKind[]): Promise<Sheet[]> {
  const owners = await userNames();
  const own = (id: string | null) => (id ? owners.get(id) ?? "" : "");
  const out: Sheet[] = [];
  const cs = await db.select().from(contacts).orderBy(asc(contacts.createdAt));
  const names = new Map(cs.map((c) => [c.id, c.company ?? `${c.firstName} ${c.lastName}`]));
  if (kinds.includes("contactos")) {
    const vt = await db.select({ contactId: visitors.contactId, t: visitors.firstTouch, seen: visitors.firstSeenAt }).from(visitors).orderBy(asc(visitors.firstSeenAt));
    const firstVisit = new Map<string, (typeof vt)[number]["t"]>();
    for (const v of vt) if (v.contactId && !firstVisit.has(v.contactId)) firstVisit.set(v.contactId, v.t);
    out.push({
      name: EXPORTS.contactos,
      rows: [
        ["Nombre", "Apellido", "Correo", "Empresa", "Cargo", "Tipo de empresa", "Segmento", "Etapa", "Lead Score", "Canal de origen", "Artículo de entrada", "Fuente (primer toque)", "Campaña", "Responsable", "Correo confirmado", "Baja de comunicaciones", "Contacto de prueba", "Alta"],
        ...cs.map((c) => {
          const o = originOf({ ...c, visitorTouch: firstVisit.get(c.id) });
          return [c.firstName, c.lastName, c.email, c.company, c.jobTitle, c.companyType, c.segment, LIFECYCLE_LABEL[c.lifecycle] ?? c.lifecycle, c.leadScore, channelLabel(o.channel), o.article, c.firstUtmSource, c.firstUtmCampaign, own(c.ownerId), c.emailVerifiedAt, c.unsubscribedAt, c.isTest, c.createdAt];
        }),
      ],
    });
  }
  if (kinds.includes("oportunidades")) {
    const os = await db.select().from(opportunities).orderBy(asc(opportunities.createdAt));
    out.push({
      name: EXPORTS.oportunidades,
      rows: [
        ["Oportunidad", "Contacto / empresa", "Etapa", "Plan", "Valor anual (USD)", "Probabilidad (%)", "Valor ponderado (USD)", "Cierre probable", "Siguiente paso", "Fecha del siguiente paso", "Motivo de pérdida", "Origen", "Responsable", "Creada", "Cerrada"],
        ...os.map((o) => [o.name, o.contactId ? names.get(o.contactId) : "", STAGE_LABEL[o.stage], labelOf(PLANS, o.plan), o.amountUsd, probabilityOf(o), o.amountUsd ? Math.round((o.amountUsd * probabilityOf(o)) / 100) : null, o.expectedCloseAt, o.nextStep, o.nextStepAt, o.lossReason, o.source, own(o.ownerId), o.createdAt, o.closedAt]),
      ],
    });
  }
  if (kinds.includes("demos")) {
    const hs = await db.select().from(handoffs).orderBy(asc(handoffs.requestedAt));
    out.push({
      name: EXPORTS.demos,
      rows: [
        ["Contacto / empresa", "Disparador", "Estado", "Solicitada", "Vence SLA", "Primer contacto", "SLA cumplido", "Agendada para", "Realizada", "No asistió", "Responsable"],
        ...hs.map((h) => [names.get(h.contactId), HANDOFF_TRIGGER_LABEL[h.trigger] ?? h.trigger, HANDOFF_STATUS_LABEL[h.status], h.requestedAt, h.slaDueAt, h.firstContactAt, h.slaMet, h.scheduledFor, h.completedAt, h.noShowAt, own(h.ownerId)]),
      ],
    });
  }
  if (kinds.includes("tareas")) {
    const ts = await db.select().from(tasks).orderBy(asc(tasks.dueAt));
    out.push({
      name: EXPORTS.tareas,
      rows: [
        ["Tarea", "Tipo", "Contacto / empresa", "Responsable", "Vence", "Hecha", "Resolución", "Detalle"],
        ...ts.map((t) => [t.title, t.kind === "AUTO" ? "Automática" : "Manual", t.contactId ? names.get(t.contactId) : "", own(t.ownerId), t.dueAt, t.doneAt, t.resolution, t.notes]),
      ],
    });
  }
  return out;
}

