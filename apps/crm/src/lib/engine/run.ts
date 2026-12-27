import { audit } from "@/lib/util/audit";
import { sendWeeklyReport, weeklyReportDue } from "@/lib/reports/weekly";
import { backupDir, backupDueToday, runBackup } from "@/lib/backup";
import { syncAutoTasks } from "@/lib/tasks";
import { purgePending } from "./verification";
import { purgeWeb } from "./web";
import { and, eq, gte, inArray, isNull, lte, ne, notInArray, or, sql } from "drizzle-orm";
import { db, getPool } from "@/db";
import { accounts, contacts, engineRuns, handoffs, opportunities, users } from "@/db/schema";
import { getSetting } from "@/lib/settings";
import { addDays, fmtDate, fmtLongDate, fmtTime } from "@/lib/time/business";
import { sendTemplateToContact } from "./mailer";
import { notify } from "./notify";
import { pickOwner } from "./handoff";
import { runDueSteps, scanReengagement } from "./workflows";
import { runTrialSteps } from "@/lib/trial/engine";

const LOCK_ID = 74012026; // pg_advisory_lock: una sola ejecución del motor a la vez

/** Tareas periódicas: secuencias, WF-06, SLA, recordatorios D3, alertas ABM y de oportunidades. */
export async function runEngine(trigger: "cron" | "manual" | "autorun" | "script") {
  const lockClient = await getPool().connect();
  const lock = await lockClient.query("SELECT pg_try_advisory_lock($1) AS ok", [LOCK_ID]);
  if (!lock.rows[0]?.ok) {
    lockClient.release();
    return { skipped: true as const };
  }
  const [run] = await db.insert(engineRuns).values({ trigger }).returning();
  const summary: Record<string, number> = {};
  try {
    const general = await getSetting("general");
    const now = new Date();

    // 1. Pasos de WF-02 / WF-03 / WF-06
    Object.assign(summary, await runDueSteps());

    // 1b. Demo de autoservicio: reintentos de provisión y serie WF-04T (MKT-16 §5)
    Object.assign(summary, await runTrialSteps(now));

    // 2. Entrada a WF-06
    summary.reengagementEntered = await scanReengagement();

    // 3. SLA del primer contacto (4 h hábiles) y reasignación (8 h)
    const late = await db.select().from(handoffs).where(and(inArray(handoffs.status, ["SOLICITADA"]), isNull(handoffs.firstContactAt), lte(handoffs.slaDueAt, now)));
    summary.slaAlerts = 0;
    for (const h of late) {
      const [c] = await db.select({ company: contacts.company, email: contacts.email, firstName: contacts.firstName }).from(contacts).where(eq(contacts.id, h.contactId));
      if (!h.slaAlertedAt) {
        await db.update(handoffs).set({ slaAlertedAt: now, slaMet: false }).where(eq(handoffs.id, h.id));
        const admins = await db.select({ id: users.id }).from(users).where(and(eq(users.active, true), eq(users.role, "SUPERADMIN")));
        await notify({ kind: "sla_vencido", title: `SLA vencido · ${c?.company ?? c?.email}`, body: `No hay primer contacto registrado y el plazo de ${general.slaBusinessHours} h hábiles venció el ${fmtDate(h.slaDueAt, true)}.`, href: `/demos/${h.id}`, userIds: [h.ownerId ?? "", ...admins.map((a) => a.id)].filter(Boolean), dedupeKey: `sla:${h.id}`, email: true });
        summary.slaAlerts++;
      }
      if (h.reassignDueAt <= now && !h.reassignAlertedAt) {
        await db.update(handoffs).set({ reassignAlertedAt: now }).where(eq(handoffs.id, h.id));
        if (general.autoReassign) {
          const [contact] = await db.select().from(contacts).where(eq(contacts.id, h.contactId));
          const newOwner = await pickOwner({ ...contact, ownerId: null, accountId: null });
          if (newOwner && newOwner !== h.ownerId) await db.update(handoffs).set({ ownerId: newOwner }).where(eq(handoffs.id, h.id));
        }
        await notify({ kind: "reasignar", title: `Reasignar · ${c?.company ?? c?.email}`, body: `Pasaron ${general.reassignBusinessHours} h hábiles sin primer contacto.${general.autoReassign ? " Se reasignó automáticamente." : " Reasigne el lead desde su ficha."}`, href: `/demos/${h.id}`, dedupeKey: `reassign:${h.id}`, email: true });
      }
    }

    // 4. Recordatorio D3 24 horas antes de la demo (automático)
    const soon = await db.select().from(handoffs).where(and(eq(handoffs.status, "AGENDADA"), isNull(handoffs.reminderSentAt), gte(handoffs.scheduledFor, new Date(now.getTime() + 60 * 60_000)), lte(handoffs.scheduledFor, new Date(now.getTime() + 24 * 3_600_000))));
    summary.reminders = 0;
    for (const h of soon) {
      const [c] = await db.select().from(contacts).where(eq(contacts.id, h.contactId));
      const res = await sendTemplateToContact({ ...c, ownerId: h.ownerId ?? c.ownerId }, "d3", { workflow: "WF-04", vars: { fecha_demo: fmtLongDate(h.scheduledFor!), hora_demo: fmtTime(h.scheduledFor!), enlace_reunion: h.meetingUrl ?? "" } });
      await db.update(handoffs).set({ reminderSentAt: now }).where(eq(handoffs.id, h.id));
      if (res.status === "SENT" || res.status === "OUTBOX") summary.reminders++;
    }

    // 5. Demos con hora pasada sin cerrar (marcar realizada o no asistió)
    const pending = await db.select().from(handoffs).where(and(eq(handoffs.status, "AGENDADA"), lte(handoffs.scheduledFor, new Date(now.getTime() - 2 * 3_600_000))));
    for (const h of pending) {
      await notify({ kind: "demo_sin_cierre", title: "Registre el resultado de la demo", body: `La demo del ${fmtDate(h.scheduledFor, true)} sigue como agendada. Márquela como realizada o no asistió (D4/D5).`, href: `/demos/${h.id}`, userIds: h.ownerId ? [h.ownerId] : undefined, dedupeKey: `demo_close:${h.id}` });
    }

    // 6. ABM: cuentas ABM eligible sin Tier y Tier 1 sin actividad en 21 días
    const eligible = await db.select().from(accounts).where(and(gte(accounts.accountScore, (await getSetting("scoring")).thresholds.abmEligible), eq(accounts.tier, "NONE")));
    for (const a of eligible) {
      await notify({ kind: "abm_eligible", title: `Cuenta ABM eligible · ${a.name}`, body: `Account Score ${a.accountScore}/100. Decida el Tier (Account Score ≠ Tier).`, href: `/cuentas/${a.id}`, dedupeKey: `abm_eligible:${a.id}` });
    }
    const stale = await db.select().from(accounts).where(and(eq(accounts.tier, "TIER_1"), ne(accounts.abmStatus, "DESCARTADA"), or(isNull(accounts.lastActivityAt), lte(accounts.lastActivityAt, addDays(now, -general.abmNoActivityDays)))));
    const window = Math.floor(now.getTime() / (general.abmNoActivityDays * 86_400_000));
    for (const a of stale) {
      await notify({ kind: "abm_sin_actividad", title: `Tier 1 sin actividad · ${a.name}`, body: `Sin actividad registrada en ${general.abmNoActivityDays} días.`, href: `/cuentas/${a.id}`, userIds: a.ownerId ? [a.ownerId] : undefined, dedupeKey: `abm_stale:${a.id}:${window}` });
    }
    summary.abmAlerts = eligible.length + stale.length;

    // 7. Oportunidades con próximo paso vencido
    const overdue = await db.select().from(opportunities).where(and(notInArray(opportunities.stage, ["GANADA", "PERDIDA"]), lte(opportunities.nextStepAt, now)));
    for (const o of overdue) {
      await notify({ kind: "opp_vencida", title: `Próximo paso vencido · ${o.name}`, body: `${o.nextStep} (${fmtDate(o.nextStepAt)}). Actualice la oportunidad.`, href: `/oportunidades?abrir=${o.id}`, userIds: o.ownerId ? [o.ownerId] : undefined, dedupeKey: `opp:${o.id}:${o.nextStepAt.toISOString().slice(0, 10)}` });
    }
    summary.oppAlerts = overdue.length;

    // 7b. Tareas automáticas del comercial y recordatorio de tareas vencidas (entrega 6)
    const tk = await syncAutoTasks(now);
    summary.tasksCreated = tk.created;
    summary.tasksResolved = tk.resolved;
    summary.taskReminders = tk.reminded;

    // 7c. Informe semanal a la gerencia (entrega 11) y respaldo diario de la base (entrega 10)
    if (await weeklyReportDue(now)) {
      const wr = await sendWeeklyReport(now);
      summary.weeklyReportSent = wr.status === "SENT" ? wr.delivered : 0;
    }
    if (backupDir() && backupDueToday(now)) {
      const b = await runBackup(now);
      summary.backupOk = b.ok ? 1 : 0;
      await audit(b.ok ? "backup.daily" : "backup.daily_failed", { detail: b.ok ? { file: b.file.name, bytes: b.file.bytes, tables: b.tables, removed: b.removed.length } : { error: b.error } });
      if (!b.ok) await notify({ kind: "sistema", title: "El respaldo diario del CRM falló", body: b.error, href: "/exportar", dedupeKey: `backup_fail:${now.toISOString().slice(0, 10)}`, email: true });
    }

    // 8. LOPDP: borrar formularios sin confirmar (7 días) y confirmados ya ingresados (30 días)
    summary.pendingPurged = await purgePending();
    // 9. LOPDP: actividad web según los plazos de Configuración → Sitio web (MKT-15)
    summary.webPurged = await purgeWeb();

    await db.update(engineRuns).set({ finishedAt: new Date(), summary }).where(eq(engineRuns.id, run.id));
    return { skipped: false as const, summary };
  } catch (e) {
    const error = e instanceof Error ? `${e.message}\n${e.stack}` : String(e);
    await db.update(engineRuns).set({ finishedAt: new Date(), summary, error }).where(eq(engineRuns.id, run.id));
    console.error(JSON.stringify({ level: "error", msg: "engine_failed", error }));
    return { skipped: false as const, summary, error };
  } finally {
    await lockClient.query("SELECT pg_advisory_unlock($1)", [LOCK_ID]).catch(() => undefined);
    lockClient.release();
  }
}
