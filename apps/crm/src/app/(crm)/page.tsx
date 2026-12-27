import type { Metadata } from "next";
import Link from "next/link";
import { channelOf } from "@/lib/web/config";
import { BarList, Funnel, MaturityBars, WeeklyBars } from "@/components/charts";
import { Badge, Flash, PageHead, Stat, pct } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { originMetrics, salesForecast } from "@/lib/metrics";
import { CHANNELS, channelLabel, taggedLink, type Channel } from "@/lib/origin";
import { STAGE_PROBABILITY } from "@/lib/forecast";
import { abm, attribution, conversion, diagnosis, filterOptions, inboundFunnel, nurturing, productViews, quality, trialMetrics, webMetrics, weeklyLeads, type Filters } from "@/lib/metrics";
import { ABM_STATUS_LABEL, HANDOFF_STATUS_LABEL, LOSS_REASONS, MISSING_FEATURES, SEGMENTS, STAGE_LABEL, labelOf } from "@/lib/options";
import { getSetting } from "@/lib/settings";
import { fmtDate } from "@/lib/time/business";

export const metadata: Metadata = { title: "Dashboard" };

const TABS = [
  { id: "inbound", label: "Inbound" },
  { id: "nurturing", label: "Nurturing" },
  { id: "diagnostico", label: "Diagnóstico" },
  { id: "demos", label: "Demos de autoservicio" },
  { id: "conversion", label: "Conversión y SLA" },
  { id: "origen", label: "Origen de leads" },
  { id: "proyeccion", label: "Proyección de ventas" },
  { id: "abm", label: "ABM" },
  { id: "calidad", label: "Consentimiento y calidad" },
  { id: "sitio", label: "Sitio y contenido" },
] as const;

const day = (s: string | undefined, fallback: Date) => {
  const d = s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(`${s}T00:00:00-05:00`) : fallback;
  return Number.isNaN(d.getTime()) ? fallback : d;
};

export default async function Dashboard({ searchParams }: PageProps<"/">) {
  await requireUser();
  const sp = await searchParams;
  const general = await getSetting("general");
  const tab = TABS.find((t) => t.id === sp.tab)?.id ?? "inbound";
  const start = new Date(`${general.campaignStart}T00:00:00-05:00`);
  const from = day(typeof sp.desde === "string" ? sp.desde : undefined, start);
  const toRaw = day(typeof sp.hasta === "string" ? sp.hasta : undefined, new Date());
  const to = new Date(toRaw.getTime() + (typeof sp.hasta === "string" ? 86_399_000 : 0));
  const f: Filters = {
    from,
    to,
    segment: typeof sp.segmento === "string" && sp.segmento ? sp.segmento : undefined,
    source: typeof sp.fuente === "string" && sp.fuente ? sp.fuente : undefined,
    campaign: typeof sp.campana === "string" && sp.campana ? sp.campana : undefined,
  };
  const opts = await filterOptions();
  const qs = (t: string) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (typeof v === "string" && k !== "tab" && k !== "ok") p.set(k, v);
    p.set("tab", t);
    return `/?${p.toString()}`;
  };
  const iso = (d: Date) => new Date(d.getTime() - 5 * 3_600_000).toISOString().slice(0, 10);

  return (
    <>
      <PageHead title="Dashboard comercial y de marketing" sub="Definiciones de MKT-08. Inbound cuenta contactos y ABM cuenta cuentas: nunca se suman. Se excluyen contactos de prueba." />
      <Flash sp={sp} />
      <form className="filters card" method="get" aria-label="Filtros del dashboard">
        <input type="hidden" name="tab" value={tab} />
        <div className="field"><label htmlFor="desde">Desde</label><input id="desde" type="date" name="desde" defaultValue={iso(from)} /></div>
        <div className="field"><label htmlFor="hasta">Hasta</label><input id="hasta" type="date" name="hasta" defaultValue={iso(toRaw)} /></div>
        <div className="field"><label htmlFor="segmento">Segmento</label>
          <select id="segmento" name="segmento" defaultValue={f.segment ?? ""}><option value="">Todos</option>{SEGMENTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
        <div className="field"><label htmlFor="fuente">Fuente (primer toque)</label>
          <select id="fuente" name="fuente" defaultValue={f.source ?? ""}><option value="">Todas</option>{opts.sources.map((s) => <option key={s} value={s}>{s}</option>)}</select></div>
        <div className="field"><label htmlFor="campana">Campaña</label>
          <select id="campana" name="campana" defaultValue={f.campaign ?? ""}><option value="">Todas</option>{opts.campaigns.map((s) => <option key={s} value={s}>{s}</option>)}</select></div>
        <button className="btn btn-secondary" type="submit">Aplicar</button>
        <Link className="btn btn-ghost" href={`/?tab=${tab}`}>Limpiar</Link>
      </form>
      <nav className="tabs" aria-label="Dashboards">
        {TABS.map((t) => <Link key={t.id} href={qs(t.id)} aria-current={t.id === tab ? "page" : undefined}>{t.label}</Link>)}
      </nav>
      {tab === "inbound" && <Inbound f={f} goals={general} />}
      {tab === "nurturing" && <Nurturing f={f} />}
      {tab === "diagnostico" && <Diagnosis f={f} />}
      {tab === "demos" && <Demos f={f} business={{ start: general.businessStart, end: general.businessEnd, sla: general.slaBusinessHours }} goalDemos={general.goalDemos} />}
      {tab === "conversion" && <Conversion f={f} business={{ start: general.businessStart, end: general.businessEnd }} />}
      {tab === "origen" && <Origin f={f} siteUrl={general.siteUrl} link={sp} />}
      {tab === "proyeccion" && <Forecast />}
      {tab === "abm" && <Abm />}
      {tab === "calidad" && <Quality f={f} />}
      {tab === "sitio" && <Site f={f} />}
    </>
  );
}

