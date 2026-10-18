import { and, asc, desc, eq, gte, inArray, isNull, lte, ne, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { accounts, contacts, diagnoses, emailMessages, enrollments, events, type Contact, type Enrollment } from "@/db/schema";
import { getSetting } from "@/lib/settings";
import { addDays, nextSendWindow } from "@/lib/time/business";
import { recordEvent } from "./events";
import { findOpenHandoff, hasOpenOpportunity } from "./handoff";
import { canReceive, sendTemplateToContact } from "./mailer";

/**
 * Definición de los workflows con correo (MKT-04, MKT-00 §7–8).
 * WF-02: n01…n09 en los días 3…27 (n00 es la entrega transaccional del recurso, se envía al registrar).
 * WF-03 (track MQL/BOFU): B1 día 0 (diagnóstico o demo según si ya lo hizo) y B2 al día bofuAfterDays.
 * WF-06: R1 día 0, R2 día 7, R3 día 15 y evaluación el día 20 → INACTIVE si no hubo engagement.
 */
export type Step = { day: number; template: (ctx: StepContext) => string | null };
type StepContext = { contact: Contact; hasDiagnosis: boolean; downloaded: Set<string> };

const seg = (c: Contact) => c.segment || "exportador";

export const WORKFLOW_STEPS: Record<"WF-02" | "WF-03" | "WF-06", Step[]> = {
  "WF-02": [
    { day: 3, template: () => "n01" },
    { day: 6, template: ({ contact }) => `n02_${seg(contact)}` },
    { day: 9, template: () => "n03" },
    { day: 12, template: () => "n04" },
    { day: 15, template: () => "n05" },
    { day: 18, template: ({ contact }) => `n06_${seg(contact)}` },
    { day: 21, template: () => "n07" },
    { day: 24, template: () => "n08" },
    { day: 27, template: () => "n09" },
  ],
  "WF-03": [
    { day: 0, template: ({ hasDiagnosis }) => (hasDiagnosis ? "b1_demo" : "b1_diagnostico") },
    { day: 7, template: () => "b2" },
  ],
  "WF-06": [
    { day: 0, template: () => "r1" },
    { day: 7, template: () => "r2" },
    { day: 15, template: () => "r3" },
    { day: 20, template: () => null }, // evaluación final
  ],
};

const MARKETING_WF = ["WF-02", "WF-03", "WF-06"] as const;

export async function contactEnrollments(contactId: string) {
  return db.select().from(enrollments).where(eq(enrollments.contactId, contactId)).orderBy(desc(enrollments.startedAt));
}

async function exitEnrollment(e: Enrollment, reason: string, status: "EXITED" | "COMPLETED" = "EXITED") {
  await db.update(enrollments).set({ status, endedAt: new Date(), exitReason: reason, nextRunAt: null }).where(eq(enrollments.id, e.id));
  await recordEvent({ contactId: e.contactId, type: "WORKFLOW_EXITED", source: "engine", data: { workflow: e.workflow, reason } });
}

async function enroll(contactId: string, workflow: (typeof MARKETING_WF)[number], firstRun: Date) {
  const [row] = await db.insert(enrollments).values({ contactId, workflow, nextRunAt: firstRun }).returning();
  await recordEvent({ contactId, type: "WORKFLOW_ENTERED", source: "engine", data: { workflow } });
  return row;
}

/**
 * Motor de prioridad (MKT-00 §7): MARKETING_SUPPRESSED → STOP · intención crítica / ventas activas → WF-04 ·
 * ABM prioritario → WF-05 · MQL → WF-03 · nurturing → WF-02 · inactivo → WF-06. Una condición superior interrumpe
 * (pausa) un workflow inferior; al desaparecer, el workflow inferior se reanuda.
 */
export async function syncWorkflows(contactId: string): Promise<string | null> {
  const [c] = await db.select().from(contacts).where(eq(contacts.id, contactId));
  if (!c) return null;
  const list = await contactEnrollments(contactId);
  const live = list.filter((e) => e.status === "ACTIVE" || e.status === "PAUSED");
  const openHandoff = await findOpenHandoff(contactId);
  const openOpp = await hasOpenOpportunity(contactId, c.accountId);
  const [acc] = c.accountId ? await db.select({ tier: accounts.tier, abmActive: accounts.abmActive }).from(accounts).where(eq(accounts.id, c.accountId)) : [];
  const abmPriority = Boolean(acc?.abmActive && acc.tier === "TIER_1");
  const now = new Date();

  // 1. STOP: sin consentimiento de marketing, suprimido o "solo recursos" → salen de toda secuencia
  if (c.suppressed || !c.marketingOptIn || c.contentPreference === "solo_recursos") {
    const reason = c.suppressed ? "MARKETING_SUPPRESSED" : !c.marketingOptIn ? "sin_opt_in" : "preferencia_solo_recursos";
    for (const e of live) await exitEnrollment(e, reason);
    const target = openHandoff || openOpp ? "WF-04" : c.suppressed ? "STOP" : c.contentPreference === "solo_recursos" ? "MENSUAL" : null;
    await db.update(contacts).set({ activeWorkflow: target }).where(eq(contacts.id, contactId));
    return target;
  }

  const higher = openHandoff || openOpp ? "WF-04" : abmPriority ? "WF-05" : null;

  // 2. Condición superior: pausar secuencias de marketing
  if (higher) {
    for (const e of live.filter((x) => x.status === "ACTIVE")) {
      await db.update(enrollments).set({ status: "PAUSED", pausedAt: now }).where(eq(enrollments.id, e.id));
    }
    await db.update(contacts).set({ activeWorkflow: higher }).where(eq(contacts.id, contactId));
    return higher;
  }

  // 3. MQL: el track BOFU reemplaza al nurturing educativo
  if (c.lifecycle === "MQL") {
    for (const e of live.filter((x) => x.workflow === "WF-02" || x.workflow === "WF-06")) await exitEnrollment(e, "MQL");
    const bofu = list.find((x) => x.workflow === "WF-03");
    if (!bofu) await enroll(contactId, "WF-03", now);
    else if (bofu.status === "PAUSED") await db.update(enrollments).set({ status: "ACTIVE", pausedAt: null, nextRunAt: now }).where(eq(enrollments.id, bofu.id));
  } else if (c.lifecycle === "LEAD" || c.lifecycle === "SQL") {
    // 4. Reanudar lo pausado (un SQL cuyo handoff se cerró sin respuesta vuelve a nurturing, MKT-06 §1.3)
    for (const e of live.filter((x) => x.status === "PAUSED")) {
      await db.update(enrollments).set({ status: "ACTIVE", pausedAt: null, nextRunAt: now }).where(eq(enrollments.id, e.id));
    }
    // 5. WF-02: una sola vez por contacto (los que vuelven de WF-06 retoman el que tenían pausado)
    const hadWf02 = list.some((x) => x.workflow === "WF-02");
    if (!hadWf02 && c.engagementStatus === "ACTIVE") await enroll(contactId, "WF-02", addDays(c.createdAt > addDays(now, -3) ? c.createdAt : now, 3));
  } else {
    // Oportunidad o cliente: sin secuencias automáticas (solo contenido mensual)
    for (const e of live.filter((x) => x.status === "ACTIVE" && x.workflow !== "WF-06")) await exitEnrollment(e, `lifecycle_${c.lifecycle}`);
  }

  const after = (await contactEnrollments(contactId)).find((e) => e.status === "ACTIVE");
  const target = after?.workflow ?? (c.engagementStatus === "INACTIVE" ? null : "MENSUAL");
  await db.update(contacts).set({ activeWorkflow: target }).where(eq(contacts.id, contactId));
  return target;
}

/** Último correo de marketing automatizado (tope de frecuencia: suma de todos los workflows). */
async function lastMarketingEmailAt(contactId: string) {
  const [row] = await db
    .select({ at: emailMessages.createdAt })
    .from(emailMessages)
    .where(and(eq(emailMessages.contactId, contactId), eq(emailMessages.transactional, false), inArray(emailMessages.status, ["SENT", "OUTBOX", "QUEUED"])))
    .orderBy(desc(emailMessages.createdAt))
    .limit(1);
  return row?.at ?? null;
}

/** Ejecuta los pasos vencidos de las secuencias. */
export async function runDueSteps(limit = 200) {
  const general = await getSetting("general");
  const now = new Date();
  const due = await db
    .select()
    .from(enrollments)
    .where(and(eq(enrollments.status, "ACTIVE"), lte(enrollments.nextRunAt, now)))
    .orderBy(asc(enrollments.nextRunAt))
    .limit(limit);
  const summary = { processed: 0, sent: 0, deferred: 0, completed: 0, skipped: 0, inactive: 0 };

  for (const e of due) {
    summary.processed++;
    const target = await syncWorkflows(e.contactId);
    const [fresh] = await db.select().from(enrollments).where(eq(enrollments.id, e.id));
    if (!fresh || fresh.status !== "ACTIVE" || target !== fresh.workflow) continue;
    const [contact] = await db.select().from(contacts).where(eq(contacts.id, e.contactId));
    const wf = fresh.workflow as keyof typeof WORKFLOW_STEPS;
    const steps = WORKFLOW_STEPS[wf];
    if (!steps || fresh.step >= steps.length) {
      await exitEnrollment(fresh, "fin_secuencia", "COMPLETED");
      summary.completed++;
      continue;
    }
    const step = steps[fresh.step];

    // WF-06: evaluación final
    if (wf === "WF-06" && step.template({ contact, hasDiagnosis: false, downloaded: new Set() }) === null) {
      const engaged = await db
        .select({ id: events.id })
        .from(events)
        .where(and(eq(events.contactId, contact.id), eq(events.meaningful, true), gte(events.occurredAt, fresh.startedAt)))
        .limit(1);
      if (engaged.length === 0) {
        await db.update(contacts).set({ engagementStatus: "INACTIVE", inactiveAt: now, activeWorkflow: null }).where(eq(contacts.id, contact.id));
        await recordEvent({ contactId: contact.id, type: "CONTACT_INACTIVE", source: "engine" });
        summary.inactive++;
      }
      await exitEnrollment(fresh, engaged.length ? "reactivado" : "sin_respuesta_inactivo", "COMPLETED");
      summary.completed++;
      continue;
    }

    // Consentimiento y tope de frecuencia (1 correo automatizado cada N días)
    if (!canReceive(contact, false).ok) {
      await exitEnrollment(fresh, "sin_consentimiento");
      summary.skipped++;
      continue;
    }
    const last = await lastMarketingEmailAt(contact.id);
    const earliest = last ? new Date(last.getTime() + general.frequencyDays * 86_400_000) : now;
    const windowed = nextSendWindow(earliest > now ? earliest : now, general.sendWindowStart, general.sendWindowEnd);
    if (windowed.getTime() > now.getTime() + 60_000) {
      await db.update(enrollments).set({ nextRunAt: windowed }).where(eq(enrollments.id, fresh.id));
      summary.deferred++;
      continue;
    }

    const [diag] = await db.select({ id: diagnoses.id, maturity: diagnoses.maturity }).from(diagnoses).where(eq(diagnoses.contactId, contact.id)).orderBy(desc(diagnoses.createdAt)).limit(1);
    const downloads = await db.select({ data: events.data }).from(events).where(and(eq(events.contactId, contact.id), eq(events.type, "CONTENT_DOWNLOADED")));
    const downloaded = new Set(downloads.map((d) => String((d.data as Record<string, unknown> | null)?.key ?? "")));
    const key = step.template({ contact, hasDiagnosis: Boolean(diag), downloaded })!;
    const vars: Record<string, string> = {};
    let override: Record<string, string> | undefined;
    // MKT-04 correo 5: si ya descargó el checklist, el CTA lleva al diagnóstico
    if (key === "n05" && downloaded.has("checklist-eudr")) override = { ctaLabel: "Evaluar mi trazabilidad", ctaUrl: "/diagnostico" };
    if (key === "b1_demo" && diag) vars.bloque_debil = [...diag.maturity].sort((a, b) => a.ratio - b.ratio)[0]?.label ?? "su trazabilidad";

    const res = await sendTemplateToContact(contact, key, { workflow: wf, vars, override });
    if (res.status === "SENT" || res.status === "OUTBOX") summary.sent++;
    else summary.skipped++;

    const nextIndex = fresh.step + 1;
    if (nextIndex >= steps.length) {
      await db.update(enrollments).set({ step: nextIndex }).where(eq(enrollments.id, fresh.id));
      await exitEnrollment({ ...fresh, step: nextIndex }, "fin_secuencia", "COMPLETED");
      summary.completed++;
      await syncWorkflows(contact.id);
    } else {
      const bofuDays = wf === "WF-03" ? general.bofuAfterDays : steps[nextIndex].day;
      const byPlan = addDays(fresh.startedAt, bofuDays);
      const byCap = new Date(now.getTime() + general.frequencyDays * 86_400_000);
      await db.update(enrollments).set({ step: nextIndex, nextRunAt: byPlan > byCap ? byPlan : byCap }).where(eq(enrollments.id, fresh.id));
    }
  }
  return summary;
}

/** WF-06: entrada por 30 días sin engagement significativo (MKT-04 §5). */
export async function scanReengagement() {
  const general = await getSetting("general");
  const now = new Date();
  const cutoff = addDays(now, -general.inactivityDays);
  const candidates = await db
    .select()
    .from(contacts)
    .where(
      and(
        eq(contacts.marketingOptIn, true),
        eq(contacts.suppressed, false),
        eq(contacts.bounced, false),
        eq(contacts.engagementStatus, "ACTIVE"),
        inArray(contacts.lifecycle, ["LEAD", "MQL"]),
        lte(sql`COALESCE(${contacts.lastMeaningfulEngagementAt}, ${contacts.createdAt})`, cutoff),
        or(isNull(contacts.activeWorkflow), inArray(contacts.activeWorkflow, ["MENSUAL"])),
      ),
    )
    .limit(200);
  let entered = 0;
  for (const c of candidates) {
    const list = await contactEnrollments(c.id);
    if (list.some((e) => e.status === "ACTIVE" || e.status === "PAUSED")) continue;
    const recentWf06 = list.find((e) => e.workflow === "WF-06" && e.endedAt && e.endedAt > addDays(now, -60));
    if (recentWf06) continue;
    if (await findOpenHandoff(c.id)) continue;
    if (c.accountId) {
      const [acc] = await db.select({ tier: accounts.tier, abmActive: accounts.abmActive }).from(accounts).where(eq(accounts.id, c.accountId));
      if (acc?.abmActive && acc.tier === "TIER_1") continue; // ABM Tier 1 con estrategia activa no entra
    }
    await db.update(contacts).set({ engagementStatus: "REENGAGEMENT", activeWorkflow: "WF-06" }).where(eq(contacts.id, c.id));
    await enroll(c.id, "WF-06", now);
    await recordEvent({ contactId: c.id, type: "REENGAGEMENT_STARTED", source: "engine" });
    entered++;
  }
  return entered;
}

/** Engagement significativo durante WF-06 o en un contacto INACTIVE → reactivación (MKT-04 §5, salida "engagement → WF-02"). */
export async function reactivateIfNeeded(contactId: string) {
  const [c] = await db.select().from(contacts).where(eq(contacts.id, contactId));
  if (!c || c.engagementStatus === "ACTIVE") return false;
  const active = (await contactEnrollments(contactId)).filter((e) => e.workflow === "WF-06" && (e.status === "ACTIVE" || e.status === "PAUSED"));
  for (const e of active) await exitEnrollment(e, "reactivado", "COMPLETED");
  await db.update(contacts).set({ engagementStatus: "ACTIVE", inactiveAt: null }).where(eq(contacts.id, contactId));
  await recordEvent({ contactId, type: "CONTACT_REACTIVATED", source: "engine" });
  return true;
}

export async function workflowCounts() {
  return db
    .select({ workflow: enrollments.workflow, status: enrollments.status, n: sql<number>`count(*)::int` })
    .from(enrollments)
    .innerJoin(contacts, and(eq(contacts.id, enrollments.contactId), eq(contacts.isTest, false)))
    .where(ne(enrollments.status, "COMPLETED"))
    .groupBy(enrollments.workflow, enrollments.status);
}
