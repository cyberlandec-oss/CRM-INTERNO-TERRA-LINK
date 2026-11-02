import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, gte, ilike, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { accounts, users } from "@/db/schema";
import { Badge, Flash, PageHead } from "@/components/ui";
import { can, requireUser } from "@/lib/auth/session";
import { ABM_STATUS_LABEL, ACCOUNT_SEGMENTS, TIER_LABEL, labelOf } from "@/lib/options";
import { accountBand } from "@/lib/scoring/config";
import { fmtDate } from "@/lib/time/business";

export const metadata: Metadata = { title: "Cuentas ABM" };

export default async function AccountsPage({ searchParams }: PageProps<"/cuentas">) {
  const user = await requireUser();
  const sp = await searchParams;
  const get = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const conds: SQL[] = [];
  if (get("q")) conds.push(ilike(accounts.name, `%${get("q").replace(/[%_]/g, "\\$&")}%`));
  if (get("tier")) conds.push(eq(accounts.tier, get("tier") as "TIER_1"));
  if (get("rubro")) conds.push(eq(accounts.industry, get("rubro")));
  if (get("min")) conds.push(gte(accounts.accountScore, Number(get("min")) || 0));
  const rows = await db
    .select({ a: accounts, owner: users.name })
    .from(accounts)
    .leftJoin(users, eq(users.id, accounts.ownerId))
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(accounts.accountScore))
    .limit(500);
  return (
    <>
      <PageHead
        title="Cuentas y ABM (WF-05)"
        sub="Account Score 0–100 en 4 dimensiones de 25 (MKT-07). 80+ ABM eligible · 60–79 ABM ligero. El Tier es una decisión manual del equipo."
        actions={can(user, ["MARKETING", "COMERCIAL"]) ? <Link className="btn btn-primary" href="/cuentas/nueva">Nueva cuenta</Link> : null}
      />
      <Flash sp={sp} />
      <form className="filters card" method="get">
        <div className="field grow"><label htmlFor="q">Buscar</label><input id="q" name="q" type="search" defaultValue={get("q")} /></div>
        <div className="field"><label htmlFor="tier">Tier</label><select id="tier" name="tier" defaultValue={get("tier")}><option value="">Todos</option>{Object.entries(TIER_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <div className="field"><label htmlFor="rubro">Rubro</label><select id="rubro" name="rubro" defaultValue={get("rubro")}><option value="">Todos</option><option value="cacao">Cacao</option><option value="cafe">Café</option><option value="palma">Aceite de palma</option></select></div>
        <div className="field"><label htmlFor="min">Score mínimo</label><input id="min" name="min" type="number" min={0} max={100} defaultValue={get("min")} /></div>
        <button className="btn btn-secondary" type="submit">Filtrar</button>
      </form>
      <div className="table-wrap">
        <table className="t">
          <thead><tr><th>Cuenta</th><th>Segmento</th><th className="num">Account Score</th><th>Rango</th><th className="num">Sin dato</th><th>Tier</th><th>Estado ABM</th><th>Engagement</th><th className="num">Coverage</th><th>Última actividad</th><th>Responsable</th></tr></thead>
          <tbody>
            {rows.map(({ a, owner }) => (
              <tr key={a.id}>
                <td><Link className="rowlink" href={`/cuentas/${a.id}`}>{a.name}</Link><div className="small muted">{a.domain ?? a.country ?? ""}</div></td>
                <td className="small">{labelOf(ACCOUNT_SEGMENTS, a.segment)}<div className="small muted">{a.industry === "cafe" ? "Café" : a.industry === "palma" ? "Aceite de palma" : a.industry === "cacao" ? "Cacao" : "Sin rubro"}</div></td>
                <td className="num"><strong>{a.accountScore}</strong><div className="small muted mono">{a.scoreRelevance}·{a.scoreScale}·{a.scoreExposure}·{a.scoreStrategic}</div></td>
                <td><Badge tone={a.accountScore >= 80 ? "ok" : a.accountScore >= 60 ? "info" : undefined}>{accountBand(a.accountScore)}</Badge></td>
                <td className="num">{a.missingCriteria > 0 ? <span style={{ color: "var(--grave)", fontWeight: 700 }}>{a.missingCriteria}</span> : 0}</td>
                <td><Badge tone={a.tier === "TIER_1" ? "dark" : undefined}>{TIER_LABEL[a.tier]}</Badge>{a.abmActive && <div className="small">estrategia activa</div>}</td>
                <td className="small">{ABM_STATUS_LABEL[a.abmStatus]}</td>
                <td><Badge tone={a.engagementLevel === "Alto" ? "ok" : a.engagementLevel === "Medio" ? "info" : undefined}>{a.engagementLevel}</Badge></td>
                <td className="num">{Math.round(a.coverage * 100)} %</td>
                <td className="small">{fmtDate(a.lastActivityAt)}</td>
                <td className="small">{owner ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