async function Inbound({ f, goals }: { f: Filters; goals: { goalLeads: number; goalMql: number; goalDemos: number; campaignStart: string } }) {
  const [fun, weeks, attr] = await Promise.all([inboundFunnel(f), weeklyLeads(f), attribution(f)]);
  const start = new Date(`${goals.campaignStart}T00:00:00-05:00`);
  const elapsed = Math.max(1, Math.min(90, Math.ceil((Date.now() - start.getTime()) / 86_400_000)));
  const linear = (goals.goalLeads * elapsed) / 90;
  const last4 = weeks.slice(-4);
  const avg = last4.length ? last4.reduce((a, w) => a + w.n, 0) / last4.length : 0;
  const weeksLeft = Math.max(0, (90 - elapsed) / 7);
  const projection = Math.round(fun.leads + avg * weeksLeft);
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="grid grid-4">
        <Stat label="Leads B2B" value={fun.leads} sub={`Meta 90 días: ${goals.goalLeads} · ritmo ${pct(fun.leads, linear)} de lo esperado al día ${elapsed}`} goal={goals.goalLeads} current={fun.leads} />
        <Stat label="Leads calificados (MQL)" value={fun.mql} sub={`Meta ${goals.goalMql} · Lead → MQL ${pct(fun.mql, fun.leads)} (ref. 20 %)`} goal={goals.goalMql} current={fun.mql} />
        <Stat label="Demos solicitadas" value={fun.demoRequested} sub={`Meta ${goals.goalDemos} · MQL → demo ${pct(fun.demoRequested, fun.mql)} (ref. 50 %)`} goal={goals.goalDemos} current={fun.demoRequested} />
        <Stat label="Proyección a 90 días" value={projection} sub={`Promedio últimas 4 semanas: ${avg.toFixed(1)} leads/semana`} />
      </div>
      <section className="card">
        <div className="card-head"><h2>Embudo principal</h2><p>Cada etapa se cuenta por la fecha de su propio evento.</p></div>
        <Funnel
          caption="Embudo inbound del periodo"
          steps={[
            { label: "Leads B2B", value: fun.leads, goal: goals.goalLeads },
            { label: "MQL", value: fun.mql, goal: goals.goalMql },
            { label: "Demo solicitada", value: fun.demoRequested, goal: goals.goalDemos },
            { label: "Demo agendada", value: fun.scheduled },
            { label: "Demo realizada", value: fun.completed },
            { label: "Oportunidad", value: fun.opportunities },
            { label: "Piloto", value: fun.pilots },
            { label: "Cliente", value: fun.customers },
          ]}
        />
        <details className="box mt">
          <summary>Tasas de conversión del periodo</summary>
          <table className="t mt">
            <thead><tr><th>Tasa</th><th className="num">Valor</th><th>Referencia del plan</th></tr></thead>
            <tbody>
              <tr><td>Lead → MQL</td><td className="num">{pct(fun.mql, fun.leads)}</td><td>20 %</td></tr>
              <tr><td>MQL → demo solicitada</td><td className="num">{pct(fun.demoRequested, fun.mql)}</td><td>50 %</td></tr>
              <tr><td>Demo solicitada → agendada</td><td className="num">{pct(fun.scheduled, fun.demoRequested)}</td><td>Seguimiento</td></tr>
              <tr><td>Agendada → realizada (asistencia)</td><td className="num">{pct(fun.completed, fun.scheduled)}</td><td>Seguimiento</td></tr>
              <tr><td>Realizada → oportunidad</td><td className="num">{pct(fun.opportunities, fun.completed)}</td><td>Seguimiento</td></tr>
            </tbody>
          </table>
          <p className="small muted mt">Son tasas del periodo. Las tasas de cohorte se calculan aparte cuando haya 60 días de datos.</p>
        </details>
      </section>
      <section className="card">
        <div className="card-head"><h2>Leads por semana</h2><p>Primera conversión de cada contacto (lunes como inicio de semana).</p></div>
        <WeeklyBars data={weeks.map((w) => ({ label: w.week, value: w.n }))} goalPerWeek={(goals.goalLeads / 90) * 7} caption="Leads nuevos por semana" />
      </section>
      <div className="grid grid-2">
        <section className="card"><h2>Por fuente · primer toque</h2><p className="small muted">Explica de dónde vienen los leads.</p><BarList rows={attr.firstSource.map((r) => ({ label: r.k, value: r.leads, extra: `${r.mql} MQL · ${r.demos} demos` }))} /></section>
        <section className="card"><h2>Por fuente · último toque</h2><p className="small muted">Explica qué los hizo convertir.</p><BarList rows={attr.lastSource.map((r) => ({ label: r.k, value: r.leads, extra: `${r.mql} MQL · ${r.demos} demos` }))} /></section>
        <section className="card"><h2>Por campaña</h2><BarList rows={attr.campaign.map((r) => ({ label: r.k, value: r.leads, extra: `${r.mql} MQL · ${r.demos} demos` }))} /></section>
        <section className="card"><h2>Por CTA del sitio (ref)</h2><BarList rows={attr.cta.map((r) => ({ label: r.k, value: r.leads, extra: `${r.mql} MQL · ${r.demos} demos` }))} /></section>
        <section className="card"><h2>Por pieza (utm_content)</h2><BarList rows={attr.content.map((r) => ({ label: r.k, value: r.leads, extra: `${r.demos} demos` }))} /></section>
        <section className="card"><h2>Por recurso</h2><BarList rows={attr.resources.map((r) => ({ label: r.k, value: r.downloads, extra: `${r.newLeads} leads nuevos · ${r.mqlAfter} MQL después` }))} valueLabel=" desc." /></section>
      </div>
    </div>
  );
}

