import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, count, desc, eq, gte, ilike, lte, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { accounts, contacts, users } from "@/db/schema";
import { Badge, Flash, PageHead, Score } from "@/components/ui";
import { can, requireUser } from "@/lib/auth/session";
import { COMPANY_TYPES, ENGAGEMENT_STATUS_LABEL, LIFECYCLE_LABEL, SEGMENTS, WORKFLOW_LABEL, labelOf } from "@/lib/options";
import { fmtDate } from "@/lib/time/business";

export const metadata: Metadata = { title: "Contactos" };
const PAGE = 50;

export default async function ContactsPage({ searchParams }: PageProps<"/contactos">) {
  const user = await requireUser();
  const sp = await searchParams;
  const get = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const qText = get("q");
  const conds: SQL[] = [];
  if (qText) {
    const like = `%${qText.replace(/[%_]/g, "\\$&")}%`;
    conds.push(or(ilike(contacts.email, like), ilike(contacts.firstName, like), ilike(contacts.lastName, like), ilike(contacts.company, like))!);
  }
  if (get("ciclo")) conds.push(eq(contacts.lifecycle, get("ciclo") as "LEAD"));
  if (get("segmento")) conds.push(eq(contacts.segment, get("segmento")));
  if (get("rubro")) conds.push(eq(accounts.industry, get("rubro")));
  if (get("workflow")) conds.push(eq(contacts.activeWorkflow, get("workflow")));
  if (get("estado")) conds.push(eq(contacts.engagementStatus, get("estado") as "ACTIVE"));
  if (get("min")) conds.push(gte(contacts.leadScore, Number(get("min")) || 0));
  if (get("max")) conds.push(lte(contacts.leadScore, Number(get("max")) || 100));
  if (get("consentimiento") === "optin") conds.push(eq(contacts.marketingOptIn, true));
  if (get("consentimiento") === "suprimido") conds.push(eq(contacts.suppressed, true));
  if (get("mios") === "1") conds.push(eq(contacts.ownerId, user.id));
  if (get("prueba") !== "1") conds.push(eq(contacts.isTest, false));
  if (get("origen")) conds.push(eq(contacts.source, get("origen")));
  const where = conds.length ? and(...conds) : undefined;
  const order = get("orden") === "recientes" ? [desc(contacts.createdAt)] : get("orden") === "actividad" ? [desc(contacts.lastMeaningfulEngagementAt)] : [desc(contacts.leadScore), desc(contacts.createdAt)];
  const page = Math.max(1, Number(get("p")) || 1);

  const [rows, [total]] = await Promise.all([
    db
      .select({ c: contacts, accountName: accounts.name, owner: users.name })
      .from(contacts)
      .leftJoin(accounts, eq(accounts.id, contacts.accountId))
      .leftJoin(users, eq(users.id, contacts.ownerId))
      .where(where)
      .orderBy(...order, asc(contacts.id))
      .limit(PAGE)
      .offset((page - 1) * PAGE),
    db.select({ n: count() }).from(contacts).where(where),
  ]);
  const pages = Math.max(1, Math.ceil((total?.n ?? 0) / PAGE));
  const link = (p: number) => {
    const u = new URLSearchParams(Object.entries(sp).filter(([, v]) => typeof v === "string") as [string, string][]);
    u.set("p", String(p));
    return `/contactos?${u}`;
  };

  return (
    <>
      <PageHead
        title="Contactos (leads)"
        sub="Cada persona registrada por los formularios del sitio o cargada a mano. Lead Score = Fit (≤ 40) + Engagement (≤ 40) + Señales comerciales (≤ 20)."
        actions={can(user, ["MARKETING", "COMERCIAL"]) ? <><Link className="btn btn-secondary" href="/contactos/importar">Importar CSV</Link><Link className="btn btn-primary" href="/contactos/nuevo">Nuevo contacto</Link></> : null}
      />
      <Flash sp={sp} />
      <form className="filters card" method="get">
        <div className="field grow"><label htmlFor="q">Buscar</label><input id="q" name="q" type="search" defaultValue={qText} placeholder="Nombre, correo o empresa" /></div>
        <div className="field"><label htmlFor="ciclo">Ciclo de vida</label><select id="ciclo" name="ciclo" defaultValue={get("ciclo")}><option value="">Todos</option>{Object.entries(LIFECYCLE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <div className="field"><label htmlFor="segmento">Segmento</label><select id="segmento" name="segmento" defaultValue={get("segmento")}><option value="">Todos</option>{SEGMENTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
        <div className="field"><label htmlFor="rubro">Rubro</label><select id="rubro" name="rubro" defaultValue={get("rubro")}><option value="">Todos</option><option value="cacao">Cacao</option><option value="cafe">Café</option><option value="palma">Aceite de palma</option></select></div>
        <div className="field"><label htmlFor="workflow">Workflow</label><select id="workflow" name="workflow" defaultValue={get("workflow")}><option value="">Todos</option>{Object.entries(WORKFLOW_LABEL).filter(([k]) => k !== "WF-01").map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <div className="field"><label htmlFor="estado">Engagement</label><select id="estado" name="estado" defaultValue={get("estado")}><option value="">Todos</option>{Object.entries(ENGAGEMENT_STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <div className="field" style={{ minWidth: 90 }}><label htmlFor="min">Score mín.</label><input id="min" name="min" type="number" min={0} max={100} defaultValue={get("min")} /></div>
        <div className="field"><label htmlFor="consentimiento">Consentimiento</label><select id="consentimiento" name="consentimiento" defaultValue={get("consentimiento")}><option value="">Todos</option><option value="optin">Con opt-in</option><option value="suprimido">Suprimidos</option></select></div>
        <div className="field"><label htmlFor="orden">Orden</label><select id="orden" name="orden" defaultValue={get("orden")}><option value="">Mayor score</option><option value="recientes">Más recientes</option><option value="actividad">Última actividad</option></select></div>
        <label className="checkbox"><input type="checkbox" name="mios" value="1" defaultChecked={get("mios") === "1"} /> Solo míos</label>
        <label className="checkbox"><input type="checkbox" name="prueba" value="1" defaultChecked={get("prueba") === "1"} /> Incluir prueba</label>
        <button className="btn btn-secondary" type="submit">Filtrar</button>
      </form>
      <p className="small muted">{total?.n ?? 0} contactos</p>
      <div className="table-wrap">
        <table className="t">
          <thead>
            <tr><th>Contacto</th><th>Empresa</th><th className="num">Score</th><th>Fit · Eng · Com</th><th>Ciclo</th><th>Workflow</th><th>Consentimiento</th><th>Última actividad</th><th>Responsable</th></tr>
          </thead>
          <tbody>
            {rows.map(({ c, accountName, owner }) => (
              <tr key={c.id}>
                <td>
                  <Link className="rowlink" href={`/contactos/${c.id}`}>{c.firstName} {c.lastName}</Link>
                  <div className="small muted">{c.email}</div>
                </td>
                <td>{c.company ?? accountName ?? "—"}<div className="small muted">{labelOf(COMPANY_TYPES, c.companyType)}{c.icpValid ? "" : " · fuera de ICP"}</div></td>
                <td className="num"><Score value={c.leadScore} /></td>
                <td className="small mono">{c.scoreFit} · {c.scoreEngagement} · {c.scoreCommercial}</td>
                <td><Badge tone={c.lifecycle === "LEAD" ? undefined : c.lifecycle === "MQL" ? "info" : "ok"}>{LIFECYCLE_LABEL[c.lifecycle]}</Badge>{c.engagementStatus !== "ACTIVE" && <div><Badge tone="warn">{ENGAGEMENT_STATUS_LABEL[c.engagementStatus]}</Badge></div>}</td>
                <td className="small">{c.activeWorkflow ? WORKFLOW_LABEL[c.activeWorkflow] ?? c.activeWorkflow : "—"}</td>
                <td>{c.suppressed ? <Badge tone="bad">Suprimido</Badge> : c.marketingOptIn ? <Badge tone="ok">Opt-in</Badge> : <Badge>Solo transaccional</Badge>}</td>
                <td className="small">{fmtDate(c.lastMeaningfulEngagementAt ?? c.createdAt)}</td>
                <td className="small">{owner ?? <span className="muted">—</span>}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={9} className="empty">No hay contactos con estos filtros. Los leads llegan solos desde los formularios del sitio.</td></tr>}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <nav className="row mt" aria-label="Páginas">
          {page > 1 && <Link className="btn btn-secondary btn-sm" href={link(page - 1)}>Anterior</Link>}
          <span className="small muted">Página {page} de {pages}</span>
          {page < pages && <Link className="btn btn-secondary btn-sm" href={link(page + 1)}>Siguiente</Link>}
        </nav>
      )}
    </>
  );
}
