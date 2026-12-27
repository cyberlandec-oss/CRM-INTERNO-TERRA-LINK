import { and, eq, gte, inArray, isNull, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { auditLog, emailMessages, newToken, opportunities, tasks, users } from "@/db/schema";
import { renderEmail } from "@/lib/email/render";
import { deliver } from "@/lib/email/transport";
import { channelLabel } from "@/lib/origin";
import { inboundFunnel, originMetrics, salesForecast, trialMetrics, conversion } from "@/lib/metrics";
import { getSetting } from "@/lib/settings";
import { env } from "@/lib/util/env";
import { audit } from "@/lib/util/audit";
import { isReportTime, weekKey, weekStart } from "./week";

/**
 * Informe semanal para la gerencia (entrega 11, 2026-12-27).
 * Semana cerrada de lunes 00:00 a lunes 00:00 (hora de Ecuador), comparada con la anterior. Se envía una vez por semana,
 * el lunes desde las 08:00, a los destinatarios de Configuración. Excluye contactos de prueba, como el Dashboard.
 */
const DAY = 86_400_000;
const OFF = 5 * 3_600_000;

const usd = (n: number) => `US$ ${Math.round(n).toLocaleString("es-EC")}`;
const delta = (a: number, b: number) => (b === 0 ? (a ? "nuevo" : "=") : `${a >= b ? "+" : ""}${Math.round(((a - b) / b) * 100)} %`);
const fmtDay = (d: Date) => new Intl.DateTimeFormat("es-EC", { day: "numeric", month: "long", timeZone: "America/Guayaquil" }).format(d);

export async function buildWeeklyReport(now = new Date()) {
  const general = await getSetting("general");
  const to = weekStart(now);
  const from = new Date(to.getTime() - 7 * DAY);
  const prevFrom = new Date(from.getTime() - 7 * DAY);
  const f = { from, to: new Date(to.getTime() - 1) };
  const fp = { from: prevFrom, to: new Date(from.getTime() - 1) };
  const business = { start: general.businessStart, end: general.businessEnd, sla: general.slaBusinessHours };
  const [fun, prev, trial, origin, fc, conv] = await Promise.all([inboundFunnel(f), inboundFunnel(fp), trialMetrics(f, business), originMetrics(f), salesForecast(now), conversion(f, business)]);
  const [won] = await db.select({ n: sql<number>`count(*)::int`, usd: sql<number>`COALESCE(sum(${opportunities.amountUsd}), 0)::int` }).from(opportunities).where(and(eq(opportunities.stage, "GANADA"), gte(opportunities.closedAt, from), lt(opportunities.closedAt, to)));
  const [lost] = await db.select({ n: sql<number>`count(*)::int` }).from(opportunities).where(and(eq(opportunities.stage, "PERDIDA"), gte(opportunities.closedAt, from), lt(opportunities.closedAt, to)));
  const overdue = await db.select({ name: users.name, n: sql<number>`count(*)::int` }).from(tasks).innerJoin(users, eq(users.id, tasks.ownerId)).where(and(isNull(tasks.doneAt), lt(tasks.dueAt, now), inArray(users.role, ["COMERCIAL", "MARKETING", "SUPERADMIN"]))).groupBy(users.name);
  const nextMonth = fc.months[1];
  const channels = origin.channels.slice().sort((a, b) => b.leads - a.leads).slice(0, 5);
  const crm = env.publicUrl;
  const subject = `Informe semanal Terra Link · ${fmtDay(from)} al ${fmtDay(new Date(to.getTime() - DAY))}`;
  const body = [
    `Resumen de la semana del **${fmtDay(from)} al ${fmtDay(new Date(to.getTime() - DAY))}** (hora de Ecuador), comparado con la semana anterior. Contactos de prueba excluidos.`,
    "**Embudo**",
    [
      `- Leads nuevos: **${fun.leads}** (${delta(fun.leads, prev.leads)})`,
      `- MQL: **${fun.mql}** (${delta(fun.mql, prev.mql)})`,
      `- Demos solicitadas: **${fun.demoRequested}** · agendadas ${fun.scheduled} · realizadas ${fun.completed}`,
      `- Demos de autoservicio: ${trial.requested} solicitadas · ${trial.granted} otorgadas · ${trial.started} con ingreso · ${trial.inReviewNow} en revisión ahora`,
      `- Oportunidades nuevas: **${fun.opportunities}** · ganadas ${won?.n ?? 0} (${usd(won?.usd ?? 0)}) · perdidas ${lost?.n ?? 0}`,
      `- Primer contacto dentro de ${general.slaBusinessHours} h hábiles: ${conv.slaRate === null ? "sin casos" : `${Math.round(conv.slaRate * 100)} %`}`,
    ].join("\n"),
    "**Origen de los leads**",
    channels.length ? channels.map((c) => `- ${channelLabel(c.k)}: ${c.leads} leads · ${c.demos} demos · ${c.opps} oportunidades${c.wonUsd ? ` · ${usd(c.wonUsd)} ganados` : ""}`).join("\n") : "- Sin leads esta semana.",
    "**Proyección de ventas** (estimación interna, no compromiso del cliente)",
    [
      `- Valor en curso: **${usd(fc.pipeline)}** · ponderado **${usd(fc.weighted)}**`,
      nextMonth ? `- Próximo mes: ${nextMonth.open} oportunidades, ${usd(nextMonth.weighted)} ponderado` : "",
      fc.noDate || fc.overdue ? `- Por completar: ${fc.noDate} sin fecha probable de cierre · ${fc.overdue} con cierre vencido` : "",
    ].filter(Boolean).join("\n"),
    "**Equipo**",
    overdue.length ? overdue.map((o) => `- ${o.name}: ${o.n} tareas vencidas`).join("\n") : "- Sin tareas vencidas.",
  ].join("\n\n");
  const rendered = renderEmail(
    { subject, preheader: `${fun.leads} leads · ${fun.demoRequested} demos · ${fun.opportunities} oportunidades · ${usd(fc.weighted)} proyectado`, body, ctaLabel: "Abrir el Dashboard", ctaUrl: `${crm}/` },
    { vars: {}, token: newToken(), publicUrl: crm, siteUrl: general.siteUrl, kind: "interno", senderName: "CRM", senderTitle: "", companyLegalName: general.companyLegalName, track: false },
  );
  return { week: weekKey(from), from, to, subject, rendered, data: { fun, prev, trial, won, lost, fc, channels, overdue, slaRate: conv.slaRate } };
}

export async function sendWeeklyReport(now = new Date(), opts: { force?: boolean; userId?: string | null; to?: string[] } = {}) {
  const general = await getSetting("general");
  const recipients = (opts.to ?? general.managementEmails).filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
  if (!recipients.length) return { status: "SKIPPED" as const, reason: "Sin destinatarios en Configuración." };
  const r = await buildWeeklyReport(now);
  if (!opts.force) {
    const [sent] = await db.select({ id: auditLog.id }).from(auditLog).where(and(eq(auditLog.action, "report.weekly_sent"), sql`${auditLog.detail}->>'week' = ${r.week}`)).limit(1);
    if (sent) return { status: "SKIPPED" as const, reason: "Ya se envió esta semana." };
  }
  let ok = 0;
  for (const to of recipients) {
    const [msg] = await db.insert(emailMessages).values({ token: newToken(), toEmail: to, templateKey: "int_informe_semanal", workflow: "INTERNO", transactional: true, subject: r.subject, html: r.rendered.html, text: r.rendered.text, status: "QUEUED" }).returning({ id: emailMessages.id });
    try {
      const res = await deliver({ to, fromName: "CRM AGRODEVEC", subject: r.subject, html: r.rendered.html, text: r.rendered.text });
      await db.update(emailMessages).set({ status: res.status, sentAt: new Date(), providerId: res.providerId }).where(eq(emailMessages.id, msg.id));
      ok++;
    } catch (e) {
      await db.update(emailMessages).set({ status: "FAILED", error: (e as Error).message.slice(0, 500) }).where(eq(emailMessages.id, msg.id));
    }
  }
  await audit("report.weekly_sent", { userId: opts.userId ?? null, detail: { week: r.week, recipients: recipients.length, delivered: ok, manual: Boolean(opts.force) } });
  return { status: "SENT" as const, week: r.week, delivered: ok, recipients: recipients.length };
}

/** El motor lo llama en cada ciclo: lunes desde las 08:00 de Ecuador, una vez por semana, si está activado. */
export async function weeklyReportDue(now = new Date()) {
  const general = await getSetting("general");
  if (!general.weeklyReportEnabled || !general.managementEmails.length) return false;
  return isReportTime(now);
}
