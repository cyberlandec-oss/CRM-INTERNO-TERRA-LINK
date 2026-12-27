import { whatsappSummary } from "@/lib/whatsapp/import";
import { CHANNELS, channelLabel, originOf } from "@/lib/origin";
import { TaskList } from "@/components/TaskList";
import { createTaskAction } from "@/app/(crm)/tareas/actions";
import { listTasks } from "@/lib/tasks";
import { PLAN_SUMMARY, type PlanId } from "@/lib/diagnosis/plan";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { accounts, activities, contacts, diagnoses, emailMessages, enrollments, events, handoffs, opportunities, users, visitors } from "@/db/schema";
import { SubmitButton } from "@/components/SubmitButton";
import { WebActivity } from "@/components/WebActivity";
import { contactWebSummary } from "@/lib/engine/web";
import { Badge, Flash, PageHead, Score } from "@/components/ui";
import { can, requireUser } from "@/lib/auth/session";
import { WORKFLOW_STEPS } from "@/lib/engine/workflows";
import {
  BUYING_ROLE_LABEL, COMPANY_TYPES, ENGAGEMENT_STATUS_LABEL, EVENT_LABEL, HANDOFF_STATUS_LABEL, HANDOFF_TRIGGER_LABEL,
  LIFECYCLE_LABEL, MARKETS, PLANS, SEGMENTS, STAGE_LABEL, TIER_LABEL, TRACEABILITY_STATUS, WORKFLOW_LABEL, labelOf,
} from "@/lib/options";
import { formFit, scoreBand } from "@/lib/scoring/config";
import { getSetting } from "@/lib/settings";
import { fmtDate, toLocalInput } from "@/lib/time/business";
import {
  addActivityAction, adjustScoreAction, assignOwnerAction, createOpportunityAction, deleteContactAction, emailReplyAction,
  manualDemoAction, markBouncedAction, preferenceAction, setOriginChannelAction, importWhatsappAction, whatsappAuthorAction, updateContactAction, workflowAction,
} from "../actions";

export const metadata: Metadata = { title: "Ficha del contacto" };

