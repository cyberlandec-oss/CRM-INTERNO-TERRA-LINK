import type { Metadata } from "next";
import Link from "next/link";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { accounts, contacts, opportunities, users } from "@/db/schema";
import { SubmitButton } from "@/components/SubmitButton";
import { Badge, Flash, PageHead, Stat } from "@/components/ui";
import { STAGE_PROBABILITY, forecast, probabilityOf } from "@/lib/forecast";

const usd = (n: number) => `US$ ${Math.round(n).toLocaleString("es-EC")}`;
import { can, requireUser } from "@/lib/auth/session";
import { LOSS_REASONS, MISSING_FEATURES, PLANS, STAGE_LABEL, labelOf } from "@/lib/options";
import { fmtDate } from "@/lib/time/business";
import { updateOpportunityAction } from "./actions";

export const metadata: Metadata = { title: "Oportunidades" };
const STAGES = Object.keys(STAGE_LABEL) as (keyof typeof STAGE_LABEL)[];

export default async function OpportunitiesPage({ searchParams }: PageProps<"/oportunidades">) {
  const user = await requireUser();
  const sp = await searchParams;
  const rows = await db
    .select({ o: opportunities, account: accounts.name, contact: contacts.email, contactName: contacts.firstName, owner: users.name })
    .from(opportunities)
    .leftJoin(accounts, eq(accounts.id, opportunities.accountId))
    .leftJoin(contacts, eq(contacts.id, opportunities.contactId))
    .leftJoin(users, eq(users.id, opportunities.ownerId))
    .orderBy(asc(opportunities.nextStepAt), desc(opportunities.createdAt));
  const team = await db.select({ id: users.id, name: users.name }).from(users).where(eq(users.active, true));
  const openId = typeof sp.abrir === "string" ? sp.abrir : null;
  const editing = rows.find((r) => r.o.id === openId);
  const now = new Date();
  const seller = can(user, ["COMERCIAL"]);
  const fc = forecast(rows.map((r) => r.o), now, 3);
  return (
    <>
      <PageHead title="Oportunidades" sub="Necesidad + encaje + siguiente paso con fecha. Se crean desde la ficha del contacto. El motivo de pérdida y las funciones faltantes alimentan a Producto." />
      <Flash sp={sp} />
      {editing && seller && (
        <section className="card" style={{ marginBottom: 16 }}>
          <div className="card-head"><h2>Editar · {editing.o.name}</h2><Link href="/oportunidades" className="small">Cerrar</Link></div>
          <form action={updateOpportunityAction.bind(null, editing.o.id)} className="stack">
            <div className="form-grid">
              <div className="field"><label htmlFor="name">Nombre</label><input id="name" name="name" type="text" defaultValue={editing.o.name} /></div>
              <div className="field"><label htmlFor="stage">Etapa</label><select id="stage" name="stage" defaultValue={editing.o.stage}>{STAGES.map((k) => <option key={k} value={k}>{STAGE_LABEL[k]}</option>)}</select></div>
              <div className="field"><label htmlFor="plan">Plan</label><select id="plan" name="plan" defaultValue={editing.o.plan ?? ""}><option value="">—</option>{PLANS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}</select></div>
              <div className="field"><label htmlFor="amountUsd">Valor anual (USD)</label><input id="amountUsd" name="amountUsd" type="number" min={0} defaultValue={editing.o.amountUsd ?? ""} /></div>
              <div className="field"><label htmlFor="expectedCloseAt">Fecha probable de cierre</label><input id="expectedCloseAt" name="expectedCloseAt" type="date" defaultValue={editing.o.expectedCloseAt ? new Date(editing.o.expectedCloseAt.getTime() - 5 * 3_600_000).toISOString().slice(0, 10) : ""} /></div>
              <div className="field"><label htmlFor="probability">Probabilidad (%)</label><input id="probability" name="probability" type="number" min={0} max={100} placeholder={`${STAGE_PROBABILITY[editing.o.stage]} (por etapa)`} defaultValue={editing.o.probability ?? ""} /><span className="hint">Vacío = la de la etapa.</span></div>
              <div className="field"><label htmlFor="nextStep">Siguiente paso</label><input id="nextStep" name="nextStep" type="text" defaultValue={editing.o.nextStep} /></div>
              <div className="field"><label htmlFor="nextStepAt">Fecha del siguiente paso</label><input id="nextStepAt" name="nextStepAt" type="date" defaultValue={new Date(editing.o.nextStepAt.getTime() - 5 * 3_600_000).toISOString().slice(0, 10)} /></div>
              <div className="field"><label htmlFor="lossReason">Motivo de pérdida (si se pierde)</label><select id="lossReason" name="lossReason" defaultValue={editing.o.lossReason ?? ""}><option value="">—</option>{LOSS_REASONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}</select></div>
              <div className="field"><label htmlFor="ownerId">Responsable</label><select id="ownerId" name="ownerId" defaultValue={editing.o.ownerId ?? ""}>{team.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
              <fieldset className="full" style={{ border: "1px solid var(--linea-2)", borderRadius: 8 }}>
                <legend className="label">Funciones que pidió y hoy no existen</legend>
                <div className="row">{MISSING_FEATURES.map((f) => <label key={f.value} className="checkbox"><input type="checkbox" name="missingFeatures" value={f.value} defaultChecked={editing.o.missingFeatures?.includes(f.value)} /> {f.label}</label>)}</div>
              </fieldset>
            </div>
            <SubmitButton>Guardar</SubmitButton>
          </form>
        </section>
      )}
      <div className="grid grid-4 mb">
        <Stat label="Valor en curso" value={usd(fc.pipeline)} />
        <Stat label="Proyección ponderada" value={usd(fc.weighted)} sub={<Link href="/?tab=proyeccion">Ver por mes</Link>} />
        <Stat label="Sin fecha probable de cierre" value={fc.noDate} />
        <Stat label="Cierre probable vencido" value={fc.overdue} />
      </div>
      <div className="table-wrap">
        <table className="t">
          <thead><tr><th>Oportunidad</th><th>Etapa</th><th>Plan</th><th className="num">Valor anual</th><th>Cierre probable</th><th>Siguiente paso</th><th>Origen</th><th>Responsable</th></tr></thead>
          <tbody>
            {rows.map(({ o, account, contact, contactName, owner }) => (
              <tr key={o.id}>
                <td>{seller ? <Link className="rowlink" href={`/oportunidades?abrir=${o.id}`}>{o.name}</Link> : <strong>{o.name}</strong>}<div className="small muted">{account ?? "—"}{contact ? ` · ${contactName} (${contact})` : ""}</div></td>
                <td><Badge tone={o.stage === "GANADA" ? "ok" : o.stage === "PERDIDA" ? "bad" : "info"}>{STAGE_LABEL[o.stage]}</Badge>{o.lossReason && <div className="small muted">{labelOf(LOSS_REASONS, o.lossReason)}</div>}</td>
                <td className="small">{labelOf(PLANS, o.plan)}</td>
                <td className="num">{o.amountUsd ? `US$ ${o.amountUsd.toLocaleString("es-EC")}` : "—"}</td>
                <td className="small">{o.expectedCloseAt ? fmtDate(o.expectedCloseAt) : "—"}{!["GANADA", "PERDIDA"].includes(o.stage) && <div className="muted">{probabilityOf(o)} %{o.amountUsd ? ` · ${usd(o.amountUsd * probabilityOf(o) / 100)}` : ""}</div>}</td>
                <td className="small">{o.nextStep}<div>{fmtDate(o.nextStepAt)} {o.nextStepAt < now && !["GANADA", "PERDIDA"].includes(o.stage) && <Badge tone="bad">Vencido</Badge>}</div></td>
                <td className="small">{o.source === "abm" ? "ABM" : "Inbound"}</td>
                <td className="small">{owner ?? "—"}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={8} className="empty">Aún no hay oportunidades.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
