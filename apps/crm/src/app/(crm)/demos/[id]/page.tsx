import { bookingUrl } from "@/lib/booking-link";
import type { Metadata } from "next";
import { WebActivity } from "@/components/WebActivity";
import { contactWebSummary } from "@/lib/engine/web";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { activities, contacts, handoffs, users } from "@/db/schema";
import { SubmitButton } from "@/components/SubmitButton";
import { Badge, Flash, PageHead, Score } from "@/components/ui";
import { can, requireUser } from "@/lib/auth/session";
import { HANDOFF_STATUS_LABEL, HANDOFF_TRIGGER_LABEL } from "@/lib/options";
import { fmtDate, relative } from "@/lib/time/business";
import { attemptAction, discoveryAction, reassignAction, scheduleAction, statusAction } from "../actions";

export const metadata: Metadata = { title: "Demo y handoff" };

export default async function HandoffPage({ params, searchParams }: PageProps<"/demos/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const [row] = await db.select({ h: handoffs, c: contacts }).from(handoffs).innerJoin(contacts, eq(contacts.id, handoffs.contactId)).where(eq(handoffs.id, id));
  if (!row) notFound();
  const web = await contactWebSummary(row.c.id, row.c.firstConversionAt);
  const { h, c } = row;
  const [acts, team] = await Promise.all([
    db.select({ a: activities, who: users.name }).from(activities).leftJoin(users, eq(users.id, activities.userId)).where(eq(activities.contactId, c.id)).orderBy(desc(activities.at)).limit(30),
    db.select({ id: users.id, name: users.name, role: users.role }).from(users).where(eq(users.active, true)).orderBy(asc(users.name)),
  ]);
  const now = new Date();
  const seller = can(user, ["COMERCIAL"]);
  const summary = (h.summary ?? {}) as Record<string, Record<string, unknown>>;
  const disc = (h.discovery ?? {}) as Record<string, string>;
  const open = ["SOLICITADA", "CONTACTADA", "AGENDADA", "REALIZADA", "NO_ASISTIO"].includes(h.status);

  return (
    <>
      <PageHead
        crumbs={[{ href: "/demos", label: "Demos y handoff" }]}
        title={`${c.company ?? c.email}`}
        sub={<>{c.firstName} {c.lastName} · {c.jobTitle} · {HANDOFF_TRIGGER_LABEL[h.trigger] ?? h.trigger} · solicitado {fmtDate(h.requestedAt, true)}</>}
        actions={<><Link className="btn btn-secondary" href={`/contactos/${c.id}`}>Ficha del contacto</Link>{seller && <Link className="btn btn-secondary" href={`/contactos/${c.id}/correo?plantilla=d5`}>Escribir D5</Link>}</>}
      />
      <Flash sp={sp} />
      <div className="grid grid-4" style={{ marginBottom: 16 }}>
        <div className="card stat"><span className="stat-label">Estado</span><span><Badge tone={h.status === "SOLICITADA" ? "warn" : "ok"}>{HANDOFF_STATUS_LABEL[h.status]}</Badge></span><span className="stat-sub">{h.isDemo ? "Demo solicitada" : "Seguimiento comercial (sin demo pedida)"}</span></div>
        <div className="card stat"><span className="stat-label">SLA primer contacto (4 h hábiles)</span>
          <span>{h.firstContactAt ? <Badge tone={h.slaMet ? "ok" : "bad"}>{h.slaMet ? "Cumplido" : "Incumplido"}</Badge> : h.slaDueAt < now ? <Badge tone="bad">Vencido</Badge> : <Badge tone="warn">Pendiente</Badge>}</span>
          <span className="stat-sub">Vence {fmtDate(h.slaDueAt, true)} ({relative(h.slaDueAt, now)}) · reasignar desde {fmtDate(h.reassignDueAt, true)}</span></div>
        <div className="card stat"><span className="stat-label">Intentos de contacto</span><span className="stat-value">{h.attempts}</span><span className="stat-sub">Regla: 3 intentos en 5 días hábiles (día 0, 2, 5){h.attempts >= 3 && !h.firstContactAt ? " · ya puede cerrar sin respuesta" : ""}</span></div>
        <div className="card stat"><span className="stat-label">Lead Score</span><span><Score value={c.leadScore} /></span><span className="stat-sub">Fit {c.scoreFit} · Eng {c.scoreEngagement} · Com {c.scoreCommercial}</span></div>
      </div>
      <div className="grid grid-side">
        <div className="stack" style={{ gap: 16 }}>
          <section className="card">
            <h2>Ficha de handoff Marketing → Ventas</h2>
            <dl className="kv mt">
              <dt>Contacto</dt><dd>{String(summary.contacto?.nombre ?? "")} · {String(summary.contacto?.cargo ?? "")} · <a href={`mailto:${c.email}`}>{c.email}</a>{c.phone ? ` · ${c.phone}` : ""} · opt-in {summary.contacto?.opt_in ? "sí" : "no"}</dd>
              <dt>Cuenta</dt><dd>{String(summary.cuenta?.empresa ?? "")} · {String(summary.cuenta?.tipo ?? "")} · {String(summary.cuenta?.mercado ?? "")} · Account Score {String(summary.cuenta?.account_score ?? "—")} · {String(summary.cuenta?.tier ?? "")}</dd>
              <dt>Situación</dt><dd>Trazabilidad: {String(summary.situacion?.trazabilidad ?? "")}<br />{String(summary.situacion?.diagnostico ?? "")}</dd>
              <dt>Brechas principales</dt><dd>{Array.isArray(summary.situacion?.brechas) && (summary.situacion.brechas as string[]).length ? (summary.situacion.brechas as string[]).join(" · ") : "—"}</dd>
              <dt>Intención</dt><dd>{String(summary.intencion?.disparador ?? "")} · Lead Score {String(summary.intencion?.lead_score ?? "")} {summary.intencion?.mql ? "· MQL" : ""}</dd>
              <dt>Atribución</dt><dd>Primer toque {String(summary.atribucion?.primer ?? "")} · último {String(summary.atribucion?.ultimo ?? "")} · CTA {String(summary.atribucion?.cta ?? "—")}</dd>
              <dt>WhatsApp</dt><dd>{c.whatsappHandoff ? "Escribió por WhatsApp desde la confirmación: puede usarse ese canal" : "No inició WhatsApp: no escribir por ese canal sin su consentimiento"}</dd>
            </dl>
          </section>

          <WebActivity data={web} compact />

          <section className="card">
            <h2>Descubrimiento (primera llamada)</h2>
            <form action={discoveryAction.bind(null, id)} className="form-grid mt">
              {[
                ["volumen", "Volumen anual aproximado"],
                ["productores", "Productores o proveedores"],
                ["compradores", "Compradores principales"],
                ["plazo", "Plazo o evento que motiva la búsqueda"],
                ["decide", "Quién decide"],
                ["usa", "Quién usa"],
                ["paga", "Quién paga"],
                ["proximo_paso", "Próximo paso acordado y fecha"],
              ].map(([k, label]) => (
                <div className="field" key={k}><label htmlFor={k}>{label}</label><input id={k} name={k} type="text" defaultValue={disc[k] ?? ""} disabled={!seller} /></div>
              ))}
              {seller && <div className="full"><SubmitButton className="btn btn-secondary">Guardar descubrimiento</SubmitButton></div>}
            </form>
          </section>

          <section className="card">
            <h2>Actividades</h2>
            <ul className="timeline mt">
              {acts.map(({ a, who }) => (
                <li key={a.id}><time>{fmtDate(a.at, true)}</time><span><strong>{a.type}</strong>{a.outcome ? ` · ${a.outcome.replace("_", " ")}` : ""}{a.body ? <div className="small">{a.body}</div> : null}</span><span className="small muted">{who}</span></li>
              ))}
              {!acts.length && <li><span className="small muted">Aún sin actividades.</span></li>}
            </ul>
          </section>
        </div>

        {seller && open && (
          <div className="stack" style={{ gap: 16 }}>
            <section className="card">
              <h2>1. Registrar intento o contacto</h2>
              <form action={attemptAction.bind(null, id)} className="stack mt">
                <div className="form-grid">
                  <div className="field"><label htmlFor="type">Canal</label><select id="type" name="type"><option value="llamada">Llamada</option><option value="correo">Correo</option><option value="whatsapp" disabled={!c.whatsappHandoff}>WhatsApp{c.whatsappHandoff ? "" : " (sin consentimiento)"}</option></select></div>
                  <div className="field"><label htmlFor="outcome">Resultado</label><select id="outcome" name="outcome"><option value="sin_respuesta">Sin respuesta</option><option value="contesto">Contestó</option><option value="agendo">Acordó demo</option><option value="no_interesado">No interesado</option></select></div>
                  <div className="field full"><label htmlFor="body">Nota</label><input id="body" name="body" type="text" /></div>
                </div>
                <SubmitButton>Registrar</SubmitButton>
              </form>
            </section>
            <section className="card">
              <h2>2. Agendar la demo</h2>
              <form action={scheduleAction.bind(null, id)} className="stack mt">
                <div className="field"><label htmlFor="when">Fecha y hora (Ecuador)</label><input id="when" name="when" type="datetime-local" required /></div>
                <div className="field"><label htmlFor="meetingUrl">Enlace de la reunión</label><input id="meetingUrl" name="meetingUrl" type="url" placeholder="https://meet.google.com/…" defaultValue={h.meetingUrl ?? ""} required /></div>
                <label className="checkbox"><input type="checkbox" name="sendD2" defaultChecked /> Enviar D2 con invitación de calendario (.ics). El recordatorio D3 sale solo 24 h antes.</label>
                <SubmitButton>{h.status === "AGENDADA" ? "Reagendar" : "Agendar"}</SubmitButton>
              </form>
              <p className="small mt">Enlace para que el lead elija su horario: <a href={bookingUrl(h.contactId)} target="_blank" rel="noreferrer">abrir agenda del lead</a>. Cópielo en WhatsApp o en un correo personal; los correos automáticos ya lo incluyen cuando hay agendas publicadas.</p>
              {h.scheduledFor && <p className="small muted mt">Agendada: {fmtDate(h.scheduledFor, true)} · D3 {h.reminderSentAt ? `enviado ${fmtDate(h.reminderSentAt, true)}` : "pendiente"}</p>}
            </section>
            <section className="card">
              <h2>3. Resultado</h2>
              <form action={statusAction.bind(null, id)} className="stack mt">
                <div className="field"><label htmlFor="status">Marcar como</label>
                  <select id="status" name="status"><option value="REALIZADA">Demo realizada (luego D5 en ≤ 24 h)</option><option value="NO_ASISTIO">No asistió (D4 el mismo día)</option><option value="CERRADA_SIN_RESPUESTA">Cerrar sin respuesta tras 3 intentos (vuelve a nurturing)</option><option value="DESCARTADA">Descartar (fuera de ICP, sin interés)</option></select></div>
                <label className="checkbox"><input type="checkbox" name="sendEmail" defaultChecked /> Enviar el correo que corresponde (D4 o cierre)</label>
                <div className="field"><label htmlFor="notes">Nota</label><input id="notes" name="notes" type="text" /></div>
                <SubmitButton className="btn btn-secondary">Guardar resultado</SubmitButton>
              </form>
              <p className="small muted mt">Una oportunidad se crea desde la ficha del contacto solo con necesidad, encaje y un siguiente paso con fecha.</p>
            </section>
            <section className="card">
              <h2>Responsable</h2>
              <form action={reassignAction.bind(null, id)} className="row mt">
                <select name="ownerId" defaultValue={h.ownerId ?? ""} aria-label="Responsable" style={{ flex: 1 }}><option value="">Sin asignar</option>{team.filter((u) => u.role === "COMERCIAL" || u.role === "SUPERADMIN").map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
                <SubmitButton className="btn btn-secondary">Reasignar</SubmitButton>
              </form>
            </section>
          </div>
        )}
      </div>
    </>
  );
}