export default async function ContactPage({ params, searchParams }: PageProps<"/contactos/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const [c] = await db.select().from(contacts).where(eq(contacts.id, id));
  if (!c) notFound();
  const cfg = await getSetting("scoring");
  const web = await contactWebSummary(c.id, c.firstConversionAt);
  const [acc, evs, mails, acts, diags, enrs, hos, opps, team, accountList] = await Promise.all([
    c.accountId ? db.select().from(accounts).where(eq(accounts.id, c.accountId)).then((r) => r[0]) : Promise.resolve(undefined),
    db.select().from(events).where(eq(events.contactId, id)).orderBy(desc(events.occurredAt)).limit(150),
    db.select({ id: emailMessages.id, subject: emailMessages.subject, templateKey: emailMessages.templateKey, status: emailMessages.status, createdAt: emailMessages.createdAt, clicks: emailMessages.clicks, workflow: emailMessages.workflow }).from(emailMessages).where(eq(emailMessages.contactId, id)).orderBy(desc(emailMessages.createdAt)).limit(50),
    db.select({ a: activities, user: users.name }).from(activities).leftJoin(users, eq(users.id, activities.userId)).where(eq(activities.contactId, id)).orderBy(desc(activities.at)).limit(50),
    db.select().from(diagnoses).where(eq(diagnoses.contactId, id)).orderBy(desc(diagnoses.createdAt)),
    db.select().from(enrollments).where(eq(enrollments.contactId, id)).orderBy(desc(enrollments.startedAt)),
    db.select().from(handoffs).where(eq(handoffs.contactId, id)).orderBy(desc(handoffs.requestedAt)),
    db.select().from(opportunities).where(eq(opportunities.contactId, id)).orderBy(desc(opportunities.createdAt)),
    db.select({ id: users.id, name: users.name, role: users.role }).from(users).where(eq(users.active, true)).orderBy(asc(users.name)),
    db.select({ id: accounts.id, name: accounts.name }).from(accounts).orderBy(asc(accounts.name)),
  ]);
  const fit = formFit(c, cfg);
  const band = scoreBand(c.leadScore, cfg);
  const editor = can(user, ["MARKETING", "COMERCIAL"]);
  const contactTasks = await listTasks({ contactId: id, limit: 30 });
  const [firstVisit] = await db.select({ t: visitors.firstTouch }).from(visitors).where(eq(visitors.contactId, id)).orderBy(asc(visitors.firstSeenAt)).limit(1);
  const origin = originOf({ ...c, visitorTouch: firstVisit?.t });
  const wa = await whatsappSummary(id);
  const diag = diags[0];
  const owner = team.find((u) => u.id === c.ownerId);
  const up = updateContactAction.bind(null, id);

  return (
    <>
      <PageHead
        crumbs={[{ href: "/contactos", label: "Contactos" }]}
        title={`${c.firstName} ${c.lastName}`}
        sub={<>{c.jobTitle ?? "Sin cargo"} · {c.company ?? "—"} · <a href={`mailto:${c.email}`}>{c.email}</a>{c.phone ? ` · ${c.phone}` : ""}</>}
        actions={
          editor ? (
            <>
              <Link className="btn btn-secondary" href={`/contactos/${id}/correo`}>Enviar correo</Link>
              <a className="btn btn-secondary" href={`/contactos/${id}/exportar`}>Exportar datos (LOPDP)</a>
            </>
          ) : null
        }
      />
      <Flash sp={sp} />
      <div className="grid grid-4" style={{ marginBottom: 16 }}>
        <div className="card stat">
          <span className="stat-label">Lead Score</span>
          <span className="row"><Score value={c.leadScore} /> <span className="small muted">{band.label}</span></span>
          <span className="stat-sub">Fit {c.scoreFit}/40 · Engagement {c.scoreEngagement}/40 · Comercial {c.scoreCommercial}/20</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Ciclo de vida</span>
          <span className="row"><Badge tone={c.lifecycle === "LEAD" ? undefined : "ok"}>{LIFECYCLE_LABEL[c.lifecycle]}</Badge> {!c.icpValid && <Badge tone="warn">Fuera de ICP</Badge>} {c.commercialIntent && <Badge tone="info">Intención comercial</Badge>}</span>
          <span className="stat-sub">MQL: {fmtDate(c.mqlAt)} · SQL: {fmtDate(c.sqlAt)}</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Workflow activo (motor de prioridad)</span>
          <span><Badge tone="brand">{c.activeWorkflow ? WORKFLOW_LABEL[c.activeWorkflow] ?? c.activeWorkflow : "Ninguno"}</Badge></span>
          <span className="stat-sub">Engagement: {ENGAGEMENT_STATUS_LABEL[c.engagementStatus]} · última señal {fmtDate(c.lastMeaningfulEngagementAt)}</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Consentimiento</span>
          <span className="row">{c.suppressed ? <Badge tone="bad">MARKETING_SUPPRESSED</Badge> : c.marketingOptIn ? <Badge tone="ok">Opt-in de marketing</Badge> : <Badge>Solo transaccional</Badge>} {c.contentPreference === "solo_recursos" && <Badge tone="info">Solo recursos</Badge>} {c.bounced && <Badge tone="bad">Rebote</Badge>}</span>
          <span className="stat-sub">{c.emailVerifiedAt ? `Correo confirmado ${fmtDate(c.emailVerifiedAt, true)}` : "Correo sin confirmar"} · privacidad aceptada {fmtDate(c.consentAt, true)} · v{c.privacyPolicyVersion ?? "—"}</span>
        </div>
      </div>

      <div className="grid grid-side">
        <div className="stack" style={{ gap: 16 }}>
          <section className="card">
            <h2>Por qué tiene este puntaje</h2>
            <table className="t mt">
              <tbody>
                <tr><td>Tipo de empresa: {labelOf(COMPANY_TYPES, c.companyType)}</td><td className="num">+{fit.parts.companyType}</td></tr>
                <tr><td>Mercado: {labelOf(MARKETS, c.market)}</td><td className="num">+{fit.parts.market}</td></tr>
                <tr><td>Cargo: {c.jobTitle ?? "—"}</td><td className="num">+{fit.parts.seniority}</td></tr>
                <tr><td>Correo {c.freeEmail ? "gratuito" : "corporativo"}</td><td className="num">+{fit.parts.corporateEmail}</td></tr>
                <tr><td>Trazabilidad declarada: {labelOf(TRACEABILITY_STATUS, c.traceabilityStatus)}</td><td className="num">+{fit.parts.traceability}</td></tr>
                <tr><td>Fit del diagnóstico (máx. {cfg.diagnosisFitCap})</td><td className="num">+{c.scoreFitDiag}</td></tr>
                <tr><td><strong>Fit</strong> (tope 40)</td><td className="num"><strong>{c.scoreFit}</strong></td></tr>
                <tr><td><strong>Engagement</strong> (suma de eventos con topes, tope 40)</td><td className="num"><strong>{c.scoreEngagement}</strong></td></tr>
                <tr><td><strong>Señales comerciales</strong> (diagnóstico + eventos, tope 20)</td><td className="num"><strong>{c.scoreCommercial}</strong></td></tr>
              </tbody>
            </table>
            <p className="small muted mt">MQL = Lead Score ≥ {cfg.thresholds.mql} + ICP válido. SQL = ICP + intención comercial (y score ≥ {cfg.thresholds.sqlMinScore}). 85 puntos no implican SQL.</p>
          </section>

          {diag && (
            <section className="card">
              <div className="card-head"><h2>Diagnóstico</h2><p>{fmtDate(diag.createdAt, true)} · {diags.length} en total</p></div>
              <div className="grid grid-2">
                <div>
                  {diag.maturity.map((m) => (
                    <div key={m.blockId} className="row-between small" style={{ padding: "4px 0" }}>
                      <span>{m.label}</span>
                      <Badge tone={m.level === "avanzado" ? "ok" : m.level === "en_desarrollo" ? "info" : "warn"}>{m.level.replace("_", " ")}</Badge>
                    </div>
                  ))}
                </div>
                <dl className="kv small">
                  <dt>Brechas (nivel 0)</dt><dd>{diag.gaps}</dd>
                  <dt>Próximo paso</dt><dd>{({ pilot: "Piloto", demo: "Demo", conversation: "Conversación", info: "Solo información" } as Record<string, string>)[diag.nextStep ?? ""] ?? diag.nextStep}</dd>
                  <dt>Plan sugerido</dt><dd>{diag.recommendedPlan ? `${PLAN_SUMMARY[diag.recommendedPlan as PlanId]?.name ?? diag.recommendedPlan}${diag.recommendedPilot ? " · empezar con Piloto EUDR" : ""}` : "—"}</dd>
                  <dt>Oportunidad</dt><dd>{diag.opportunity ? "Sí (gap + fit + intención)" : "No"}</dd>
                  <dt>Salida</dt><dd>{diag.routing}</dd>
                  <dt>Delta Lead</dt><dd>Fit +{diag.fitDelta} · Comercial +{diag.commercialDelta}</dd>
                  <dt>Account (diag.)</dt><dd>{diag.accountTotal}/100</dd>
                </dl>
              </div>
              <details className="box mt"><summary>Respuestas completas</summary><pre className="mono small" style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(diag.answers, null, 2)}</pre></details>
            </section>
          )}

          <WebActivity data={web} />

          <section className="card">
            <h2>Historial de eventos</h2>
            <ul className="timeline mt">
              {evs.map((e) => (
                <li key={e.id}>
                  <time dateTime={e.occurredAt.toISOString()}>{fmtDate(e.occurredAt, true)}</time>
                  <span>
                    <strong>{EVENT_LABEL[e.type] ?? e.type}</strong>
                    <span className="small muted"> · {e.source}{describe(e.data)}</span>
                  </span>
                  <span className="pts">{e.engagementPoints || e.commercialPoints ? `${e.engagementPoints ? `+${e.engagementPoints} eng` : ""}${e.engagementPoints && e.commercialPoints ? " · " : ""}${e.commercialPoints ? `+${e.commercialPoints} com` : ""}` : ""}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="card">
            <h2>Correos</h2>
            <div className="table-wrap mt">
              <table className="t">
                <thead><tr><th>Fecha</th><th>Asunto</th><th>Plantilla</th><th>Estado</th><th className="num">Clics</th></tr></thead>
                <tbody>
                  {mails.map((m) => (
                    <tr key={m.id}>
                      <td className="small">{fmtDate(m.createdAt, true)}</td>
                      <td><Link href={`/correos/mensajes/${m.id}`}>{m.subject}</Link></td>
                      <td className="small mono">{m.templateKey}</td>
                      <td><Badge tone={m.status === "SENT" ? "ok" : m.status === "OUTBOX" ? "info" : m.status === "FAILED" ? "bad" : undefined}>{({ OUTBOX: "Modo prueba", SENT: "Enviado", FAILED: "Falló", QUEUED: "En cola", SKIPPED: "Omitido" } as Record<string, string>)[m.status] ?? m.status}</Badge></td>
                      <td className="num">{m.clicks}</td>
                    </tr>
                  ))}
                  {!mails.length && <tr><td colSpan={5} className="empty">Sin correos.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <h2>Actividades comerciales</h2>
            <ul className="timeline mt">
              {acts.map(({ a, user: who }) => (
                <li key={a.id}>
                  <time>{fmtDate(a.at, true)}</time>
                  <span><strong>{a.type}</strong>{a.outcome ? ` · ${a.outcome.replace("_", " ")}` : ""}{a.body ? <div className="small">{a.body}</div> : null}</span>
                  <span className="small muted">{who}</span>
                </li>
              ))}
              {!acts.length && <li><span className="muted small">Sin actividades.</span></li>}
            </ul>
          </section>
        </div>

        <div className="stack" style={{ gap: 16 }}>
          {hos.length > 0 && (
            <section className="card">
              <h2>Demos y handoff (WF-04)</h2>
              {hos.map((h) => (
                <div key={h.id} className="row-between small" style={{ padding: "6px 0", borderBottom: "1px solid var(--linea-2)" }}>
                  <Link href={`/demos/${h.id}`}>{HANDOFF_TRIGGER_LABEL[h.trigger] ?? h.trigger}</Link>
                  <span><Badge tone={["SOLICITADA"].includes(h.status) ? "warn" : ["CERRADA_SIN_RESPUESTA", "DESCARTADA", "NO_ASISTIO"].includes(h.status) ? undefined : "ok"}>{HANDOFF_STATUS_LABEL[h.status]}</Badge> {fmtDate(h.requestedAt)}</span>
                </div>
              ))}
            </section>
          )}
          {opps.length > 0 && (
            <section className="card">
              <h2>Oportunidades</h2>
              {opps.map((o) => (
                <div key={o.id} className="row-between small" style={{ padding: "6px 0" }}>
                  <Link href={`/oportunidades?abrir=${o.id}`}>{o.name}</Link>
                  <Badge tone={o.stage === "GANADA" ? "ok" : o.stage === "PERDIDA" ? "bad" : "info"}>{STAGE_LABEL[o.stage]}</Badge>
                </div>
              ))}
            </section>
          )}

          <section className="card">
            <h2>Cuenta</h2>
            {acc ? (
              <dl className="kv small mt">
                <dt>Cuenta</dt><dd><Link href={`/cuentas/${acc.id}`}>{acc.name}</Link></dd>
                <dt>Account Score</dt><dd>{acc.accountScore}/100</dd>
                <dt>Tier ABM</dt><dd>{TIER_LABEL[acc.tier]}{acc.abmActive ? " · estrategia activa" : ""}</dd>
                <dt>Rol en la compra</dt><dd>{c.buyingRole ? BUYING_ROLE_LABEL[c.buyingRole] : "—"}</dd>
              </dl>
            ) : <p className="small muted">Sin cuenta asociada.</p>}
            <dl className="kv small mt">
              <dt>Primer toque</dt><dd>{[c.firstUtmSource, c.firstUtmMedium, c.firstUtmCampaign, c.firstUtmContent].filter(Boolean).join(" / ") || "directo"}</dd>
              <dt>Último toque</dt><dd>{[c.lastUtmSource, c.lastUtmMedium, c.lastUtmCampaign, c.lastUtmContent].filter(Boolean).join(" / ") || "directo"}</dd>
              <dt>CTA de origen</dt><dd>{c.lastCtaId ?? "—"}</dd>
              <dt>Creado</dt><dd>{fmtDate(c.createdAt, true)} · {c.source}</dd>
              <dt>WhatsApp</dt><dd>{c.whatsappHandoff ? "Continuó por WhatsApp" : "—"}</dd>
            </dl>
          </section>

          <section className="card">
            <h2>Secuencias</h2>
            {enrs.length === 0 && <p className="small muted">Nunca entró a una secuencia{c.marketingOptIn ? "." : " (sin opt-in de marketing)."}</p>}
            {enrs.map((e) => {
              const total = WORKFLOW_STEPS[e.workflow as keyof typeof WORKFLOW_STEPS]?.length ?? 0;
              return (
                <div key={e.id} className="stack" style={{ gap: 4, padding: "8px 0", borderBottom: "1px solid var(--linea-2)" }}>
                  <div className="row-between"><strong className="small">{WORKFLOW_LABEL[e.workflow] ?? e.workflow}</strong><Badge tone={e.status === "ACTIVE" ? "ok" : e.status === "PAUSED" ? "warn" : undefined}>{({ ACTIVE: "Activa", PAUSED: "Pausada", COMPLETED: "Terminada", EXITED: "Salió" } as Record<string, string>)[e.status] ?? e.status}</Badge></div>
                  <span className="small muted">Paso {Math.min(e.step, total)} de {total} · próximo {fmtDate(e.nextRunAt, true)}{e.exitReason ? ` · salida: ${e.exitReason}` : ""}</span>
                  {can(user, ["MARKETING"]) && (e.status === "ACTIVE" || e.status === "PAUSED") && (
                    <form action={workflowAction.bind(null, id)} className="row">
                      <input type="hidden" name="enrollmentId" value={e.id} />
                      {e.status === "ACTIVE" ? <SubmitButton className="btn btn-secondary btn-sm" name="op" value="pausar">Pausar</SubmitButton> : <SubmitButton className="btn btn-secondary btn-sm" name="op" value="reanudar">Reanudar</SubmitButton>}
                      <SubmitButton className="btn btn-ghost btn-sm" name="op" value="salir" confirm="¿Sacar al contacto de esta secuencia?">Sacar</SubmitButton>
                    </form>
                  )}
                </div>
              );
            })}
          </section>

          <section className="card">
            <h2>Origen</h2>
            <p className="small"><strong>{channelLabel(origin.channel)}</strong>{c.originChannel ? " (fijado a mano)" : ""}{origin.article ? <> · artículo <code>{origin.article}</code></> : null}</p>
            <p className="small muted">Primer toque: {c.firstUtmSource ? `${c.firstUtmSource} / ${c.firstUtmMedium ?? "—"}${c.firstUtmCampaign ? ` · ${c.firstUtmCampaign}` : ""}` : "sin marca de origen"}{firstVisit?.t?.referrerHost ? ` · llegó desde ${firstVisit.t.referrerHost}` : ""}</p>
            {editor && (
              <form action={setOriginChannelAction.bind(null, id)} className="row mt" style={{ gap: 8 }}>
                <label className="sr-only" htmlFor="originChannel">Canal de origen</label>
                <select id="originChannel" name="originChannel" defaultValue={c.originChannel ?? ""}><option value="">Deducir automáticamente</option>{CHANNELS.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}</select>
                <SubmitButton>Guardar</SubmitButton>
              </form>
            )}
          </section>

          <section className="card" id="whatsapp">
            <h2>Conversaciones de WhatsApp</h2>
            {wa.n ? (
              <>
                <p className="small muted">{wa.n} mensajes · del {fmtDate(wa.first)} al {fmtDate(wa.last)}{wa.n > wa.recent.length ? ` · se muestran los últimos ${wa.recent.length}` : ""}</p>
                <div className="wa-chat" role="log" aria-label="Mensajes de WhatsApp">
                  {wa.recent.map((m) => (
                    <div key={m.id} className={`wa-msg ${m.fromContact ? "in" : "out"}`}>
                      <span className="wa-meta">{m.author} · {fmtDate(m.at, true)}</span>
                      <span className={m.media ? "muted" : undefined} style={{ whiteSpace: "pre-wrap" }}>{m.body}</span>
                    </div>
                  ))}
                </div>
                {editor && wa.authors.length > 1 && (
                  <form action={whatsappAuthorAction.bind(null, id)} className="row mt" style={{ gap: 8 }}>
                    <label className="small" htmlFor="wa-author">El contacto es</label>
                    <select id="wa-author" name="author" defaultValue={wa.authors.find((a) => a.isContact)?.author ?? ""}>{wa.authors.map((a) => <option key={a.author} value={a.author}>{a.author} ({a.n})</option>)}</select>
                    <SubmitButton>Guardar</SubmitButton>
                  </form>
                )}
              </>
            ) : <p className="small muted">Aún no hay conversaciones importadas.</p>}
            {editor && (
              <form action={importWhatsappAction.bind(null, id)} className="stack mt">
                <div className="field"><label htmlFor="wa-chat">Importar chat exportado (.txt)</label><input id="wa-chat" name="chat" type="file" accept=".txt,text/plain" required /></div>
                <div className="field"><label htmlFor="wa-alias">Cómo aparece el contacto en el chat (opcional)</label><input id="wa-alias" name="alias" type="text" placeholder={c.firstName} maxLength={80} /></div>
                <p className="hint">En el teléfono: abra el chat → ⋮ / nombre del contacto → Exportar chat → Sin archivos. Reimportar no duplica mensajes.</p>
                <SubmitButton>Importar</SubmitButton>
              </form>
            )}
          </section>

          <section className="card" id="tareas">
            <h2>Tareas</h2>
            <TaskList rows={contactTasks} back={`/contactos/${id}`} showContact={false} showOwner canAct={(t) => t.ownerId === user.id || user.role === "SUPERADMIN"} />
            {editor && (
              <form action={createTaskAction} className="stack mt">
                <input type="hidden" name="back" value={`/contactos/${id}`} />
                <input type="hidden" name="contactId" value={id} />
                <div className="form-grid">
                  <div className="field full"><label htmlFor="task-title">Nueva tarea</label><input id="task-title" name="title" type="text" required maxLength={200} placeholder="Llamar para confirmar la demo" /></div>
                  <div className="field"><label htmlFor="task-due">Para cuándo</label><input id="task-due" name="dueAt" type="datetime-local" required defaultValue={toLocalInput(new Date(Date.now() + 86_400_000))} /></div>
                </div>
                <SubmitButton>Crear tarea</SubmitButton>
              </form>
            )}
          </section>

          {editor && (
            <>
              <section className="card">
                <h2>Registrar actividad</h2>
                <form action={addActivityAction.bind(null, id)} className="stack mt">
                  <div className="form-grid">
                    <div className="field"><label htmlFor="type">Tipo</label><select id="type" name="type"><option value="llamada">Llamada</option><option value="whatsapp">WhatsApp</option><option value="correo">Correo personal</option><option value="reunion">Reunión</option><option value="linkedin">LinkedIn</option><option value="nota">Nota interna</option></select></div>
                    <div className="field"><label htmlFor="outcome">Resultado</label><select id="outcome" name="outcome"><option value="">—</option><option value="contesto">Contestó</option><option value="sin_respuesta">Sin respuesta</option><option value="agendo">Agendó demo</option><option value="intencion">Expresó intención de compra</option><option value="no_interesado">No interesado</option></select></div>
                    <div className="field full"><label htmlFor="at">Fecha y hora</label><input id="at" name="at" type="datetime-local" defaultValue={toLocalInput(new Date())} /></div>
                    <div className="field full"><label htmlFor="body">Detalle</label><textarea id="body" name="body" style={{ minHeight: 70 }} /></div>
                  </div>
                  <p className="hint">Un contacto humano cierra el SLA de 4 h hábiles del handoff abierto. «Intención» pasa el lead a WF-04.</p>
                  <SubmitButton>Registrar</SubmitButton>
                </form>
              </section>

              <section className="card">
                <h2>Respuesta a un correo</h2>
                <form action={emailReplyAction.bind(null, id)} className="stack mt">
                  <div className="field"><label htmlFor="note">Resumen de la respuesta</label><input id="note" name="note" type="text" /></div>
                  <label className="checkbox"><input type="checkbox" name="intent" /> Expresa intención (pide reunión, precio, demo)</label>
                  <SubmitButton className="btn btn-secondary">Registrar respuesta</SubmitButton>
                </form>
              </section>

              <section className="card">
                <h2>Demo pedida fuera del formulario</h2>
                <form action={manualDemoAction.bind(null, id)} className="stack mt">
                  <div className="field"><label htmlFor="via">Canal</label><select id="via" name="via"><option value="whatsapp">WhatsApp</option><option value="telefono">Teléfono</option><option value="evento">Evento</option><option value="correo">Correo</option></select></div>
                  <label className="checkbox"><input type="checkbox" name="sendD1" defaultChecked /> Enviar confirmación D1 por correo</label>
                  <SubmitButton className="btn btn-secondary">Registrar demo solicitada</SubmitButton>
                </form>
              </section>

              {can(user, ["COMERCIAL"]) && (
                <section className="card">
                  <h2>Crear oportunidad</h2>
                  <p className="small muted">Solo si hay necesidad, encaje y un siguiente paso acordado con fecha.</p>
                  <form action={createOpportunityAction.bind(null, id)} className="stack mt">
                    <div className="field"><label htmlFor="oname">Nombre</label><input id="oname" name="name" type="text" placeholder={`${c.company ?? ""} · Piloto EUDR`} /></div>
                    <div className="form-grid">
                      <div className="field"><label htmlFor="plan">Plan</label><select id="plan" name="plan"><option value="">—</option>{PLANS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}</select></div>
                      <div className="field"><label htmlFor="amountUsd">Valor anual (USD)</label><input id="amountUsd" name="amountUsd" type="number" min={0} /></div>
                      <div className="field"><label htmlFor="expectedCloseAt">Fecha probable de cierre</label><input id="expectedCloseAt" name="expectedCloseAt" type="date" /></div>
                      <div className="field"><label htmlFor="oprob">Probabilidad (%)</label><input id="oprob" name="probability" type="number" min={0} max={100} placeholder="10 (Descubrimiento)" /></div>
                      <div className="field full"><label htmlFor="nextStep">Siguiente paso acordado</label><input id="nextStep" name="nextStep" type="text" required /></div>
                      <div className="field"><label htmlFor="nextStepAt">Fecha</label><input id="nextStepAt" name="nextStepAt" type="date" required /></div>
                    </div>
                    <SubmitButton>Crear oportunidad</SubmitButton>
                  </form>
                </section>
              )}

              <section className="card">
                <h2>Responsable</h2>
                <form action={assignOwnerAction.bind(null, id)} className="row mt">
                  <select name="ownerId" defaultValue={c.ownerId ?? ""} aria-label="Responsable" style={{ flex: 1 }}><option value="">Sin asignar</option>{team.filter((u) => u.role !== "LECTURA").map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
                  <SubmitButton className="btn btn-secondary">Asignar</SubmitButton>
                </form>
                <p className="small muted mt">Actual: {owner?.name ?? "sin asignar"}</p>
              </section>

              <section className="card">
                <h2>Preferencias y consentimiento</h2>
                <form action={preferenceAction.bind(null, id)} className="stack mt">
                  <div className="field"><label htmlFor="choice">Lo que pidió la persona</label><select id="choice" name="choice"><option value="baja">Darse de baja (suprimir)</option><option value="solo_recursos">Solo recursos nuevos</option><option value="todo">Recibir todo (vuelve a marketing)</option></select></div>
                  <label className="checkbox"><input type="checkbox" name="confirmConsent" /> Confirmo que la persona pidió expresamente volver a recibir correos (solo para «Recibir todo»)</label>
                  <SubmitButton className="btn btn-secondary">Aplicar</SubmitButton>
                </form>
                {!c.bounced && (
                  <form action={markBouncedAction.bind(null, id)} className="mt">
                    <SubmitButton className="btn btn-ghost btn-sm" confirm="¿Marcar el correo como inválido (rebote duro)?">Marcar rebote duro</SubmitButton>
                  </form>
                )}
              </section>

              {can(user, ["MARKETING"]) && (
                <section className="card">
                  <h2>Ajuste manual de puntaje</h2>
                  <form action={adjustScoreAction.bind(null, id)} className="stack mt">
                    <div className="form-grid">
                      <div className="field"><label htmlFor="engagement">Engagement (±)</label><input id="engagement" name="engagement" type="number" min={-20} max={20} defaultValue={0} /></div>
                      <div className="field"><label htmlFor="commercial">Comercial (±)</label><input id="commercial" name="commercial" type="number" min={-20} max={20} defaultValue={0} /></div>
                      <div className="field full"><label htmlFor="reason">Motivo (obligatorio)</label><input id="reason" name="reason" type="text" required placeholder="Ej.: asistió al webinar del 12-11" /></div>
                    </div>
                    <SubmitButton className="btn btn-secondary">Ajustar</SubmitButton>
                  </form>
                </section>
              )}

              <section className="card">
                <details>
                  <summary><strong>Editar datos del contacto</strong></summary>
                  <form action={up} className="stack mt">
                    <div className="form-grid">
                      <div className="field"><label htmlFor="firstName">Nombre</label><input id="firstName" name="firstName" type="text" defaultValue={c.firstName} required /></div>
                      <div className="field"><label htmlFor="lastName">Apellido</label><input id="lastName" name="lastName" type="text" defaultValue={c.lastName} required /></div>
                      <div className="field"><label htmlFor="company">Empresa</label><input id="company" name="company" type="text" defaultValue={c.company ?? ""} /></div>
                      <div className="field"><label htmlFor="jobTitle">Cargo</label><input id="jobTitle" name="jobTitle" type="text" defaultValue={c.jobTitle ?? ""} /></div>
                      <div className="field"><label htmlFor="phone">Teléfono</label><input id="phone" name="phone" type="text" defaultValue={c.phone ?? ""} /></div>
                      <div className="field"><label htmlFor="companyType">Tipo de empresa</label><select id="companyType" name="companyType" defaultValue={c.companyType ?? ""}><option value="">—</option>{COMPANY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></div>
                      <div className="field"><label htmlFor="market">Mercado</label><select id="market" name="market" defaultValue={c.market ?? ""}><option value="">—</option>{MARKETS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></div>
                      <div className="field"><label htmlFor="traceabilityStatus">Trazabilidad</label><select id="traceabilityStatus" name="traceabilityStatus" defaultValue={c.traceabilityStatus ?? ""}><option value="">—</option>{TRACEABILITY_STATUS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></div>
                      <div className="field"><label htmlFor="segment">Segmento de contenido</label><select id="segment" name="segment" defaultValue={c.segment ?? ""}><option value="">—</option>{SEGMENTS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></div>
                      <div className="field"><label htmlFor="accountId">Cuenta</label><select id="accountId" name="accountId" defaultValue={c.accountId ?? ""}><option value="">—</option>{accountList.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
                      <div className="field"><label htmlFor="buyingRole">Rol en la compra</label><select id="buyingRole" name="buyingRole" defaultValue={c.buyingRole ?? ""}><option value="">—</option>{Object.entries(BUYING_ROLE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                      <div className="field"><label htmlFor="contactEngagement">Engagement ABM (manual)</label><select id="contactEngagement" name="contactEngagement" defaultValue={c.contactEngagement ?? ""}><option value="">Automático</option><option>Alto</option><option>Medio</option><option>Bajo</option><option>Ninguno</option></select></div>
                      <input type="hidden" name="ownerId" value={c.ownerId ?? ""} />
                      <label className="checkbox full"><input type="checkbox" name="isTest" defaultChecked={c.isTest} /> Contacto de prueba (excluido de dashboards)</label>
                    </div>
                    <SubmitButton>Guardar cambios</SubmitButton>
                  </form>
                </details>
              </section>
            </>
          )}

          {user.role === "SUPERADMIN" && (
            <section className="card" style={{ borderColor: "#e6bcb9" }}>
              <details>
                <summary><strong>Eliminar contacto (derecho de eliminación LOPDP)</strong></summary>
                <form action={deleteContactAction.bind(null, id)} className="stack mt">
                  <p className="small">Borra la persona, sus eventos, correos y diagnósticos. No se puede deshacer. Si solo pide no recibir correos, use «Darse de baja».</p>
                  <div className="field"><label htmlFor="reason2">Motivo / referencia de la solicitud</label><input id="reason2" name="reason" type="text" /></div>
                  <div className="field"><label htmlFor="confirm">Escriba ELIMINAR</label><input id="confirm" name="confirm" type="text" autoComplete="off" /></div>
                  <SubmitButton className="btn btn-danger">Eliminar definitivamente</SubmitButton>
                </form>
              </details>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

function describe(data: unknown): string {
  if (!data || typeof data !== "object") return "";
  const d = data as Record<string, unknown>;
  const parts = [d.form && `formulario ${d.form}`, d.resourceId && `recurso ${d.resourceId}`, d.template && `correo ${d.template}`, d.workflow && `${d.workflow}`, d.reason && `${d.reason}`, d.via && `vía ${d.via}`, d.page && `${d.page}`, d.choice && `${d.choice}`, typeof d.sessions === "number" && `${d.sessions} sesiones y ${d.pageviews} páginas antes del formulario (${d.daysToConvert} días) · llegó por ${d.channel}`, Array.isArray(d.pages) && `páginas: ${(d.pages as string[]).join(", ")}`, typeof d.seconds === "number" && d.title && `«${d.title}» ${d.seconds} s`].filter(Boolean);
  return parts.length ? ` · ${parts.join(" · ")}` : "";
}
