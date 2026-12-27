import type { Metadata } from "next";
import Link from "next/link";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { contacts, trials } from "@/db/schema";
import { Badge, Flash, PageHead, Score } from "@/components/ui";
import { can, requireUser } from "@/lib/auth/session";
import { PROFILE_LABEL, TRIAL_STATUS_LABEL } from "@/lib/trial/engine";
import { terraLinkConfigured } from "@/lib/trial/terralink";
import type { TrialProfile } from "@/lib/trial/evaluate";
import { businessHoursBetween, fmtDate } from "@/lib/time/business";
import { getSetting } from "@/lib/settings";
import { approveAction, extendAction, guidedAction, rejectAction, suspendAction } from "./actions";

export const metadata: Metadata = { title: "Demos de autoservicio" };

const VIEWS = [
  { id: "revision", label: "En revisión", statuses: ["EN_REVISION", "ERROR_PROVISION"] },
  { id: "vivas", label: "Otorgadas y activas", statuses: ["APROBADA", "PROVISIONADA", "ACTIVA", "POR_VENCER"] },
  { id: "terminadas", label: "Vencidas y cerradas", statuses: ["VENCIDA", "CONVERTIDA", "CERRADA"] },
  { id: "descartadas", label: "Rechazadas o guiadas", statuses: ["RECHAZADA", "GUIADA"] },
];
const DECISION_LABEL: Record<string, string> = { A: "A · automática 5 días", B: "B · automática 3 días", ABM: "ABM · un clic", C: "C · revisión comercial" };
const MILESTONE: Record<string, string> = { PLOT: "parcela", DOCUMENT: "documento", LOT: "lote", DD_CASE: "expediente", AI_CONNECTED: "asistente IA", IMPORT: "importación" };
const tone = (st: string) => (["EN_REVISION", "POR_VENCER"].includes(st) ? "warn" : st === "ERROR_PROVISION" ? "bad" : ["PROVISIONADA", "ACTIVA", "APROBADA"].includes(st) ? "ok" : undefined);