async function Nurturing({ f }: { f: Filters }) {
  const d = await nurturing(f);
  const totalSent = d.perEmail.reduce((a, r) => a + r.sent, 0);
  const totalUnsub = d.perEmail.reduce((a, r) => a + r.unsub, 0);
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="grid grid-4">
        <Stat label="Contactos en WF-02" value={d.active?.wf02 ?? 0} sub="Nurturing educativo activo" />
        <Stat label="En track MQL (WF-03)" value={d.active?.wf03 ?? 0} sub="Invitación a diagnóstico o demo" />
        <Stat label="En re-engagement (WF-06)" value={d.active?.wf06 ?? 0} sub={`Reactivados ${d.reengagement?.reactivated ?? 0} de ${d.reengagement?.entered ?? 0} (${pct(d.reengagement?.reactivated ?? 0, d.reengagement?.entered ?? 0)})`} />
        <Stat label="Contactos INACTIVE" value={d.active?.inactive ?? 0} sub="Se conservan sin automatizaciones frecuentes" />
      </div>
      <section className="card">
        <div className="card-head"><h2>Tasa de clic por correo</h2><p>Meta orientativa ≥ 3 % · bajas &lt; 0,5 % por envío. La apertura no se usa (poco fiable).</p></div>
        <div className="table-wrap">
          <table className="t">
            <thead><tr><th>Correo</th><th className="num">Enviados</th><th className="num">Con clic</th><th className="num">Tasa de clic</th><th className="num">Bajas (7 días)</th><th>Estado</th></tr></thead>
            <tbody>
              {d.perEmail.map((r) => {
                const rate = r.sent ? r.clicked / r.sent : 0;
                const unsub = r.sent ? r.unsub / r.sent : 0;
                return (
                  <tr key={r.k}>
                    <td><Link href={`/correos/plantillas/${r.k}`}>{r.k}</Link></td>
                    <td className="num">{r.sent}</td><td className="num">{r.clicked}</td><td className="num">{pct(r.clicked, r.sent)}</td><td className="num">{pct(r.unsub, r.sent)}</td>
                    <td>{unsub >= 0.005 ? <Badge tone="bad">Bajas altas</Badge> : r.sent >= 20 && rate < 0.03 ? <Badge tone="warn">Clic bajo</Badge> : <Badge tone="ok">Normal</Badge>}</td>
                  </tr>
                );
              })}
              {!d.perEmail.length && <tr><td colSpan={6} className="empty">Sin envíos en el periodo.</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="small muted mt">Total: {totalSent} envíos de marketing · {totalUnsub} bajas · {d.delivery?.failed ?? 0} fallidos · {d.delivery?.bounced ?? 0} contactos con rebote marcado.</p>
      </section>
      <div className="grid grid-2">
        <section className="card"><h2>Tasa de clic por segmento (WF-02)</h2><BarList rows={d.perSegment.map((r) => ({ label: labelOf(SEGMENTS, r.k), value: r.sent ? Math.round((r.clicked / r.sent) * 1000) / 10 : 0, extra: `${r.clicked} de ${r.sent}` }))} valueLabel=" %" max={Math.max(10, ...d.perSegment.map((r) => (r.sent ? (r.clicked / r.sent) * 100 : 0)))} /></section>
        <section className="card"><h2>Salidas de WF-02 por motivo</h2><BarList rows={d.exits.map((r) => ({ label: r.k.replace(/_/g, " "), value: r.n }))} /></section>
      </div>
    </div>
  );
}

async function Diagnosis({ f }: { f: Filters }) {
  const d = await diagnosis(f);
  const NEXT: Record<string, string> = { pilot: "Hablar de un piloto", demo: "Ver una demostración", conversation: "Conversar con un especialista", info: "Solo información" };
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="grid grid-4">
        <Stat label="Diagnósticos iniciados" value={d.totals.started} sub="Registrados en el CRM (los abandonos se ven en la analítica web)" />
        <Stat label="Diagnósticos completados" value={d.totals.completed} />
        <Stat label="Tasa de finalización" value={pct(d.totals.completed, d.totals.started)} />
        <Stat label="Diagnóstico → demo (14 días)" value={pct(d.totals.demo14, d.totals.completed)} sub={`${d.totals.demo14} con demo solicitada`} />
      </div>
      <div className="grid grid-2">
        <section className="card"><div className="card-head"><h2>Madurez por bloque</h2><p>Indica qué contenido hace falta.</p></div><MaturityBars rows={d.maturity} /></section>
        <section className="card"><h2>Próximo paso elegido</h2><BarList rows={d.nextStep.map((r) => ({ label: NEXT[r.k] ?? r.k, value: r.n }))} /></section>
      </div>
    </div>
  );
}

