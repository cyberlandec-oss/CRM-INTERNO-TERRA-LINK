import "server-only";
import { and, eq, inArray, isNotNull, isNull, lte, notInArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { contacts, handoffs, opportunities, tasks, trials, users, type Task } from "@/db/schema";
import { notify } from "@/lib/engine/notify";
import { fmtDate } from "@/lib/time/business";

/**
 * Tareas y recordatorios del comercial (entrega 6, 2026-12-27).
 * El motor crea tareas automáticas idempotentes (clave única) a partir de los hechos del embudo y las cierra solas
 * cuando el hecho ocurre. Al vencer una tarea abierta se avisa una vez a su responsable (aviso en el CRM y correo).
 * Las manuales las crea y cierra el equipo desde «Tareas» o la ficha del contacto.
 */
type AutoSpec = { key: string; title: string; dueAt: Date; ownerId: string | null; contactId: string; handoffId?: string; trialId?: string; opportunityId?: string; notes?: string };

async function upsertAuto(s: AutoSpec): Promise<boolean> {
  const rows = await db.insert(tasks).values({ kind: "AUTO", autoKey: s.key, title: s.title, notes: s.notes, dueAt: s.dueAt, ownerId: s.ownerId, contactId: s.contactId, handoffId: s.handoffId, trialId: s.trialId, opportunityId: s.opportunityId }).onConflictDoNothing().returning({ id: tasks.id });
  return rows.length > 0;
}
async function resolveAuto(key: string, resolution: string) {
  await db.update(tasks).set({ doneAt: new Date(), resolution }).where(and(eq(tasks.autoKey, key), isNull(tasks.doneAt)));
}
const who = (c: { company: string | null; firstName: string; lastName: string; email: string }) => c.company ?? `${c.firstName} ${c.lastName}`.trim() ?? c.email;

export async function syncAutoTasks(now = new Date()): Promise<{ created: number; resolved: number; reminded: number }> {
  let created = 0;
  const before = await db.select({ n: sql<number>`count(*)::int` }).from(tasks).where(and(eq(tasks.kind, "AUTO"), isNotNull(tasks.doneAt)));

  // 1. Primer contacto de cada handoff abierto (SLA de 4 h hábiles).
  const hs = await db.select({ h: handoffs, c: contacts }).from(handoffs).innerJoin(contacts, eq(contacts.id, handoffs.contactId)).where(inArray(handoffs.status, ["SOLICITADA", "CONTACTADA", "AGENDADA", "REALIZADA", "NO_ASISTIO"]));
  for (const { h, c } of hs) {
    const k1 = `first_contact:${h.id}`;
    if (!h.firstContactAt && h.status === "SOLICITADA") {
      if (await upsertAuto({ key: k1, title: `Primer contacto con ${who(c)}`, notes: `${h.isDemo ? "Pidió una demo." : "Pidió contacto."} Registre la llamada o el mensaje en la ficha: cierra el SLA.`, dueAt: h.slaDueAt, ownerId: h.ownerId, contactId: c.id, handoffId: h.id })) created++;
    } else await resolveAuto(k1, "resuelta sola: primer contacto registrado");

    // 2. Demo agendada: prepararla antes y registrar el resultado después.
    if (h.status === "AGENDADA" && h.scheduledFor) {
      const iso = h.scheduledFor.toISOString();
      if (await upsertAuto({ key: `prep:${h.id}:${iso}`, title: `Preparar la demo con ${who(c)}`, notes: "Revise el diagnóstico y el resumen del handoff; prepare un caso de su tipo de empresa.", dueAt: new Date(h.scheduledFor.getTime() - 2 * 3_600_000), ownerId: h.ownerId, contactId: c.id, handoffId: h.id })) created++;
      if (await upsertAuto({ key: `result:${h.id}:${iso}`, title: `Registrar el resultado de la demo con ${who(c)}`, notes: "Márquela como realizada o no asistió y anote los siguientes pasos (D4/D5).", dueAt: new Date(h.scheduledFor.getTime() + 2 * 3_600_000), ownerId: h.ownerId, contactId: c.id, handoffId: h.id })) created++;
    }
  }
  // Reagendada o cerrada: las tareas de una fecha que ya no corresponde se cierran solas.
  const openDemo = await db.select({ id: tasks.id, key: tasks.autoKey, handoffId: tasks.handoffId }).from(tasks).where(and(eq(tasks.kind, "AUTO"), isNull(tasks.doneAt), sql`(${tasks.autoKey} LIKE 'prep:%' OR ${tasks.autoKey} LIKE 'result:%')`));
  for (const t of openDemo) {
    const [h] = await db.select({ status: handoffs.status, at: handoffs.scheduledFor }).from(handoffs).where(eq(handoffs.id, t.handoffId!));
    const iso = t.key!.split(":").slice(2).join(":");
    const isPrep = t.key!.startsWith("prep:");
    if (!h || h.at?.toISOString() !== iso) await resolveAuto(t.key!, "resuelta sola: la demo se reagendó o cerró");
    else if (isPrep && h.status !== "AGENDADA") await resolveAuto(t.key!, "resuelta sola: la demo ya ocurrió");
    else if (!isPrep && h.status !== "AGENDADA") await resolveAuto(t.key!, "resuelta sola: resultado registrado");
  }

  // 3. Demos de autoservicio: sin ingreso a las 48 h y por vencer.
  const ts = await db.select({ t: trials, c: contacts, owner: handoffs.ownerId }).from(trials).innerJoin(contacts, eq(contacts.id, trials.contactId)).leftJoin(handoffs, eq(handoffs.id, trials.handoffId))
    .where(inArray(trials.status, ["PROVISIONADA", "ACTIVA", "POR_VENCER", "VENCIDA", "CONVERTIDA", "CERRADA"]));
  for (const { t, c, owner } of ts) {
    const ownerId = owner ?? c.ownerId;
    const kNo = `trial_nologin:${t.id}`;
    if (t.status === "PROVISIONADA" && !t.startedAt && t.provisionedAt && now.getTime() >= t.provisionedAt.getTime() + 2 * 86_400_000) {
      if (await upsertAuto({ key: kNo, title: `Llamar a ${who(c)}: no ha entrado a su demo`, notes: "Pasaron 48 horas sin ingreso. Pregunte si recibió el acceso; si el enlace venció, pida uno nuevo.", dueAt: now, ownerId, contactId: c.id, trialId: t.id })) created++;
    } else if (t.startedAt || !["PROVISIONADA"].includes(t.status)) await resolveAuto(kNo, "resuelta sola: ya entró o la demo terminó");
    const kEnd = `trial_end:${t.id}`;
    if (t.status === "POR_VENCER" && t.expiresAt) {
      if (await upsertAuto({ key: kEnd, title: `${who(c)}: la demo vence ${fmtDate(t.expiresAt)}. Ofrecer el siguiente paso`, notes: `Días con uso: ${t.activeDays}. Proponga una reunión, extender 2 días o un piloto.`, dueAt: new Date(Math.max(now.getTime(), t.expiresAt.getTime() - 86_400_000)), ownerId, contactId: c.id, trialId: t.id })) created++;
    } else if (["CONVERTIDA", "CERRADA"].includes(t.status)) await resolveAuto(kEnd, "resuelta sola: la demo se convirtió o cerró");
  }

  // 4. Próximo paso de cada oportunidad abierta.
  const ops = await db.select().from(opportunities).where(and(notInArray(opportunities.stage, ["GANADA", "PERDIDA"]), isNotNull(opportunities.contactId)));
  for (const o of ops) {
    if (!o.nextStep || !o.nextStepAt) continue;
    const key = `opp:${o.id}:${o.nextStepAt.toISOString().slice(0, 10)}:${o.nextStep.slice(0, 40)}`;
    if (await upsertAuto({ key, title: `${o.name}: ${o.nextStep}`, dueAt: o.nextStepAt, ownerId: o.ownerId, contactId: o.contactId!, opportunityId: o.id })) created++;
  }
  const oppOpen = await db.select({ key: tasks.autoKey, oppId: tasks.opportunityId }).from(tasks).where(and(eq(tasks.kind, "AUTO"), isNull(tasks.doneAt), sql`${tasks.autoKey} LIKE 'opp:%'`));
  for (const t of oppOpen) {
    const [o] = await db.select().from(opportunities).where(eq(opportunities.id, t.oppId!));
    const cur = o?.nextStep && o.nextStepAt ? `opp:${o.id}:${o.nextStepAt.toISOString().slice(0, 10)}:${o.nextStep.slice(0, 40)}` : null;
    if (!o || ["GANADA", "PERDIDA"].includes(o.stage)) await resolveAuto(t.key!, "resuelta sola: oportunidad cerrada");
    else if (cur !== t.key) await resolveAuto(t.key!, "resuelta sola: el próximo paso cambió");
  }

  // 5. Recordatorio al vencer (una vez por tarea).
  let reminded = 0;
  const due = await db.select().from(tasks).where(and(isNull(tasks.doneAt), isNull(tasks.remindedAt), lte(tasks.dueAt, now)));
  for (const t of due) {
    await db.update(tasks).set({ remindedAt: now }).where(eq(tasks.id, t.id));
    if (!t.ownerId) continue;
    await notify({ kind: "sistema", title: `Tarea vencida · ${t.title}`, body: `Vencía ${fmtDate(t.dueAt, true)}.${t.notes ? ` ${t.notes}` : ""}`, href: t.contactId ? `/contactos/${t.contactId}#tareas` : "/tareas", userIds: [t.ownerId], dedupeKey: `task_due:${t.id}`, email: true });
    reminded++;
  }
  const after = await db.select({ n: sql<number>`count(*)::int` }).from(tasks).where(and(eq(tasks.kind, "AUTO"), isNotNull(tasks.doneAt)));
  return { created, resolved: (after[0]?.n ?? 0) - (before[0]?.n ?? 0), reminded };
}

// ---------------------------------------------------------------- acciones del equipo

export async function createManualTask(input: { title: string; dueAt: Date; ownerId: string; contactId?: string | null; notes?: string | null; createdById: string }) {
  const [t] = await db.insert(tasks).values({ kind: "MANUAL", title: input.title, dueAt: input.dueAt, ownerId: input.ownerId, contactId: input.contactId ?? null, notes: input.notes ?? null, createdById: input.createdById }).returning();
  return t;
}
export async function completeTask(id: string, userId: string, resolution = "hecha") {
  await db.update(tasks).set({ doneAt: new Date(), doneById: userId, resolution }).where(and(eq(tasks.id, id), isNull(tasks.doneAt)));
}
export async function postponeTask(id: string, until: Date) {
  await db.update(tasks).set({ dueAt: until, remindedAt: null }).where(and(eq(tasks.id, id), isNull(tasks.doneAt)));
}
export async function reopenTask(id: string) {
  await db.update(tasks).set({ doneAt: null, doneById: null, resolution: null, remindedAt: null }).where(eq(tasks.id, id));
}

export type TaskRow = Task & { contactName: string | null; ownerName: string | null };
export async function listTasks(where: { ownerId?: string; contactId?: string; open?: boolean; limit?: number }): Promise<TaskRow[]> {
  const conds = [where.ownerId ? eq(tasks.ownerId, where.ownerId) : undefined, where.contactId ? eq(tasks.contactId, where.contactId) : undefined, where.open === true ? isNull(tasks.doneAt) : where.open === false ? isNotNull(tasks.doneAt) : undefined].filter(Boolean);
  const rows = await db.select({ t: tasks, company: contacts.company, first: contacts.firstName, last: contacts.lastName, owner: users.name }).from(tasks)
    .leftJoin(contacts, eq(contacts.id, tasks.contactId)).leftJoin(users, eq(users.id, tasks.ownerId))
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(where.open === false ? sql`${tasks.doneAt} DESC` : tasks.dueAt).limit(where.limit ?? 300);
  return rows.map((r) => ({ ...r.t, contactName: r.company ?? (r.first ? `${r.first} ${r.last}` : null), ownerName: r.owner }));
}
