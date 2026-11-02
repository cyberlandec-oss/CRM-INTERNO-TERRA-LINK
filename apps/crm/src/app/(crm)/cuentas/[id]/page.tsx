import type { Metadata } from "next";
import { accountWebSummary } from "@/lib/engine/web";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { accounts, activities, contacts, opportunities, users } from "@/db/schema";
import { SubmitButton } from "@/components/SubmitButton";
import { Badge, Flash, PageHead, Score } from "@/components/ui";
import { can, requireUser } from "@/lib/auth/session";
import { ABM_STATUS_LABEL, ACCOUNT_SEGMENTS, BUYING_ROLE_LABEL, KEY_ROLES, LIFECYCLE_LABEL, STAGE_LABEL, TIER_LABEL } from "@/lib/options";
import { ACCOUNT_CRITERIA, CRITERIA_LEVELS, accountBand } from "@/lib/scoring/config";
import { fmtDate } from "@/lib/time/business";
import { accountActivityAction, updateAccountAction } from "../actions";

export const metadata: Metadata = { title: "Cuenta" };

export default async function AccountPage({ params, searchParams }: PageProps<"/cuentas/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const [a] = await db.select().from(accounts).where(eq(accounts.id, id));
  if (!a) notFound();
  const web = await accountWebSummary(a.id, 30);
  const [people, acts, opps, team] = await Promise.all([
    db.select().from(contacts).where(eq(contacts.accountId, id)).orderBy(desc(contacts.leadScore)),
    db.select({ x: activities, who: users.name, contact: contacts.firstName }).from(activities).leftJoin(users, eq(users.id, activities.userId)).leftJoin(contacts, eq(contacts.id, activities.contactId)).where(eq(activities.accountId, id)).orderBy(desc(activities.at)).limit(40),
    db.select().from(opportunities).where(eq(opportunities.accountId, id)),
    db.select({ id: users.id, name: users.name, role: users.role }).from(users).where(eq(users.active, true)).orderBy(asc(users.name)),
  ]);
  const editor = can(user, ["MARKETING", "COMERCIAL"]);
  const roles = new Set(people.map((p) => p.buyingRole).filter(Boolean));
  const research = (a.research ?? {}) as Record<string, string>;
  const dims = [
    { label: "Relevancia comercial", v: a.scoreRelevance, d: a.diagRelevance },
    { label: "Escala", v: a.scoreScale, d: a.diagScale },
    { label: "Exposición EUDR / internacional", v: a.scoreExposure, d: a.diagExposure },
    { label: "Potencial estratégico", v: a.scoreStrategic, d: a.diagStrategic },
  ];
  return (
    <>
      <PageHead
        crumbs={[{ href: "/cuentas", label: "Cuentas" }]}
        title={a.name}
        sub={<>{a.website ?? a.domain ?? "—"} · {a.country ?? ""} · Account Score <strong>{a.accountScore}</strong>/100 ({accountBand(a.accountScore)}) · {TIER_LABEL[a.tier]}</>}
        actions={editor ? <Link className="btn btn-secondary" href={`/contactos/nuevo?cuenta=${id}`}>Agregar persona</Link> : null}
      />
      <Flash sp={sp} />
      <div className="grid grid-4" style={{ marginBottom: 16 }}>
        {dims.map((d) => (
          <div className="card stat" key={d.label}>
            <span className="stat-label">{d.label}</span>
            <span className="stat-value">{d.v}<span className="small muted">/25</span></span>
            <div className="meter"><span style={{ width: `${(d.v / 25) * 100}%` }} /></div>
            <span className="stat-sub">Diagnóstico declaró {d.d}/25 (se usa el mayor)</span>
          </div>
        ))}
      </div>
      <div className="grid grid-side">
        <div className="stack" style={{ gap: 16 }}>
          <section className="card">
            <div className="card-head"><h2>Buying committee</h2><p>Coverage {Math.round(a.coverage * 100)} % · Account Engagement {a.engagementLevel}</p></div>
            <div className="row" style={{ marginBottom: 10 }}>
              {KEY_ROLES.map((r) => <Badge key={r} tone={roles.has(r) ? "ok" : undefined}>{roles.has(r) ? "✓" : "○"} {BUYING_ROLE_LABEL[r]}</Badge>)}
            </div>
            <div className="table-wrap">
              <table className="t">
                <thead><tr><th>Persona</th><th>Rol</th><th className="num">Score</th><th>Ciclo</th><th>Engagement</th><th>Consentimiento</th></tr></thead>
                <tbody>
                  {people.map((p) => (
                    <tr key={p.id}>
                      <td><Link className="rowlink" href={`/contactos/${p.id}`}>{p.firstName} {p.lastName}</Link><div className="small muted">{p.jobTitle} · {p.source === "abm" ? "ABM" : "inbound"}</div></td>
                      <td className="small">{p.buyingRole ? BUYING_ROLE_LABEL[p.buyingRole] : <span className="muted">Sin rol</span>}</td>
                      <td className="num"><Score value={p.leadScore} /></td>
                      <td className="small">{LIFECYCLE_LABEL[p.lifecycle]}</td>
                      <td className="small">{p.contactEngagement ?? "auto"}</td>
                      <td>{p.suppressed ? <Badge tone="bad">No contactar</Badge> : p.marketingOptIn ? <Badge tone="ok">Opt-in</Badge> : <Badge>1:1</Badge>}</td>
                    </tr>
                  ))}
                  {!people.length && <tr><td colSpan={6} className="empty">Sin personas. Objetivo Tier 1: ≥ 3 contactos y ≥ 60 % de roles clave (decisor + usuario principal + calidad).</td></tr>}
                </tbody>
              </table>
            </div>
            <p className="small muted mt">Reglas ABM: 3–4 toques en 3 semanas por persona · máximo 2 personas de la misma cuenta por semana · identificación y opción de no recibir más en todo mensaje frío.</p>
          </section>

          <section className="card">
            <div className="card-head"><h2>Actividad web de la cuenta</h2><p>Últimos 30 días · personas que aceptaron cookies analíticas</p></div>
            {web && web.pageviews > 0 ? (
              <div className="grid grid-2 mt">
                <dl className="kv small">
                  <dt>Personas activas</dt><dd>{web.people}</dd>
                  <dt>Sesiones</dt><dd>{web.sessions}</dd>
                  <dt>Páginas vistas</dt><dd>{web.pageviews}</dd>
                  <dt>Última visita</dt><dd>{fmtDate(web.lastAt, true)}</dd>
                </dl>
                <div><p className="small"><strong>Lo que más vieron</strong></p><ul className="small" style={{ margin: "4px 0 0", paddingLeft: 18 }}>{web.topGroups.map(([g, n]) => <li key={g}>{g} <span className="muted">({n})</span></li>)}</ul></div>
              </div>
            ) : <p className="small muted mt">Sin visitas registradas de personas de esta cuenta en los últimos 30 días.</p>}
          </section>

          <section className="card">
            <h2>Investigación</h2>
            <dl className="kv mt">
              {Object.entries({ Volumen: research.volumen, Productores: research.productores, Mercados: research.mercados, Certificaciones: research.certificaciones, "Señal de trazabilidad": research.senal, Fuentes: research.fuentes, "Fuente principal": a.source ?? "", "Fuente de importación": research.abmImportSource, "Teléfono general publicado": research.publicCompanyPhone })
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k} style={{ display: "contents" }}><dt>{k}</dt><dd>{v}</dd></div>
                ))}
            </dl>
            {a.tierReason && <p className="small mt"><strong>Justificación del Tier:</strong> {a.tierReason}</p>}
          </section>

          <section className="card">
            <h2>Actividad de la cuenta</h2>
            <ul className="timeline mt">
              {acts.map(({ x, who, contact }) => (
                <li key={x.id}><time>{fmtDate(x.at, true)}</time><span><strong>{x.type}</strong>{contact ? ` · ${contact}` : ""}{x.outcome ? ` · ${x.outcome.replace("_", " ")}` : ""}{x.body ? <div className="small">{x.body}</div> : null}</span><span className="small muted">{who}</span></li>
              ))}
              {!acts.length && <li><span className="small muted">Sin actividad registrada.</span></li>}
            </ul>
            {opps.length > 0 && <p className="small mt">Oportunidades: {opps.map((o) => <Link key={o.id} href={`/oportunidades?abrir=${o.id}`} style={{ marginRight: 8 }}>{o.name} ({STAGE_LABEL[o.stage]})</Link>)}</p>}
          </section>
        </div>

        {editor && (
          <div className="stack" style={{ gap: 16 }}>
            <section className="card">
              <h2>Registrar toque o actividad</h2>
              <form action={accountActivityAction.bind(null, id)} className="stack mt">
                <div className="field"><label htmlFor="contactId">Persona</label><select id="contactId" name="contactId"><option value="">La cuenta en general</option>{people.map((p) => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}</select></div>
                <div className="form-grid">
                  <div className="field"><label htmlFor="type">Tipo</label><select id="type" name="type"><option value="linkedin">LinkedIn</option><option value="correo">Correo 1:1</option><option value="llamada">Llamada</option><option value="reunion">Reunión</option><option value="nota">Nota / investigación</option></select></div>
                  <div className="field"><label htmlFor="outcome">Resultado</label><select id="outcome" name="outcome"><option value="">—</option><option value="contesto">Respondió</option><option value="sin_respuesta">Sin respuesta</option><option value="intencion">Interés / intención</option><option value="no_interesado">No interesado</option></select></div>
                </div>
                <div className="field"><label htmlFor="body">Detalle</label><textarea id="body" name="body" style={{ minHeight: 70 }} /></div>
                <SubmitButton>Registrar</SubmitButton>
              </form>
            </section>
            <section className="card">
              <h2>Account Score, Tier y estrategia</h2>
              <form action={updateAccountAction.bind(null, id)} className="stack mt">
                <div className="form-grid">
                  <div className="field"><label htmlFor="name">Nombre</label><input id="name" name="name" type="text" defaultValue={a.name} /></div>
                  <div className="field"><label htmlFor="segment">Tipo de empresa</label><select id="segment" name="segment" defaultValue={a.segment ?? ""}>{ACCOUNT_SEGMENTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
                  <div className="field"><label htmlFor="industry">Rubro</label><select id="industry" name="industry" defaultValue={a.industry ?? ""}><option value="">Sin clasificar</option><option value="cacao">Cacao</option><option value="cafe">Café</option><option value="palma">Aceite de palma</option></select></div>
                  <div className="field"><label htmlFor="website">Sitio web</label><input id="website" name="website" type="text" defaultValue={a.website ?? ""} /></div>
                  <div className="field"><label htmlFor="country">País</label><input id="country" name="country" type="text" defaultValue={a.country ?? ""} /></div>
                </div>
                {["D1", "D2", "D3", "D4"].map((dim) => (
                  <fieldset key={dim} style={{ border: "1px solid var(--linea-2)", borderRadius: 8, padding: "8px 10px" }}>
                    <legend className="label">{ACCOUNT_CRITERIA.find((c) => c.dim === dim)?.dimLabel}</legend>
                    {ACCOUNT_CRITERIA.filter((c) => c.dim === dim).map((c) => (
                      <div className="field" key={c.code} style={{ marginBottom: 6 }}>
                        <label htmlFor={`c_${c.code}`} title={c.help}>{c.code} {c.label} <span className="muted">({Object.entries(c.points).map(([k, v]) => `${k} ${v}`).join(" · ")})</span></label>
                        <select id={`c_${c.code}`} name={`c_${c.code}`} defaultValue={a.criteria?.[c.code] ?? "Sin dato"}>{CRITERIA_LEVELS.map((l) => <option key={l}>{l}</option>)}</select>
                        <span className="hint">{c.help}</span>
                      </div>
                    ))}
                  </fieldset>
                ))}
                <div className="form-grid">
                  <div className="field"><label htmlFor="tier">ABM Tier (decisión manual)</label><select id="tier" name="tier" defaultValue={a.tier}>{Object.entries(TIER_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                  <div className="field"><label htmlFor="abmStatus">Estado ABM</label><select id="abmStatus" name="abmStatus" defaultValue={a.abmStatus}>{Object.entries(ABM_STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                  <div className="field full"><label htmlFor="tierReason">Justificación del Tier</label><input id="tierReason" name="tierReason" type="text" defaultValue={a.tierReason ?? ""} /></div>
                  <div className="field"><label htmlFor="ownerId">Responsable ABM</label><select id="ownerId" name="ownerId" defaultValue={a.ownerId ?? ""}><option value="">Sin asignar</option>{team.filter((u) => u.role !== "LECTURA").map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
                  <label className="checkbox"><input type="checkbox" name="isEnterprise" defaultChecked={a.isEnterprise} /> Cuenta Enterprise (segmento de contenido Enterprise)</label>
                  <label className="checkbox full"><input type="checkbox" name="abmActive" defaultChecked={a.abmActive} /> Estrategia ABM activa (en Tier 1 pausa el nurturing automático de sus contactos)</label>
                  <div className="field full"><label htmlFor="notes">Notas, riesgos y plan de 30 días</label><textarea id="notes" name="notes" defaultValue={a.notes ?? ""} /></div>
                </div>
                <SubmitButton>Guardar y recalcular</SubmitButton>
              </form>
            </section>
          </div>
        )}
      </div>
    </>
  );
}