async function Conversion({ f, business }: { f: Filters; business: { start: string; end: string } }) {
  const d = await conversion(f, business);
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="grid grid-4">
        <Stat label="Tiempo al primer contacto (mediana)" value={d.medianHours === null ? "—" : `${d.medianHours.toFixed(1)} h`} sub="Horas hábiles · meta ≤ 4 h" />
        <Stat label="Cumplimiento del SLA" value={d.slaRate === null ? "—" : `${Math.round(d.slaRate * 100)} %`} sub={`Meta ≥ 90 % · ${d.slaDue} solicitudes vencibles`} />
        <Stat label="No asistencia" value={d.noShowRate === null ? "—" : `${Math.round(d.noShowRate * 100)} %`} sub="Meta < 20 % de las agendadas" />
        <Stat label="Solicitud → demo (mediana)" value={d.medianDaysToDemo === null ? "—" : `${d.medianDaysToDemo.toFixed(1)} días`} sub="Meta ≤ 5 días hábiles" />
      </div>
      <div className="grid grid-3">
        <section className="card"><h2>Handoffs por estado</h2><BarList rows={d.byStatus.map((r) => ({ label: HANDOFF_STATUS_LABEL[r.k] ?? r.k, value: r.n }))} /></section>
        <section className="card"><h2>Oportunidades por etapa</h2><BarList rows={d.stages.map((r) => ({ label: STAGE_LABEL[r.k] ?? r.k, value: r.n, extra: r.amount ? `US$ ${r.amount.toLocaleString("es-EC")}` : "" }))} /></section>
        <section className="card"><h2>Motivos de pérdida</h2><BarList rows={d.loss.map((r) => ({ label: labelOf(LOSS_REASONS, r.k), value: r.n }))} /></section>
      </div>
      <section className="card"><div className="card-head"><h2>Funciones faltantes pedidas</h2><p>Entrada para Producto.</p></div><BarList rows={d.features.map((r) => ({ label: labelOf(MISSING_FEATURES, r.k), value: r.n }))} /></section>
    </div>
  );
}