export default async function TrialsPage({ searchParams }: PageProps<"/demos/autoservicio">) {
  const user = await requireUser();
  const sp = await searchParams;
  const abrir = typeof sp.abrir === "string" ? sp.abrir : null;
  let view = VIEWS.find((v) => v.id === sp.vista) ?? VIEWS[0];
  if (abrir && !sp.vista) {
    const [t] = await db.select({ status: trials.status }).from(trials).where(eq(trials.id, abrir));
    if (t) view = VIEWS.find((v) => v.statuses.includes(t.status)) ?? view;
  }
  const rows = await db.select({ t: trials, c: contacts }).from(trials).innerJoin(contacts, eq(contacts.id, trials.contactId))
    .where(inArray(trials.status, view.statuses)).orderBy(view.id === "revision" ? asc(trials.createdAt) : desc(trials.createdAt)).limit(300);
  const general = await getSetting("general");
  const sla = general.slaBusinessHours;
  const now = new Date();
  const waiting = (created: Date) => businessHoursBetween(created, now, general.businessStart, general.businessEnd);
  const overdue = view.id === "revision" ? rows.filter(({ t }) => t.status === "EN_REVISION" && waiting(t.createdAt) > sla).length : 0;
  const seller = can(user, ["COMERCIAL"]);
  return (
    <>
      <PageHead title="Demos de autoservicio (WF-04T)" sub="Demo solicitada ≠ otorgada ≠ iniciada ≠ oportunidad. La regla A/B/ABM/C se aplica con el diagnóstico completo; los bloqueos mandan a revisión, nunca rechazan. El acceso lo crea Terra Link y el CRM lo envía una sola vez (T0)." />
      <Flash sp={sp} />
      {!terraLinkConfigured() && <p className="alert warn">Terra Link no está configurado (TERRA_LINK_API_URL y TERRA_LINK_DEMO_SECRET): las demos aprobadas no se pueden otorgar desde aquí.</p>}
      {view.id === "revision" && rows.length > 0 && (
        <p className={`alert ${overdue ? "warn" : ""}`} role="status">
          {rows.length} {rows.length === 1 ? "solicitud espera" : "solicitudes esperan"} decisión, la más antigua primero. Objetivo: decidir en {sla} h hábiles ({general.businessStart}–{general.businessEnd}, hora de Ecuador).
          {overdue ? ` ${overdue} ya ${overdue === 1 ? "superó" : "superaron"} ese plazo: se avisa al equipo comercial y al superusuario.` : ""}
        </p>
      )}
      <nav className="tabs" aria-label="Vistas">
        {VIEWS.map((v) => <Link key={v.id} href={`/demos/autoservicio?vista=${v.id}`} aria-current={v.id === view.id ? "page" : undefined}>{v.label}</Link>)}
        <Link href="/demos" style={{ marginLeft: "auto" }}>Ver handoffs (WF-04)</Link>
      </nav>
      {rows.length === 0 ? <p className="muted">No hay demos en esta vista.</p> : (
        <div className="table-wrap">
          <table className="t">
            <thead><tr><th>Lead</th><th>Perfil</th><th>Regla</th><th className="num">Score</th><th>Estado</th>{view.id === "revision" && <th>Espera</th>}<th>Vence</th><th>Uso</th><th>Acción</th></tr></thead>
            <tbody>
              {rows.map(({ t, c }) => (
                <tr key={t.id} id={t.id} style={abrir === t.id ? { outline: "2px solid var(--brand, #2d6a4f)" } : undefined}>
                  <td>
                    <Link className="rowlink" href={`/contactos/${c.id}`}>{c.company ?? c.email}</Link>
                    <div className="small muted">{c.firstName} {c.lastName} · {fmtDate(t.createdAt, true)}</div>
                    {t.handoffId && <div className="small"><Link href={`/demos/${t.handoffId}`}>Handoff</Link></div>}
                  </td>
                  <td className="small">{t.profile ? PROFILE_LABEL[t.profile as TrialProfile] : "Sin perfil (guiada)"}{t.focusBlocks.length ? <div className="muted">Enfoque: {t.focusBlocks.join(", ")}</div> : null}</td>
                  <td className="small"><strong>{DECISION_LABEL[t.decision] ?? t.decision}</strong><div className="muted">{t.reasons.join(" · ")}</div></td>
                  <td className="num"><Score value={c.leadScore} /></td>
                  <td><Badge tone={tone(t.status)}>{TRIAL_STATUS_LABEL[t.status] ?? t.status}</Badge>{t.error && <div className="small muted">{t.error}</div>}{t.rejectReason && <div className="small muted">Motivo: {t.rejectReason}</div>}</td>
                  {view.id === "revision" && (() => {
                    const h = waiting(t.createdAt);
                    const late = t.status === "EN_REVISION" && h > sla;
                    return <td className="small"><Badge tone={late ? "bad" : h > sla / 2 ? "warn" : "ok"}>{h < 1 ? "< 1 h" : `${Math.floor(h)} h`} hábiles</Badge><div className="muted">{late ? `Fuera de plazo (${sla} h)` : `Plazo: ${sla} h`}</div></td>;
                  })()}
                  <td className="small">{t.expiresAt ? fmtDate(t.expiresAt, true) : "—"}{t.extensions ? <div className="muted">Extendida ×{t.extensions}</div> : null}</td>
                  <td className="small">{t.startedAt ? `Entró ${fmtDate(t.startedAt)}` : t.provisionedAt ? "Aún no entra" : "—"}<div className="muted">Días con uso: {t.activeDays}{t.milestones.length ? ` · ${t.milestones.map((m) => MILESTONE[m] ?? m).join(", ")}` : ""}</div></td>
                  <td className="small">
                    {seller && ["EN_REVISION", "ERROR_PROVISION", "APROBADA"].includes(t.status) && (
                      <div className="stack">
                        {t.profile && (
                          <form action={approveAction.bind(null, t.id)} className="row">
                            <select name="days" defaultValue={t.durationDays === 3 ? "3" : "5"} aria-label="Duración"><option value="5">5 días</option><option value="3">3 días</option></select>
                            <button type="submit" className="btn primary">{t.status === "ERROR_PROVISION" ? "Reintentar" : "Aprobar y otorgar"}</button>
                          </form>
                        )}
                        <form action={guidedAction.bind(null, t.id)}><button type="submit" className="btn">Demo guiada</button></form>
                        <form action={rejectAction.bind(null, t.id)} className="row">
                          <input name="reason" placeholder="Motivo del rechazo" minLength={3} required aria-label="Motivo del rechazo" />
                          <button type="submit" className="btn">Rechazar</button>
                        </form>
                      </div>
                    )}
                    {seller && ["PROVISIONADA", "ACTIVA", "POR_VENCER", "VENCIDA"].includes(t.status) && t.extensions < 1 && (
                      <form action={extendAction.bind(null, t.id)} className="row">
                        <input type="hidden" name="days" value="2" />
                        <button type="submit" className="btn">Extender 2 días</button>
                      </form>
                    )}
                    {can(user, ["SUPERADMIN"]) && ["PROVISIONADA", "ACTIVA", "POR_VENCER"].includes(t.status) && (
                      <form action={suspendAction.bind(null, t.id)} className="row">
                        <input name="reason" placeholder="Motivo" minLength={3} required aria-label="Motivo de la suspensión" />
                        <button type="submit" className="btn">Suspender</button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
