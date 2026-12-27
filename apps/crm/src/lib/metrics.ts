import { originOf } from "@/lib/origin";
import { STAGE_PROBABILITY, forecast, probabilityOf } from "@/lib/forecast";
import { sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { opportunities } from "@/db/schema";
import { businessHoursBetween } from "@/lib/time/business";

/**
 * Métricas de los dashboards (MKT-08). Reglas: no mezclar unidades (Inbound cuenta contactos, ABM cuenta cuentas);
 * cada métrica se mide por la fecha del evento que la define; se excluyen contactos de prueba; el Inbound excluye
 * campañas abm_% y contactos de origen ABM.
 */
export type Filters = { from: Date; to: Date; segment?: string; source?: string; campaign?: string };

type Row = Record<string, unknown>;
async function q<T extends Row>(query: SQL): Promise<T[]> {
  const res = await db.execute(query);
  return res.rows as T[];
}
const n = (v: unknown) => Number(v ?? 0);

/** Condición sobre contactos (alias c) para el Inbound. */
function inbound(f: Filters) {
  const parts: SQL[] = [sql`c.is_test = false`, sql`c.source <> 'abm'`, sql`COALESCE(c.first_utm_campaign, '') NOT LIKE 'abm\\_%'`];
  if (f.segment) parts.push(sql`c.segment = ${f.segment}`);
  if (f.source) parts.push(sql`COALESCE(c.first_utm_source, 'directo') = ${f.source}`);
  if (f.campaign) parts.push(sql`COALESCE(c.first_utm_campaign, '—') = ${f.campaign}`);
  return sql.join(parts, sql` AND `);
}

async function eventContacts(type: string, f: Filters) {
  const [r] = await q<{ n: number }>(sql`SELECT count(DISTINCT e.contact_id)::int AS n FROM events e JOIN contacts c ON c.id = e.contact_id WHERE e.type = ${type} AND e.occurred_at BETWEEN ${f.from} AND ${f.to} AND ${inbound(f)}`);
  return n(r?.n);
}

export async function inboundFunnel(f: Filters) {
  const [leads] = await q<{ n: number }>(sql`SELECT count(*)::int AS n FROM contacts c WHERE c.first_conversion_at BETWEEN ${f.from} AND ${f.to} AND ${inbound(f)}`);
  const mql = await eventContacts("MQL_REACHED", f);
  const [demo] = await q<{ n: number }>(sql`SELECT count(DISTINCT h.contact_id)::int AS n FROM handoffs h JOIN contacts c ON c.id = h.contact_id WHERE h.is_demo AND h.requested_at BETWEEN ${f.from} AND ${f.to} AND ${inbound(f)}`);
  const scheduled = await eventContacts("DEMO_SCHEDULED", f);
  const completed = await eventContacts("DEMO_COMPLETED", f);
  const opp = await eventContacts("OPPORTUNITY_CREATED", f);
  const [pilot] = await q<{ n: number }>(sql`SELECT count(*)::int AS n FROM opportunities o LEFT JOIN contacts c ON c.id = o.contact_id WHERE o.source = 'inbound' AND o.stage IN ('PILOTO','NEGOCIACION','GANADA') AND o.updated_at BETWEEN ${f.from} AND ${f.to} AND (c.id IS NULL OR ${inbound(f)})`);
  const [won] = await q<{ n: number }>(sql`SELECT count(*)::int AS n FROM opportunities o LEFT JOIN contacts c ON c.id = o.contact_id WHERE o.source = 'inbound' AND o.stage = 'GANADA' AND o.closed_at BETWEEN ${f.from} AND ${f.to} AND (c.id IS NULL OR ${inbound(f)})`);
  return { leads: n(leads?.n), mql, demoRequested: n(demo?.n), scheduled, completed, opportunities: opp, pilots: n(pilot?.n), customers: n(won?.n) };
}

export async function weeklyLeads(f: Filters) {
  return q<{ week: string; n: number }>(sql`
    SELECT to_char(date_trunc('week', c.first_conversion_at AT TIME ZONE 'America/Guayaquil'), 'YYYY-MM-DD') AS week, count(*)::int AS n
    FROM contacts c WHERE c.first_conversion_at BETWEEN ${f.from} AND ${f.to} AND ${inbound(f)}
    GROUP BY 1 ORDER BY 1`);
}

export async function attribution(f: Filters) {
  const by = (col: SQL, alias: string) =>
    q<{ k: string; leads: number; mql: number; demos: number }>(sql`
      SELECT COALESCE(${col}, ${alias}) AS k, count(*)::int AS leads,
        count(*) FILTER (WHERE c.mql_at IS NOT NULL)::int AS mql,
        count(*) FILTER (WHERE EXISTS (SELECT 1 FROM handoffs h WHERE h.contact_id = c.id AND h.is_demo))::int AS demos
      FROM contacts c WHERE c.first_conversion_at BETWEEN ${f.from} AND ${f.to} AND ${inbound(f)}
      GROUP BY 1 ORDER BY leads DESC LIMIT 12`);
  const [firstSource, lastSource, campaign, content, cta] = await Promise.all([
    by(sql`c.first_utm_source || ' / ' || COALESCE(c.first_utm_medium, '—')`, "directo"),
    by(sql`c.last_utm_source || ' / ' || COALESCE(c.last_utm_medium, '—')`, "directo"),
    by(sql`c.first_utm_campaign`, "sin campaña"),
    by(sql`c.first_utm_content`, "sin pieza"),
    by(sql`c.last_cta_id`, "sin CTA"),
  ]);
  const resources = await q<{ k: string; downloads: number; newLeads: number; mqlAfter: number }>(sql`
    SELECT e.data->>'key' AS k, count(*)::int AS downloads,
      count(*) FILTER (WHERE c.first_resource_id = e.data->>'key')::int AS "newLeads",
      count(*) FILTER (WHERE c.mql_at > e.occurred_at)::int AS "mqlAfter"
    FROM events e JOIN contacts c ON c.id = e.contact_id
    WHERE e.type = 'CONTENT_DOWNLOADED' AND e.occurred_at BETWEEN ${f.from} AND ${f.to} AND ${inbound(f)}
    GROUP BY 1 ORDER BY downloads DESC`);
  return { firstSource, lastSource, campaign, content, cta, resources };
}

export async function nurturing(f: Filters) {
  const [active] = await q<{ wf02: number; wf03: number; wf06: number; inactive: number }>(sql`
    SELECT count(*) FILTER (WHERE en.workflow = 'WF-02' AND en.status = 'ACTIVE')::int AS wf02,
           count(*) FILTER (WHERE en.workflow = 'WF-03' AND en.status = 'ACTIVE')::int AS wf03,
           count(*) FILTER (WHERE en.workflow = 'WF-06' AND en.status = 'ACTIVE')::int AS wf06,
           (SELECT count(*)::int FROM contacts c2 WHERE c2.engagement_status = 'INACTIVE' AND c2.is_test = false) AS inactive
    FROM enrollments en JOIN contacts c ON c.id = en.contact_id WHERE c.is_test = false`);
  const perEmail = await q<{ k: string; sent: number; clicked: number; unsub: number }>(sql`
    SELECT m.template_key AS k, count(*)::int AS sent,
      count(*) FILTER (WHERE m.first_click_at IS NOT NULL)::int AS clicked,
      count(*) FILTER (WHERE EXISTS (SELECT 1 FROM events u WHERE u.contact_id = m.contact_id AND u.type = 'MARKETING_UNSUBSCRIBED' AND u.occurred_at BETWEEN m.created_at AND m.created_at + interval '7 days'))::int AS unsub
    FROM email_messages m JOIN contacts c ON c.id = m.contact_id
    WHERE m.workflow IN ('WF-02','WF-03','WF-06','CAMPAÑA') AND m.status IN ('SENT','OUTBOX') AND m.created_at BETWEEN ${f.from} AND ${f.to} AND c.is_test = false
    GROUP BY 1 ORDER BY 1`);
  const perSegment = await q<{ k: string; sent: number; clicked: number }>(sql`
    SELECT COALESCE(c.segment, 'sin segmento') AS k, count(*)::int AS sent, count(*) FILTER (WHERE m.first_click_at IS NOT NULL)::int AS clicked
    FROM email_messages m JOIN contacts c ON c.id = m.contact_id
    WHERE m.workflow = 'WF-02' AND m.status IN ('SENT','OUTBOX') AND m.created_at BETWEEN ${f.from} AND ${f.to} AND c.is_test = false
    GROUP BY 1 ORDER BY sent DESC`);
  const exits = await q<{ k: string; n: number }>(sql`
    SELECT COALESCE(en.exit_reason, 'en curso') AS k, count(*)::int AS n FROM enrollments en JOIN contacts c ON c.id = en.contact_id
    WHERE en.workflow = 'WF-02' AND en.ended_at BETWEEN ${f.from} AND ${f.to} AND c.is_test = false GROUP BY 1 ORDER BY n DESC`);
  const [re] = await q<{ entered: number; reactivated: number }>(sql`
    SELECT count(*)::int AS entered, count(*) FILTER (WHERE en.exit_reason = 'reactivado')::int AS reactivated
    FROM enrollments en JOIN contacts c ON c.id = en.contact_id WHERE en.workflow = 'WF-06' AND en.started_at BETWEEN ${f.from} AND ${f.to} AND c.is_test = false`);
  const [bounce] = await q<{ sent: number; bounced: number; failed: number }>(sql`
    SELECT count(*)::int AS sent,
      (SELECT count(*)::int FROM contacts c WHERE c.bounced AND c.is_test = false) AS bounced,
      count(*) FILTER (WHERE m.status = 'FAILED')::int AS failed
    FROM email_messages m WHERE m.contact_id IS NOT NULL AND m.created_at BETWEEN ${f.from} AND ${f.to}`);
  return { active, perEmail, perSegment, exits, reengagement: re, delivery: bounce };
}

export async function diagnosis(f: Filters) {
  const [tot] = await q<{ started: number; completed: number; demo14: number }>(sql`
    SELECT
      (SELECT count(DISTINCT e.contact_id)::int FROM events e JOIN contacts c ON c.id = e.contact_id WHERE e.type = 'DIAGNOSIS_STARTED' AND e.occurred_at BETWEEN ${f.from} AND ${f.to} AND c.is_test = false) AS started,
      count(*)::int AS completed,
      count(*) FILTER (WHERE EXISTS (SELECT 1 FROM handoffs h WHERE h.contact_id = d.contact_id AND h.is_demo AND h.requested_at BETWEEN d.created_at - interval '1 minute' AND d.created_at + interval '14 days'))::int AS demo14
    FROM diagnoses d JOIN contacts c ON c.id = d.contact_id WHERE d.created_at BETWEEN ${f.from} AND ${f.to} AND c.is_test = false`);
  const maturity = await q<{ label: string; inicial: number; en_desarrollo: number; avanzado: number }>(sql`
    SELECT m->>'label' AS label,
      count(*) FILTER (WHERE m->>'level' = 'inicial')::int AS inicial,
      count(*) FILTER (WHERE m->>'level' = 'en_desarrollo')::int AS en_desarrollo,
      count(*) FILTER (WHERE m->>'level' = 'avanzado')::int AS avanzado
    FROM diagnoses d JOIN contacts c ON c.id = d.contact_id, jsonb_array_elements(d.maturity) m
    WHERE d.created_at BETWEEN ${f.from} AND ${f.to} AND c.is_test = false GROUP BY 1, m->>'blockId' ORDER BY m->>'blockId'`);
  const nextStep = await q<{ k: string; n: number }>(sql`
    SELECT COALESCE(d.next_step, 'info') AS k, count(*)::int AS n FROM diagnoses d JOIN contacts c ON c.id = d.contact_id
    WHERE d.created_at BETWEEN ${f.from} AND ${f.to} AND c.is_test = false GROUP BY 1 ORDER BY n DESC`);
  return { totals: { started: n(tot?.started), completed: n(tot?.completed), demo14: n(tot?.demo14) }, maturity, nextStep };
}

export async function conversion(f: Filters, business: { start: string; end: string }) {
  const rows = await q<{ requested_at: Date; first_contact_at: Date | null; sla_due_at: Date; status: string; scheduled_for: Date | null; is_demo: boolean }>(sql`
    SELECT h.requested_at, h.first_contact_at, h.sla_due_at, h.status, h.scheduled_for, h.is_demo FROM handoffs h JOIN contacts c ON c.id = h.contact_id
    WHERE h.requested_at BETWEEN ${f.from} AND ${f.to} AND c.is_test = false`);
  const hours = rows.filter((r) => r.first_contact_at).map((r) => businessHoursBetween(new Date(r.requested_at), new Date(r.first_contact_at!), business.start, business.end)).sort((a, b) => a - b);
  const median = (arr: number[]) => (arr.length ? (arr.length % 2 ? arr[(arr.length - 1) / 2] : (arr[arr.length / 2 - 1] + arr[arr.length / 2]) / 2) : null);
  const now = new Date();
  const due = rows.filter((r) => r.first_contact_at || new Date(r.sla_due_at) < now);
  const met = due.filter((r) => r.first_contact_at && new Date(r.first_contact_at) <= new Date(r.sla_due_at)).length;
  const days = rows.filter((r) => r.scheduled_for).map((r) => (new Date(r.scheduled_for!).getTime() - new Date(r.requested_at).getTime()) / 86_400_000).sort((a, b) => a - b);
  const byStatus = await q<{ k: string; n: number }>(sql`SELECT h.status AS k, count(*)::int AS n FROM handoffs h JOIN contacts c ON c.id = h.contact_id WHERE h.requested_at BETWEEN ${f.from} AND ${f.to} AND c.is_test = false GROUP BY 1`);
  const [shows] = await q<{ scheduled: number; noshow: number }>(sql`
    SELECT count(*) FILTER (WHERE e.type = 'DEMO_SCHEDULED')::int AS scheduled, count(*) FILTER (WHERE e.type = 'DEMO_NO_SHOW')::int AS noshow
    FROM events e JOIN contacts c ON c.id = e.contact_id WHERE e.occurred_at BETWEEN ${f.from} AND ${f.to} AND c.is_test = false`);
  const stages = await q<{ k: string; n: number; amount: number }>(sql`SELECT stage AS k, count(*)::int AS n, COALESCE(sum(amount_usd), 0)::int AS amount FROM opportunities GROUP BY 1`);
  const loss = await q<{ k: string; n: number }>(sql`SELECT COALESCE(loss_reason, 'sin motivo') AS k, count(*)::int AS n FROM opportunities WHERE stage = 'PERDIDA' AND closed_at BETWEEN ${f.from} AND ${f.to} GROUP BY 1 ORDER BY n DESC`);
  const features = await q<{ k: string; n: number }>(sql`SELECT f AS k, count(*)::int AS n FROM opportunities, jsonb_array_elements_text(COALESCE(missing_features, '[]'::jsonb)) f GROUP BY 1 ORDER BY n DESC`);
  return {
    handoffs: rows.length,
    medianHours: median(hours),
    slaRate: due.length ? met / due.length : null,
    slaDue: due.length,
    medianDaysToDemo: median(days),
    byStatus,
    noShowRate: n(shows?.scheduled) ? n(shows?.noshow) / n(shows?.scheduled) : null,
    stages,
    loss,
    features,
  };
}

export async function abm() {
  const [t] = await q<Record<string, number>>(sql`
    WITH t1 AS (SELECT a.* FROM accounts a WHERE a.tier = 'TIER_1'),
    cc AS (SELECT account_id, count(*)::int AS n FROM contacts WHERE account_id IS NOT NULL GROUP BY 1)
    SELECT
      (SELECT count(*)::int FROM t1) AS tier1,
      (SELECT count(*)::int FROM t1 WHERE abm_status <> 'POR_INVESTIGAR') AS researched,
      (SELECT count(*)::int FROM t1 JOIN cc ON cc.account_id = t1.id WHERE cc.n >= 3) AS with_contacts,
      (SELECT count(*)::int FROM t1 WHERE coverage >= 0.6) AS coverage,
      (SELECT count(*)::int FROM t1 WHERE engagement_level IN ('Medio','Alto')) AS engaged,
      (SELECT count(*)::int FROM t1 WHERE EXISTS (SELECT 1 FROM activities ac WHERE ac.account_id = t1.id AND ac.is_human_contact AND COALESCE(ac.outcome, '') <> 'sin_respuesta')) AS conversation,
      (SELECT count(*)::int FROM t1 WHERE EXISTS (SELECT 1 FROM activities ac WHERE ac.account_id = t1.id AND ac.type = 'reunion') OR abm_status IN ('REUNION','OPORTUNIDAD','PILOTO')) AS meeting,
      (SELECT count(*)::int FROM t1 WHERE EXISTS (SELECT 1 FROM opportunities o WHERE o.account_id = t1.id)) AS opportunity,
      (SELECT count(*)::int FROM t1 WHERE EXISTS (SELECT 1 FROM opportunities o WHERE o.account_id = t1.id AND o.stage IN ('PILOTO','NEGOCIACION','GANADA')) OR abm_status = 'PILOTO') AS pilot,
      (SELECT count(*)::int FROM accounts WHERE account_score >= 80) AS eligible,
      (SELECT count(*)::int FROM accounts WHERE account_score >= 60 AND account_score < 80) AS light,
      (SELECT count(*)::int FROM accounts WHERE tier = 'TIER_2') AS tier2,
      (SELECT count(*)::int FROM accounts WHERE tier = 'TIER_3') AS tier3`);
  const tier1 = await q<{ id: string; name: string; account_score: number; coverage: number; engagement_level: string; abm_status: string; last_activity_at: Date | null; contacts: number; owner: string | null }>(sql`
    SELECT a.id, a.name, a.account_score, a.coverage, a.engagement_level, a.abm_status, a.last_activity_at,
      (SELECT count(*)::int FROM contacts c WHERE c.account_id = a.id) AS contacts, u.name AS owner
    FROM accounts a LEFT JOIN users u ON u.id = a.owner_id WHERE a.tier = 'TIER_1' ORDER BY a.account_score DESC`);
  return { totals: t ?? {}, tier1 };
}

export async function quality(f: Filters) {
  const [c] = await q<Record<string, number>>(sql`
    SELECT count(*)::int AS total,
      count(*) FILTER (WHERE marketing_opt_in)::int AS opt_in,
      count(*) FILTER (WHERE suppressed)::int AS suppressed,
      count(*) FILTER (WHERE first_conversion_at BETWEEN ${f.from} AND ${f.to})::int AS period_leads,
      count(*) FILTER (WHERE first_conversion_at BETWEEN ${f.from} AND ${f.to} AND first_utm_source IS NULL)::int AS no_utm,
      count(*) FILTER (WHERE company_type IS NULL OR market IS NULL)::int AS missing_fields,
      count(*) FILTER (WHERE is_test)::int AS test
    FROM contacts WHERE source <> 'abm' OR source IS NULL`);
  const [dup] = await q<{ n: number }>(sql`SELECT count(*)::int AS n FROM (SELECT contact_id FROM events WHERE type = 'FORM_SUBMITTED' AND occurred_at BETWEEN ${f.from} AND ${f.to} GROUP BY contact_id HAVING count(*) > 1) x`);
  const [req] = await q<{ open: number; answered: number; late: number; avg_days: number | null }>(sql`
    SELECT count(*) FILTER (WHERE status = 'ABIERTA')::int AS open, count(*) FILTER (WHERE status <> 'ABIERTA')::int AS answered,
      count(*) FILTER (WHERE status = 'ABIERTA' AND received_at < now() - interval '15 days')::int AS late,
      avg(EXTRACT(EPOCH FROM (responded_at - received_at)) / 86400) FILTER (WHERE responded_at IS NOT NULL) AS avg_days
    FROM data_requests`);
  const [mail] = await q<{ failed: number; total: number }>(sql`SELECT count(*) FILTER (WHERE status = 'FAILED')::int AS failed, count(*)::int AS total FROM email_messages WHERE created_at BETWEEN ${f.from} AND ${f.to}`);
  const [ver] = await q<{ sent: number; confirmed: number; waiting: number; expired: number }>(sql`
    SELECT count(*)::int AS sent, count(*) FILTER (WHERE confirmed_at IS NOT NULL)::int AS confirmed,
      count(*) FILTER (WHERE confirmed_at IS NULL AND expires_at >= now())::int AS waiting,
      count(*) FILTER (WHERE confirmed_at IS NULL AND expires_at < now())::int AS expired
    FROM pending_submissions WHERE created_at BETWEEN ${f.from} AND ${f.to}`);
  return { contacts: c ?? {}, duplicates: n(dup?.n), requests: req, mail, verification: ver ?? { sent: 0, confirmed: 0, waiting: 0, expired: 0 } };
}

export async function productViews(f: Filters) {
  return q<{ k: string; n: number }>(sql`
    SELECT COALESCE(e.data->>'page', e.data->>'siteEvent', '—') AS k, count(*)::int AS n FROM events e JOIN contacts c ON c.id = e.contact_id
    WHERE e.type = 'PRODUCT_VIEWED' AND e.occurred_at BETWEEN ${f.from} AND ${f.to} AND c.is_test = false GROUP BY 1 ORDER BY n DESC LIMIT 15`);
}

export async function filterOptions() {
  const sources = await q<{ k: string }>(sql`SELECT DISTINCT COALESCE(first_utm_source, 'directo') AS k FROM contacts ORDER BY 1`);
  const campaigns = await q<{ k: string }>(sql`SELECT DISTINCT COALESCE(first_utm_campaign, '—') AS k FROM contacts ORDER BY 1`);
  return { sources: sources.map((s) => s.k), campaigns: campaigns.map((s) => s.k) };
}

// ---------------------------------------------------------------- MKT-15 · Sitio y contenido (cookies con consentimiento)

/** Solo visitantes que aceptaron analítica: es una muestra del tráfico, no el total (MKT-08 §2). Excluye contactos de prueba. */
export async function webMetrics(f: Filters, read: { seconds: number; scroll: number }) {
  const notTest = sql`(we.contact_id IS NULL OR NOT EXISTS (SELECT 1 FROM contacts ct WHERE ct.id = we.contact_id AND ct.is_test))`;
  const [tot] = await q<{ visitors: number; sessions: number; pageviews: number; identified: number }>(sql`
    SELECT count(DISTINCT we.visitor_id)::int AS visitors, count(DISTINCT we.session_id)::int AS sessions, count(*)::int AS pageviews,
      count(DISTINCT we.contact_id)::int AS identified
    FROM web_events we WHERE we.type = 'page_view' AND we.occurred_at BETWEEN ${f.from} AND ${f.to} AND ${notTest}`);
  const [nv] = await q<{ fresh: number; converted: number }>(sql`
    SELECT count(*) FILTER (WHERE v.first_seen_at BETWEEN ${f.from} AND ${f.to})::int AS fresh,
      count(*) FILTER (WHERE v.linked_at BETWEEN ${f.from} AND ${f.to} AND NOT COALESCE(c.is_test, false))::int AS converted
    FROM visitors v LEFT JOIN contacts c ON c.id = v.contact_id`);
  const [conv] = await q<{ days: number | null; sessions: number | null; n: number }>(sql`
    SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY (e.data->>'daysToConvert')::numeric) AS days,
      percentile_cont(0.5) WITHIN GROUP (ORDER BY (e.data->>'sessions')::numeric) AS sessions, count(*)::int AS n
    FROM events e JOIN contacts c ON c.id = e.contact_id
    WHERE e.type = 'WEB_HISTORY_LINKED' AND e.occurred_at BETWEEN ${f.from} AND ${f.to} AND c.is_test = false`);
  const landings = await q<{ k: string; n: number; conv: number }>(sql`
    WITH firsts AS (
      SELECT DISTINCT ON (we.session_id) we.session_id, we.path, we.visitor_id FROM web_events we
      WHERE we.type = 'page_view' AND we.occurred_at BETWEEN ${f.from} AND ${f.to} AND ${notTest} ORDER BY we.session_id, we.occurred_at)
    SELECT f.path AS k, count(*)::int AS n, count(*) FILTER (WHERE v.linked_at IS NOT NULL)::int AS conv
    FROM firsts f JOIN visitors v ON v.id = f.visitor_id GROUP BY 1 ORDER BY n DESC LIMIT 10`);
  const channelRows = await q<{ first_touch: { utms?: Record<string, string>; referrerHost?: string } | null; linked: boolean }>(sql`
    SELECT v.first_touch, (v.linked_at IS NOT NULL) AS linked FROM visitors v WHERE v.first_seen_at BETWEEN ${f.from} AND ${f.to}`);
  const assisted = await q<{ k: string; g: string; n: number }>(sql`
    SELECT we.path AS k, min(we.page_group) AS g, count(DISTINCT we.contact_id)::int AS n
    FROM web_events we JOIN contacts c ON c.id = we.contact_id
    WHERE we.type = 'page_view' AND c.is_test = false AND c.first_conversion_at BETWEEN ${f.from} AND ${f.to}
      AND we.occurred_at <= c.first_conversion_at AND we.data->>'kind' NOT IN ('conversion')
    GROUP BY 1 ORDER BY n DESC LIMIT 12`);
  const content = await q<{ k: string; title: string | null; views: number; reads: number; leads: number }>(sql`
    SELECT we.path AS k, max(we.title) AS title,
      count(*) FILTER (WHERE we.type = 'page_view')::int AS views,
      count(*) FILTER (WHERE we.type = 'page_engaged' AND (COALESCE(we.seconds, 0) >= ${read.seconds} OR COALESCE(we.scroll, 0) >= ${read.scroll}))::int AS reads,
      count(DISTINCT we.contact_id) FILTER (WHERE we.type = 'page_view' AND we.contact_id IS NOT NULL)::int AS leads
    FROM web_events we
    WHERE we.data->>'kind' = 'contenido' AND we.occurred_at BETWEEN ${f.from} AND ${f.to} AND ${notTest}
    GROUP BY 1 ORDER BY views DESC LIMIT 12`);
  const [signals] = await q<{ returning: number; intent: number; reads: number }>(sql`
    SELECT count(DISTINCT e.contact_id) FILTER (WHERE e.type = 'SITE_VISIT')::int AS returning,
      count(*) FILTER (WHERE e.type = 'HIGH_INTENT_PAGES')::int AS intent,
      count(*) FILTER (WHERE e.type = 'CONTENT_READ')::int AS reads
    FROM events e JOIN contacts c ON c.id = e.contact_id WHERE e.occurred_at BETWEEN ${f.from} AND ${f.to} AND c.is_test = false`);
  const fromDay = f.from.toISOString().slice(0, 10);
  const toDay = f.to.toISOString().slice(0, 10);
  const consent = await q<{ k: string; n: number }>(sql`SELECT decision AS k, sum(count)::int AS n FROM consent_stats WHERE day BETWEEN ${fromDay} AND ${toDay} GROUP BY 1`);
  return { totals: tot, fresh: n(nv?.fresh), converted: n(nv?.converted), conv, landings, channelRows, assisted, content, signals, consent };
}

/**
 * Demos de autoservicio (MKT-16 §11): solicitada ≠ otorgada ≠ iniciada ≠ oportunidad. Cada etapa se cuenta por la fecha
 * de su propio hito; la revisión manual mide horas hábiles desde la solicitud hasta la decisión (otorgar, guiada o rechazo).
 */
export async function trialMetrics(f: Filters, business: { start: string; end: string; sla: number }) {
  const base = sql`c.is_test = false`;
  const seg = f.segment ? sql` AND c.segment = ${f.segment}` : sql``;
  const [k] = await q<Record<string, number>>(sql`
    SELECT
      count(*) FILTER (WHERE t.created_at BETWEEN ${f.from} AND ${f.to})::int AS requested,
      count(*) FILTER (WHERE t.created_at BETWEEN ${f.from} AND ${f.to} AND t.decision IN ('A','B'))::int AS automatic,
      count(*) FILTER (WHERE t.created_at BETWEEN ${f.from} AND ${f.to} AND t.decision NOT IN ('A','B'))::int AS manual,
      count(*) FILTER (WHERE t.provisioned_at BETWEEN ${f.from} AND ${f.to})::int AS granted,
      count(*) FILTER (WHERE t.started_at BETWEEN ${f.from} AND ${f.to})::int AS started,
      count(*) FILTER (WHERE t.started_at BETWEEN ${f.from} AND ${f.to} AND jsonb_array_length(t.milestones) > 0)::int AS milestone,
      count(*) FILTER (WHERE t.status = 'CONVERTIDA' AND t.updated_at BETWEEN ${f.from} AND ${f.to})::int AS converted,
      count(*) FILTER (WHERE t.status = 'RECHAZADA' AND t.closed_at BETWEEN ${f.from} AND ${f.to})::int AS rejected,
      count(*) FILTER (WHERE t.status = 'GUIADA' AND t.closed_at BETWEEN ${f.from} AND ${f.to})::int AS guided,
      count(*) FILTER (WHERE t.status IN ('EN_REVISION','ERROR_PROVISION'))::int AS in_review_now,
      count(*) FILTER (WHERE t.status IN ('PROVISIONADA','ACTIVA','POR_VENCER'))::int AS live_now,
      count(*) FILTER (WHERE t.extensions > 0 AND t.created_at BETWEEN ${f.from} AND ${f.to})::int AS extended
    FROM trials t JOIN contacts c ON c.id = t.contact_id WHERE ${base}${seg}`);
  const byDecision = await q<{ k: string; n: number }>(sql`SELECT t.decision AS k, count(*)::int AS n FROM trials t JOIN contacts c ON c.id = t.contact_id WHERE ${base}${seg} AND t.created_at BETWEEN ${f.from} AND ${f.to} GROUP BY 1 ORDER BY n DESC`);
  const byProfile = await q<{ k: string; n: number }>(sql`SELECT COALESCE(t.profile, 'SIN_PERFIL') AS k, count(*)::int AS n FROM trials t JOIN contacts c ON c.id = t.contact_id WHERE ${base}${seg} AND t.created_at BETWEEN ${f.from} AND ${f.to} GROUP BY 1 ORDER BY n DESC`);
  const milestones = await q<{ k: string; n: number }>(sql`SELECT m AS k, count(*)::int AS n FROM trials t JOIN contacts c ON c.id = t.contact_id, jsonb_array_elements_text(t.milestones) m WHERE ${base}${seg} AND t.started_at BETWEEN ${f.from} AND ${f.to} GROUP BY 1 ORDER BY n DESC`);
  const reasons = await q<{ k: string; n: number }>(sql`SELECT r AS k, count(*)::int AS n FROM trials t JOIN contacts c ON c.id = t.contact_id, jsonb_array_elements_text(t.reasons) r WHERE ${base}${seg} AND t.decision NOT IN ('A','B') AND t.created_at BETWEEN ${f.from} AND ${f.to} GROUP BY 1 ORDER BY n DESC LIMIT 8`);
  const monthly = await q<{ m: string; requested: number; granted: number; started: number }>(sql`
    WITH x AS (
      SELECT date_trunc('month', t.created_at AT TIME ZONE 'America/Guayaquil') AS m, 1 AS r, 0 AS g, 0 AS s FROM trials t JOIN contacts c ON c.id = t.contact_id WHERE ${base}${seg} AND t.created_at BETWEEN ${f.from} AND ${f.to}
      UNION ALL SELECT date_trunc('month', t.provisioned_at AT TIME ZONE 'America/Guayaquil'), 0, 1, 0 FROM trials t JOIN contacts c ON c.id = t.contact_id WHERE ${base}${seg} AND t.provisioned_at BETWEEN ${f.from} AND ${f.to}
      UNION ALL SELECT date_trunc('month', t.started_at AT TIME ZONE 'America/Guayaquil'), 0, 0, 1 FROM trials t JOIN contacts c ON c.id = t.contact_id WHERE ${base}${seg} AND t.started_at BETWEEN ${f.from} AND ${f.to}
    ) SELECT to_char(m, 'YYYY-MM') AS m, sum(r)::int AS requested, sum(g)::int AS granted, sum(s)::int AS started FROM x GROUP BY 1 ORDER BY 1`);
  // Revisión manual: horas hábiles hasta la decisión humana.
  const decided = await q<{ created_at: Date; decided: Date }>(sql`
    SELECT t.created_at, COALESCE(t.provisioned_at, t.closed_at) AS decided FROM trials t JOIN contacts c ON c.id = t.contact_id
    WHERE ${base}${seg} AND t.decision NOT IN ('A','B') AND t.decided_by_id IS NOT NULL AND COALESCE(t.provisioned_at, t.closed_at) IS NOT NULL AND t.created_at BETWEEN ${f.from} AND ${f.to}`);
  const hours = decided.map((r) => businessHoursBetween(new Date(r.created_at), new Date(r.decided), business.start, business.end)).sort((a, b) => a - b);
  const median = hours.length ? (hours.length % 2 ? hours[(hours.length - 1) / 2] : (hours[hours.length / 2 - 1] + hours[hours.length / 2]) / 2) : null;
  const withinSla = hours.filter((h) => h <= business.sla).length;
  const kk = (key: string) => n(k?.[key]);
  return {
    requested: kk("requested"), automatic: kk("automatic"), manual: kk("manual"), granted: kk("granted"), started: kk("started"), milestone: kk("milestone"),
    converted: kk("converted"), rejected: kk("rejected"), guided: kk("guided"), inReviewNow: kk("in_review_now"), liveNow: kk("live_now"), extended: kk("extended"),
    byDecision, byProfile, milestones, reasons, monthly,
    reviewDecided: hours.length, reviewMedianHours: median, reviewSlaRate: hours.length ? withinSla / hours.length : null,
  };
}

/**
 * Origen de los leads por canal (entrega 7). Agrupa en JS con lib/origin.ts (misma regla que la ficha del contacto):
 * leads del periodo, MQL, demos, oportunidades, ganadas y su valor; y los artículos del blog que traen leads.
 */
export async function originMetrics(f: Filters) {
  const rows = await q<{ id: string; origin_channel: string | null; first_utm_source: string | null; first_utm_medium: string | null; first_utm_content: string | null; first_touch: Record<string, unknown> | null; v_touch: Record<string, unknown> | null; mql: boolean; demo: boolean; opps: number; won: number; won_usd: number }>(sql`
    SELECT c.id, c.origin_channel, c.first_utm_source, c.first_utm_medium, c.first_utm_content, c.first_touch,
      (SELECT v.first_touch FROM visitors v WHERE v.contact_id = c.id ORDER BY v.first_seen_at ASC LIMIT 1) AS v_touch,
      (c.mql_at IS NOT NULL) AS mql,
      EXISTS (SELECT 1 FROM handoffs h WHERE h.contact_id = c.id AND h.is_demo) AS demo,
      (SELECT count(*)::int FROM opportunities o WHERE o.contact_id = c.id) AS opps,
      (SELECT count(*)::int FROM opportunities o WHERE o.contact_id = c.id AND o.stage = 'GANADA') AS won,
      (SELECT COALESCE(sum(o.amount_usd), 0)::int FROM opportunities o WHERE o.contact_id = c.id AND o.stage = 'GANADA') AS won_usd
    FROM contacts c WHERE c.first_conversion_at BETWEEN ${f.from} AND ${f.to} AND ${inbound(f)}`);
  type Agg = { k: string; leads: number; mql: number; demos: number; opps: number; won: number; wonUsd: number };
  const empty = (k: string): Agg => ({ k, leads: 0, mql: 0, demos: 0, opps: 0, won: 0, wonUsd: 0 });
  const byChannel = new Map<string, Agg>();
  const byArticle = new Map<string, Agg>();
  for (const r of rows) {
    const o = originOf({ originChannel: r.origin_channel, firstUtmSource: r.first_utm_source, firstUtmMedium: r.first_utm_medium, firstUtmContent: r.first_utm_content, firstTouch: r.first_touch as never, visitorTouch: r.v_touch as never });
    const targets = [byChannel.get(o.channel) ?? byChannel.set(o.channel, empty(o.channel)).get(o.channel)!];
    if (o.article) targets.push(byArticle.get(o.article) ?? byArticle.set(o.article, empty(o.article)).get(o.article)!);
    for (const a of targets) {
      a.leads++;
      if (r.mql) a.mql++;
      if (r.demo) a.demos++;
      if (r.opps) a.opps++;
      if (r.won) a.won++;
      a.wonUsd += r.won_usd;
    }
  }
  const sort = (m: Map<string, Agg>) => [...m.values()].sort((a, b) => b.wonUsd - a.wonUsd || b.opps - a.opps || b.leads - a.leads);
  return { total: rows.length, channels: sort(byChannel), articles: sort(byArticle).slice(0, 15) };
}

/** Proyección de ventas (entrega 8): oportunidades abiertas y ganadas, con valor ponderado por mes de cierre probable. */
export async function salesForecast(now = new Date()) {
  const rows = await db.select({ stage: opportunities.stage, probability: opportunities.probability, amountUsd: opportunities.amountUsd, expectedCloseAt: opportunities.expectedCloseAt, closedAt: opportunities.closedAt, plan: opportunities.plan }).from(opportunities);
  const f = forecast(rows, now, 6);
  const byStage = Object.keys(STAGE_PROBABILITY).filter((s) => s !== "GANADA" && s !== "PERDIDA").map((s) => {
    const list = rows.filter((r) => r.stage === s);
    return { stage: s, n: list.length, amount: list.reduce((a, r) => a + (r.amountUsd ?? 0), 0), weighted: Math.round(list.reduce((a, r) => a + ((r.amountUsd ?? 0) * probabilityOf(r)) / 100, 0)) };
  });
  return { ...f, byStage };
}