async function Abm() {
  const d = await abm();
  const t = d.totals as Record<string, number>;
  const tier1 = t.tier1 || 0;
  const steps = [
    { label: "Cuentas Tier 1", value: tier1, hint: "10–15" },
    { label: "Investigadas", value: t.researched ?? 0 },
    { label: "Con ≥ 3 contactos", value: t.with_contacts ?? 0 },
    { label: "Coverage ≥ 60 %", value: t.coverage ?? 0 },
    { label: "Engaged", value: t.engaged ?? 0 },
    { label: "Conversación", value: t.conversation ?? 0, goal: 6 },
    { label: "Reunión", value: t.meeting ?? 0, goal: 4 },
    { label: "Oportunidad", value: t.opportunity ?? 0, goal: 2 },
    { label: "Piloto", value: t.pilot ?? 0, goal: 1 },
  ];
  const stale = Date.now() - 21 * 86_400_000;
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="grid grid-4">
        <Stat label="Cuentas Tier 1" value={tier1} sub="Objetivo 10–15 (1:1)" />
        <Stat label="ABM eligible (≥ 80)" value={t.eligible ?? 0} sub={`ABM ligero (60–79): ${t.light ?? 0}`} />
        <Stat label="Tier 2 / Tier 3" value={`${t.tier2 ?? 0} / ${t.tier3 ?? 0}`} />
        <Stat label="Engaged (Medio o Alto)" value={pct(t.engaged ?? 0, tier1)} sub="Meta ≥ 50 % de Tier 1" />
      </div>
      <section className="card"><div className="card-head"><h2>Embudo ABM (cuentas, no leads)</h2><p>Metas de 90 días propuestas en MKT-07 §6.</p></div><Funnel caption="Embudo ABM por cuentas" steps={steps} /></section>
      <section className="card">
        <h2>Cuentas Tier 1</h2>
        <div className="table-wrap mt">
          <table className="t">
            <thead><tr><th>Cuenta</th><th className="num">Account Score</th><th className="num">Coverage</th><th>Engagement</th><th>Estado</th><th className="num">Contactos</th><th>Última actividad</th><th>Responsable</th></tr></thead>
            <tbody>
              {d.tier1.map((a) => (
                <tr key={a.id}>
                  <td><Link className="rowlink" href={`/cuentas/${a.id}`}>{a.name}</Link></td>
                  <td className="num">{a.account_score}</td>
                  <td className="num">{Math.round(a.coverage * 100)} %</td>
                  <td><Badge tone={a.engagement_level === "Alto" ? "ok" : a.engagement_level === "Medio" ? "info" : undefined}>{a.engagement_level}</Badge></td>
                  <td>{ABM_STATUS_LABEL[a.abm_status]}</td>
                  <td className="num">{a.contacts}</td>
                  <td>{a.last_activity_at ? fmtDate(a.last_activity_at) : "—"} {(!a.last_activity_at || new Date(a.last_activity_at).getTime() < stale) && <Badge tone="warn">+21 días</Badge>}</td>
                  <td>{a.owner ?? <span className="muted">Sin asignar</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

async function Quality({ f }: { f: Filters }) {
  const d = await quality(f);
  const c = d.contacts as Record<string, number>;
  const noUtm = c.period_leads ? c.no_utm / c.period_leads : 0;
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="grid grid-4">
        <Stat label="Con consentimiento de marketing" value={pct(c.opt_in ?? 0, c.total ?? 0)} sub={`${c.opt_in ?? 0} de ${c.total ?? 0} contactos`} />
        <Stat label="Suprimidos (MARKETING_SUPPRESSED)" value={c.suppressed ?? 0} sub="Acumulado" />
        <Stat label="Solicitudes LOPDP abiertas" value={d.requests?.open ?? 0} sub={`${d.requests?.late ?? 0} con más de 15 días · promedio ${d.requests?.avg_days ? Number(d.requests.avg_days).toFixed(1) : "—"} días`} />
        <Stat label="Contactos de prueba excluidos" value={c.test ?? 0} />
      </div>
      <section className="card">
        <h2>Alertas de calidad de datos</h2>
        <table className="t mt">
          <thead><tr><th>Métrica</th><th className="num">Valor</th><th>Umbral</th><th>Estado</th></tr></thead>
          <tbody>
            <tr><td>Leads sin UTM</td><td className="num">{pct(c.no_utm ?? 0, c.period_leads ?? 0)}</td><td>&gt; 30 %</td><td>{noUtm > 0.3 ? <Badge tone="warn">Revisar enlaces de campañas</Badge> : <Badge tone="ok">OK</Badge>}</td></tr>
            <tr><td>Duplicados fusionados por correo (varios formularios)</td><td className="num">{d.duplicates}</td><td>—</td><td><Badge>Informativo</Badge></td></tr>
            <tr><td>Leads sin tipo de empresa o mercado</td><td className="num">{c.missing_fields ?? 0}</td><td>&gt; 0</td><td>{(c.missing_fields ?? 0) > 0 ? <Badge tone="bad">Revisar</Badge> : <Badge tone="ok">OK</Badge>}</td></tr>
            <tr><td>Formularios con correo confirmado (diagnóstico, demo, contacto)</td><td className="num">{pct(d.verification.confirmed, d.verification.sent)}</td><td>&lt; 60 %</td><td>{d.verification.sent && d.verification.confirmed / d.verification.sent < 0.6 ? <Badge tone="warn">Revisar entrega del correo de confirmación</Badge> : <Badge tone="ok">OK</Badge>} <span className="small muted">{d.verification.waiting} esperando · {d.verification.expired} vencidos sin confirmar</span></td></tr>
            <tr><td>Correos con error de envío</td><td className="num">{pct(d.mail?.failed ?? 0, d.mail?.total ?? 0)}</td><td>&gt; 2 %</td><td>{(d.mail?.total ?? 0) && (d.mail!.failed / d.mail!.total) > 0.02 ? <Badge tone="bad">Revisar SMTP</Badge> : <Badge tone="ok">OK</Badge>}</td></tr>
            <tr><td>Errores de los formularios del sitio</td><td className="num">—</td><td>&gt; 2 %</td><td><span className="small muted">Se miden en los registros del sitio (/api/leads, /api/diagnosis)</span></td></tr>
          </tbody>
        </table>
      </section>
    </div>
  );
}

async function Site({ f }: { f: Filters }) {
  const webCfg = await getSetting("web");
  const [views, w] = await Promise.all([productViews(f), webMetrics(f, { seconds: webCfg.readSeconds, scroll: webCfg.readScroll })]);
  const ch = new Map<string, { v: number; c: number }>();
  for (const r of w.channelRows) { const k = channelOf(r.first_touch); const cur = ch.get(k) ?? { v: 0, c: 0 }; cur.v++; if (r.linked) cur.c++; ch.set(k, cur); }
  const channels = Array.from(ch.entries()).sort((a, b) => b[1].v - a[1].v).slice(0, 10);
  const cons = Object.fromEntries(w.consent.map((r) => [r.k, r.n])) as Record<string, number>;
  const decided = (cons.todas ?? 0) + (cons.rechazo ?? 0) + (cons.personalizado ?? 0);
  return (
    <div className="stack" style={{ gap: 16 }}>
      <p className="small muted">Datos del sitio con la cookie propia agrodevec_vid: solo personas que aceptaron cookies analíticas (una muestra, no el total del tráfico). Los formularios del CRM sí son completos; no se dividen unos entre otros sin advertirlo (MKT-08 §2).</p>
      <div className="grid grid-4">
        <Stat label="Visitantes con consentimiento" value={w.totals?.visitors ?? 0} sub={`${w.totals?.sessions ?? 0} sesiones · ${w.totals?.pageviews ?? 0} páginas`} />
        <Stat label="Visitante → lead" value={pct(w.converted, w.fresh)} sub={`${w.converted} se unieron a un contacto · ${w.fresh} visitantes nuevos`} />
        <Stat label="Recorrido hasta el formulario" value={w.conv?.n ? `${Number(w.conv.sessions ?? 0).toFixed(0)} sesiones` : "—"} sub={w.conv?.n ? `Mediana · ${Number(w.conv.days ?? 0).toFixed(0)} días desde la primera visita (${w.conv.n} leads)` : "Sin leads con recorrido en el periodo"} />
        <Stat label="Aceptación de cookies" value={pct(cons.todas ?? 0, decided)} sub={`${cons.todas ?? 0} aceptan todo · ${cons.rechazo ?? 0} rechazan · ${cons.personalizado ?? 0} personalizan · ${cons.revocado ?? 0} revocan`} />
      </div>
      <div className="grid grid-4">
        <Stat label="Contactos que volvieron al sitio" value={w.signals?.returning ?? 0} sub="Evento SITE_VISIT (1 por día)" />
        <Stat label="Avisos de interés alto" value={w.signals?.intent ?? 0} sub="Páginas de alta intención en 2+ días" />
        <Stat label="Lecturas de contactos" value={w.signals?.reads ?? 0} sub="Artículos y recursos leídos (CONTENT_READ)" />
        <Stat label="Contactos identificados navegando" value={w.totals?.identified ?? 0} sub="Visitaron el sitio en el periodo" />
      </div>
      <div className="grid grid-2">
        <section className="card"><div className="card-head"><h2>Canal de la primera visita</h2><p>Visitantes nuevos · cuántos terminaron en lead</p></div><BarList rows={channels.map(([k, v]) => ({ label: k, value: v.v, extra: `${v.c} leads` }))} /></section>
        <section className="card"><div className="card-head"><h2>Páginas de entrada</h2><p>Primera página de cada sesión</p></div><BarList rows={w.landings.map((r) => ({ label: r.k, value: r.n, extra: `${r.conv} terminaron en lead` }))} /></section>
        <section className="card"><div className="card-head"><h2>Contenido que asiste la conversión</h2><p>Páginas vistas antes del primer formulario por leads del periodo</p></div><BarList rows={w.assisted.map((r) => ({ label: `${r.k}`, value: r.n, extra: `leads · ${r.g}` }))} /></section>
        <section className="card">
          <div className="card-head"><h2>Blog y recursos</h2><p>Lectura = {webCfg.readSeconds} s visibles o {webCfg.readScroll} % de desplazamiento</p></div>
          {w.content.length ? (
            <table className="t mt"><thead><tr><th>Página</th><th className="num">Vistas</th><th className="num">Lecturas</th><th className="num">Leads</th></tr></thead>
              <tbody>{w.content.map((r) => <tr key={r.k}><td className="small">{r.title ? <>{r.title.replace(/ · AGRODEVEC$/, "")}<div className="mono muted">{r.k}</div></> : <span className="mono">{r.k}</span>}</td><td className="num">{r.views}</td><td className="num">{r.reads}</td><td className="num">{r.leads}</td></tr>)}</tbody>
            </table>
          ) : <p className="muted small">Sin datos en el periodo.</p>}
        </section>
      </div>
      <section className="card">
        <div className="card-head"><h2>Páginas de producto visitadas por contactos identificados</h2><p>Evento PRODUCT_VIEWED (+3 cada 7 días, MKT-04)</p></div>
        <BarList rows={views.map((v) => ({ label: v.k, value: v.n }))} />
      </section>
    </div>
  );
}

const DECISION: Record<string, string> = { A: "A · automática 5 días", B: "B · automática 3 días", ABM: "ABM · un clic", C: "C · revisión comercial" };
const PROFILE: Record<string, string> = { EXPORTER: "Exportador", COOP: "Acopio o cooperativa", BUYER: "Comprador", SIN_PERFIL: "Sin perfil (guiada)" };
const MILESTONES: Record<string, string> = { PLOT: "Registró una parcela", DOCUMENT: "Subió un documento", LOT: "Creó un lote", DD_CASE: "Abrió un expediente", AI_CONNECTED: "Conectó un asistente IA", IMPORT: "Importó datos" };

async function Demos({ f, business, goalDemos }: { f: Filters; business: { start: string; end: string; sla: number }; goalDemos: number }) {
  const d = await trialMetrics(f, business);
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="grid grid-4">
        <Stat label="Demos solicitadas" value={d.requested} sub={`${d.automatic} automáticas (A/B) · ${d.manual} a revisión o ABM`} goal={goalDemos} current={d.requested} />
        <Stat label="Demos otorgadas" value={d.granted} sub={`Solicitada → otorgada ${pct(d.granted, d.requested)}`} />
        <Stat label="Con primer ingreso" value={d.started} sub={`Otorgada → ingreso ${pct(d.started, d.granted)} · ${d.milestone} con al menos un hito`} />
        <Stat label="Pasaron a oportunidad" value={d.converted} sub={`Ingreso → oportunidad ${pct(d.converted, d.started)}`} />
      </div>
      <div className="grid grid-4">
        <Stat label="En revisión ahora" value={d.inReviewNow} sub={<Link href="/demos/autoservicio?vista=revision">Abrir la bandeja</Link>} />
        <Stat label="Demos vivas ahora" value={d.liveNow} sub="Otorgadas, activas o por vencer" />
        <Stat label="Decisión manual (mediana)" value={d.reviewMedianHours === null ? "—" : `${d.reviewMedianHours.toFixed(1)} h`} sub={`Horas hábiles · ${d.reviewDecided} decididas · dentro de ${business.sla} h: ${d.reviewSlaRate === null ? "—" : Math.round(d.reviewSlaRate * 100) + " %"}`} />
        <Stat label="Guiadas / rechazadas" value={`${d.guided} / ${d.rejected}`} sub={`${d.extended} demos extendidas`} />
      </div>
      <section className="card">
        <div className="card-head"><h2>Embudo de la demo</h2><p>Solicitada ≠ otorgada ≠ iniciada ≠ oportunidad. Cada etapa por la fecha de su propio hito.</p></div>
        <Funnel caption="Embudo de demos de autoservicio" steps={[
          { label: "Solicitada", value: d.requested, goal: goalDemos },
          { label: "Otorgada", value: d.granted },
          { label: "Primer ingreso", value: d.started },
          { label: "Con un hito de uso", value: d.milestone },
          { label: "Oportunidad", value: d.converted },
        ]} />
      </section>
      <div className="grid grid-2">
        <section className="card"><div className="card-head"><h2>Cómo se decidieron</h2><p>Regla A/B/ABM/C de MKT-16 §4.</p></div>
          <BarList rows={d.byDecision.map((r) => ({ label: DECISION[r.k] ?? r.k, value: r.n }))} /></section>
        <section className="card"><div className="card-head"><h2>Por qué fueron a revisión</h2><p>Motivos más frecuentes de los casos no automáticos.</p></div>
          <BarList rows={d.reasons.map((r) => ({ label: r.k, value: r.n }))} /></section>
        <section className="card"><div className="card-head"><h2>Perfil de empresa</h2></div>
          <BarList rows={d.byProfile.map((r) => ({ label: PROFILE[r.k] ?? r.k, value: r.n }))} /></section>
        <section className="card"><div className="card-head"><h2>Qué hicieron dentro de la demo</h2><p>Hitos reportados por Terra Link.</p></div>
          <BarList rows={d.milestones.map((r) => ({ label: MILESTONES[r.k] ?? r.k, value: r.n }))} /></section>
      </div>
      <section className="card">
        <div className="card-head"><h2>Mes a mes</h2></div>
        {d.monthly.length === 0 ? <p className="muted small">Sin datos en el periodo.</p> : (
          <table className="t"><thead><tr><th>Mes</th><th className="num">Solicitadas</th><th className="num">Otorgadas</th><th className="num">Con ingreso</th><th className="num">Activación</th></tr></thead>
            <tbody>{d.monthly.map((m) => <tr key={m.m}><td>{m.m}</td><td className="num">{m.requested}</td><td className="num">{m.granted}</td><td className="num">{m.started}</td><td className="num">{pct(m.started, m.granted)}</td></tr>)}</tbody></table>
        )}
      </section>
    </div>
  );
}

const usd = (n: number) => `US$ ${Math.round(n).toLocaleString("es-EC")}`;

async function Origin({ f, siteUrl, link }: { f: Filters; siteUrl: string; link: Record<string, string | string[] | undefined> }) {
  const o = await originMetrics(f);
  const known = o.channels.filter((c) => c.k !== "directo").reduce((a, c) => a + c.leads, 0);
  const lc = CHANNELS.some((c) => c.value === link.l_canal) ? (link.l_canal as Channel) : "instagram";
  const lp = typeof link.l_pagina === "string" && link.l_pagina.startsWith("/") ? link.l_pagina : "/demo";
  const lcamp = typeof link.l_campana === "string" && /^[a-z0-9_-]{2,60}$/.test(link.l_campana) ? link.l_campana : "lanzamiento_2027";
  const lcont = typeof link.l_pieza === "string" && /^[a-z0-9_-]{1,60}$/.test(link.l_pieza) ? link.l_pieza : "";
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="grid grid-4">
        <Stat label="Leads del periodo" value={o.total} sub={`${known} con canal identificado (${pct(known, o.total)})`} />
        <Stat label="Canal con más leads" value={o.channels.slice().sort((a, b) => b.leads - a.leads)[0] ? channelLabel(o.channels.slice().sort((a, b) => b.leads - a.leads)[0].k) : "—"} />
        <Stat label="Canal con más ventas" value={o.channels[0]?.wonUsd ? channelLabel(o.channels[0].k) : "—"} sub={o.channels[0]?.wonUsd ? usd(o.channels[0].wonUsd) : "Aún sin ventas ganadas"} />
        <Stat label="Artículos que traen leads" value={o.articles.length} />
      </div>
      <section className="card">
        <div className="card-head"><h2>Leads, demos y ventas por canal</h2><p>Primer toque: canal fijado a mano, marca de origen (utm), sitio de procedencia o página de entrada. Sin dato queda como «Directo o desconocido».</p></div>
        <div className="table-wrap"><table className="t">
          <thead><tr><th>Canal</th><th className="num">Leads</th><th className="num">MQL</th><th className="num">Demos</th><th className="num">Oportunidades</th><th className="num">Ganadas</th><th className="num">Valor ganado</th><th className="num">Lead → oportunidad</th></tr></thead>
          <tbody>
            {o.channels.map((c) => <tr key={c.k}><td>{channelLabel(c.k)}</td><td className="num">{c.leads}</td><td className="num">{c.mql}</td><td className="num">{c.demos}</td><td className="num">{c.opps}</td><td className="num">{c.won}</td><td className="num">{c.wonUsd ? usd(c.wonUsd) : "—"}</td><td className="num">{pct(c.opps, c.leads)}</td></tr>)}
            {!o.channels.length && <tr><td colSpan={8} className="empty">Sin leads en el periodo.</td></tr>}
          </tbody>
        </table></div>
      </section>
      <section className="card">
        <div className="card-head"><h2>Artículos del blog que traen leads</h2><p>Página de entrada /blog/… o pieza (utm_content) «blog-…».</p></div>
        <BarList rows={o.articles.map((a) => ({ label: a.k, value: a.leads, extra: <span className="small muted">{a.demos} demos · {a.opps} oport. · {a.wonUsd ? usd(a.wonUsd) : "sin ventas"}</span> }))} />
      </section>
      <section className="card">
        <div className="card-head"><h2>Enlace para publicar</h2><p>Use este enlace en la descripción del video, la biografía, la publicación o el mensaje: así el lead llega con su canal marcado.</p></div>
        <form method="get" className="form-grid">
          <input type="hidden" name="tab" value="origen" />
          {["desde", "hasta", "segmento", "fuente", "campana"].map((k) => typeof link[k] === "string" && <input key={k} type="hidden" name={k} value={link[k] as string} />)}
          <div className="field"><label htmlFor="l_canal">Canal</label><select id="l_canal" name="l_canal" defaultValue={lc}>{CHANNELS.filter((c) => c.value !== "directo" && c.value !== "referido" && c.value !== "buscador").map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select></div>
          <div className="field"><label htmlFor="l_pagina">Página del sitio</label><input id="l_pagina" name="l_pagina" type="text" defaultValue={lp} /></div>
          <div className="field"><label htmlFor="l_campana">Campaña</label><input id="l_campana" name="l_campana" type="text" defaultValue={lcamp} pattern="[a-z0-9_-]{2,60}" /></div>
          <div className="field"><label htmlFor="l_pieza">Pieza (opcional)</label><input id="l_pieza" name="l_pieza" type="text" defaultValue={lcont} placeholder="video_eudr_1" /></div>
          <div className="field full"><label htmlFor="l_url">Enlace</label><input id="l_url" readOnly type="text" value={taggedLink(siteUrl, lp, lc, lcamp, lcont || undefined)} /></div>
          <button className="btn btn-secondary" type="submit">Generar</button>
        </form>
      </section>
    </div>
  );
}

async function Forecast() {
  const fc = await salesForecast();
  const MONTH = new Intl.DateTimeFormat("es-EC", { month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="grid grid-4">
        <Stat label="Valor en curso" value={usd(fc.pipeline)} sub="Suma del valor anual de las oportunidades abiertas" />
        <Stat label="Proyección ponderada" value={usd(fc.weighted)} sub="Valor × probabilidad de cada oportunidad" />
        <Stat label="Sin fecha probable de cierre" value={fc.noDate} sub="No entran en la proyección mensual" />
        <Stat label="Sin valor / cierre vencido" value={`${fc.noAmount} / ${fc.overdue}`} sub={<Link href="/oportunidades">Completar en Oportunidades</Link>} />
      </div>
      <section className="card">
        <div className="card-head"><h2>Proyección por mes de cierre probable</h2><p>Estimación interna para planificar, no un compromiso del cliente. Las de cierre vencido se cuentan en el mes actual.</p></div>
        <div className="table-wrap"><table className="t">
          <thead><tr><th>Mes</th><th className="num">Oportunidades</th><th className="num">Valor</th><th className="num">Ponderado</th><th className="num">Ganado</th></tr></thead>
          <tbody>{fc.months.map((m) => <tr key={m.month}><td>{((t) => t.charAt(0).toUpperCase() + t.slice(1))(MONTH.format(new Date(`${m.month}-15T12:00:00Z`)))}</td><td className="num">{m.open}</td><td className="num">{usd(m.pipeline)}</td><td className="num"><strong>{usd(m.weighted)}</strong></td><td className="num">{m.won ? usd(m.won) : "—"}</td></tr>)}</tbody>
        </table></div>
      </section>
      <section className="card">
        <div className="card-head"><h2>Por etapa</h2><p>Probabilidad por defecto de cada etapa; el comercial puede fijar otra en la oportunidad.</p></div>
        <div className="table-wrap"><table className="t">
          <thead><tr><th>Etapa</th><th className="num">Prob. por defecto</th><th className="num">Oportunidades</th><th className="num">Valor</th><th className="num">Ponderado</th></tr></thead>
          <tbody>{fc.byStage.map((s) => <tr key={s.stage}><td>{STAGE_LABEL[s.stage as keyof typeof STAGE_LABEL]}</td><td className="num">{STAGE_PROBABILITY[s.stage]} %</td><td className="num">{s.n}</td><td className="num">{usd(s.amount)}</td><td className="num">{usd(s.weighted)}</td></tr>)}</tbody>
        </table></div>
      </section>
    </div>
  );
}
