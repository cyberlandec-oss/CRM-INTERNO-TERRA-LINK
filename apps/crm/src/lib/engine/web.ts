import { and, asc, desc, eq, gte, inArray, isNotNull, isNull, lt, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { consentStats, contacts, handoffs, visitors, webEvents, type WebTouch } from "@/db/schema";
import { getSetting } from "@/lib/settings";
import { channelOf, classifyPath, isHighIntent, normalizePath, parseRules, referrerHost } from "@/lib/web/config";
import { recordEvent } from "./events";
import { ingestSiteEvent } from "./ingest";
import { afterChange } from "./lifecycle";
import { notify } from "./notify";

/**
 * MKT-15 · Actividad en el sitio a partir de la cookie agrodevec_vid (solo con consentimiento de analítica).
 * Antes del formulario: visitante anónimo (sin datos personales). Al confirmar un formulario el visitante se une
 * al contacto y su recorrido previo queda en la ficha. Después, cada visita alimenta las señales del plan:
 * producto → PRODUCT_VIEWED (+3 cada 7 días, MKT-04), vuelta al sitio → engagement significativo (reactiva WF-06),
 * lectura de contenido → interés por tema, páginas de alta intención → aviso al responsable (sin puntos).
 */
export const VISITOR_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const dayEc = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guayaquil", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

export type WebInput = {
  visitorId: string;
  contactId?: string | null;
  sessionId: string;
  type: "page_view" | "page_engaged" | "cta";
  path: string;
  title?: string;
  referrer?: string;
  utms?: Record<string, string>;
  seconds?: number;
  scroll?: number;
  device?: string;
  event?: string; // cta: evento del sitio (DIAGNOSIS_STARTED, WHATSAPP_CLICKED, CTA_CLICKED…)
  ctaId?: string;
};

function cleanUtms(raw: unknown): Record<string, string> | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const out: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content"]) {
    const v = (raw as Record<string, unknown>)[k];
    if (typeof v === "string" && v) out[k] = v.slice(0, 120).toLowerCase();
  }
  return Object.keys(out).length ? out : undefined;
}

export async function ingestWeb(input: WebInput): Promise<{ ok: boolean; error?: string }> {
  const cfg = await getSetting("web");
  if (!cfg.enabled) return { ok: true };
  if (!VISITOR_ID.test(input.visitorId)) return { ok: false, error: "invalid_visitor" };
  if (!["page_view", "page_engaged", "cta"].includes(input.type)) return { ok: false, error: "invalid_type" };
  const general = await getSetting("general");
  let ownHost = "";
  try { ownHost = new URL(general.siteUrl).hostname; } catch { /* */ }
  const path = normalizePath(input.path);
  const { group, kind } = classifyPath(path, parseRules(cfg.rules));
  const utms = cleanUtms(input.utms);
  const ref = referrerHost(input.referrer, [ownHost, "localhost"]);
  const sessionId = str(input.sessionId, 80) || "sin-sesion";
  const now = new Date();
  const device = input.device === "movil" || input.device === "escritorio" ? input.device : null;

  const firstTouch: WebTouch = { utms, referrerHost: ref ?? undefined, landing: path, at: now.toISOString() };
  await db.insert(visitors).values({ id: input.visitorId, firstTouch, device }).onConflictDoNothing();
  let [visitor] = await db.select().from(visitors).where(eq(visitors.id, input.visitorId));
  if (!visitor) return { ok: false, error: "visitor" };

  // La cookie del formulario (agrodevec_cid) manda: une el visitante si aún no lo estaba, o lo reasigna (equipo compartido).
  if (input.contactId && visitor.contactId !== input.contactId) {
    const [exists] = await db.select({ id: contacts.id }).from(contacts).where(eq(contacts.id, input.contactId));
    if (exists) {
      if (!visitor.contactId) await linkVisitor(visitor.id, input.contactId);
      else await db.update(visitors).set({ contactId: input.contactId, linkedAt: now }).where(eq(visitors.id, visitor.id));
      [visitor] = await db.select().from(visitors).where(eq(visitors.id, input.visitorId));
    }
  }
  const contactId = visitor.contactId;

  const isView = input.type === "page_view";
  const newSession = isView
    ? !(await db.select({ id: webEvents.id }).from(webEvents).where(and(eq(webEvents.visitorId, visitor.id), eq(webEvents.sessionId, sessionId))).limit(1)).length
    : false;
  const seconds = Number.isFinite(input.seconds) ? Math.max(0, Math.min(7200, Math.round(input.seconds!))) : null;
  const scroll = Number.isFinite(input.scroll) ? Math.max(0, Math.min(100, Math.round(input.scroll!))) : null;
  await db.insert(webEvents).values({
    visitorId: visitor.id, contactId, sessionId, type: input.type, path, pageGroup: group, title: str(input.title, 160) || null,
    referrerHost: newSession ? ref : null, utms: newSession ? utms ?? null : null, seconds, scroll,
    data: input.type === "cta" ? { event: str(input.event, 60), cta_id: str(input.ctaId, 120), kind } : { kind },
    occurredAt: now,
  });
  await db.update(visitors).set({
    lastSeenAt: now,
    pageviews: sql`${visitors.pageviews} + ${isView ? 1 : 0}`,
    sessions: sql`${visitors.sessions} + ${newSession ? 1 : 0}`,
    ...(device ? { device } : {}),
  }).where(eq(visitors.id, visitor.id));

  if (!contactId) return { ok: true };

  // ---- Contacto identificado: resumen y señales del plan
  await db.update(contacts).set({
    webFirstSeenAt: sql`LEAST(COALESCE(${contacts.webFirstSeenAt}, ${now}), ${now})`,
    webLastSeenAt: now,
    webPageviews: sql`${contacts.webPageviews} + ${isView ? 1 : 0}`,
    webSessions: sql`${contacts.webSessions} + ${newSession ? 1 : 0}`,
  }).where(eq(contacts.id, contactId));
  const [c] = await db.select({ id: contacts.id, accountId: contacts.accountId, ownerId: contacts.ownerId, company: contacts.company, firstName: contacts.firstName, lastName: contacts.lastName }).from(contacts).where(eq(contacts.id, contactId));
  if (!c) return { ok: true };
  let meaningful = false;
  const who = `${c.firstName} ${c.lastName}${c.company ? ` · ${c.company}` : ""}`;

  if (isView) {
    const visit = await recordEvent({ contactId, accountId: c.accountId, type: "SITE_VISIT", source: "site", dedupeKey: `site:${contactId}:${dayEc(now)}`, data: { page: path, group } });
    meaningful ||= !visit.duplicate && visit.meaningful;
    if (kind === "producto") {
      const pv = await recordEvent({ contactId, accountId: c.accountId, type: "PRODUCT_VIEWED", source: "site", data: { page: path, group, via: "cookie" } });
      meaningful ||= pv.meaningful;
    }
    if (isHighIntent(path, cfg.highIntent)) {
      const since = new Date(now.getTime() - 7 * 86_400_000);
      const rows = await db.select({ at: webEvents.occurredAt, path: webEvents.path }).from(webEvents)
        .where(and(eq(webEvents.contactId, contactId), eq(webEvents.type, "page_view"), gte(webEvents.occurredAt, since)));
      const hits = rows.filter((r) => isHighIntent(r.path, cfg.highIntent));
      const days = new Set(hits.map((r) => dayEc(r.at)));
      if (days.size >= 2) {
        const bucket = Math.floor(now.getTime() / (14 * 86_400_000)); // como máximo un aviso cada 14 días
        const hi = await recordEvent({ contactId, accountId: c.accountId, type: "HIGH_INTENT_PAGES", source: "site", dedupeKey: `hi:${contactId}:${bucket}`, data: { pages: Array.from(new Set(hits.map((h) => h.path))), days: days.size } });
        if (!hi.duplicate) {
          meaningful = true;
          await notify({ kind: "interes_web", title: `Interés alto en el sitio · ${who}`, body: `Visitó páginas de alta intención en ${days.size} días distintos esta semana (${Array.from(new Set(hits.map((h) => h.path))).join(", ")}). Buen momento para un contacto personal.`, href: `/contactos/${contactId}`, userIds: c.ownerId ? [c.ownerId] : undefined, dedupeKey: `interes_web:${contactId}:${bucket}` });
        }
      }
    }
    if (cfg.alertReturningHandoff && newSession) {
      const [open] = await db.select({ id: handoffs.id, ownerId: handoffs.ownerId }).from(handoffs)
        .where(and(eq(handoffs.contactId, contactId), eq(handoffs.status, "SOLICITADA"), isNull(handoffs.firstContactAt))).limit(1);
      if (open) await notify({ kind: "en_el_sitio", title: `Está en el sitio ahora · ${who}`, body: `Pidió una demo o escribió y aún no tiene primer contacto. Ahora está viendo: ${group} (${path}).`, href: `/demos/${open.id}`, userIds: open.ownerId ? [open.ownerId] : undefined, dedupeKey: `en_sitio:${open.id}:${dayEc(now)}` });
    }
  } else if (input.type === "page_engaged") {
    if (kind === "contenido" && ((seconds ?? 0) >= cfg.readSeconds || (scroll ?? 0) >= cfg.readScroll)) {
      const read = await recordEvent({ contactId, accountId: c.accountId, type: "CONTENT_READ", source: "site", dedupeKey: `read:${contactId}:${path}`, data: { page: path, group, title: str(input.title, 160), seconds, scroll } });
      meaningful ||= !read.duplicate && read.meaningful;
    }
  } else if (input.type === "cta" && input.event) {
    // Señales que el plan ya puntúa (MKT-04): se reutiliza el mapeo existente
    if (["DIAGNOSIS_STARTED", "WHATSAPP_CLICKED"].includes(input.event)) await ingestSiteEvent(contactId, input.event, { page: path, cta_id: input.ctaId });
  }
  if (meaningful) await afterChange(contactId, { meaningful: true });
  return { ok: true };
}

/**
 * Une un visitante a su contacto al confirmar un formulario (o al leer la cookie agrodevec_cid).
 * - Pasa sus páginas al contacto y recalcula el resumen web.
 * - Completa el primer toque si el formulario llegó sin UTM pero la primera visita sí los tenía (atribución entre sesiones).
 * - Si vio páginas de producto en los 7 días previos, registra un PRODUCT_VIEWED (respeta el tope del plan).
 */
export async function linkVisitor(visitorId: string, contactId: string): Promise<void> {
  if (!VISITOR_ID.test(visitorId)) return;
  const [v] = await db.select().from(visitors).where(eq(visitors.id, visitorId));
  if (!v) return;
  const [c] = await db.select().from(contacts).where(eq(contacts.id, contactId));
  if (!c) return;
  const now = new Date();
  await db.update(visitors).set({ contactId, linkedAt: v.linkedAt ?? now }).where(eq(visitors.id, visitorId));
  await db.update(webEvents).set({ contactId }).where(and(eq(webEvents.visitorId, visitorId), isNull(webEvents.contactId)));
  await refreshContactWeb(contactId);

  const conversionAt = c.firstConversionAt ?? now;
  const ft = v.firstTouch;
  const contactHasUtm = Boolean(c.firstTouch?.utms && Object.keys(c.firstTouch.utms).length);
  if (ft && !contactHasUtm && v.firstSeenAt.getTime() <= conversionAt.getTime() + 60_000 && (ft.utms || ft.referrerHost)) {
    await db.update(contacts).set({
      firstTouch: { utms: ft.utms ?? {}, page: ft.landing, at: ft.at, section: ft.referrerHost ? `referido:${ft.referrerHost}` : undefined },
      firstUtmSource: c.firstUtmSource ?? (ft.utms?.utm_source ?? channelOf(ft)),
      firstUtmMedium: c.firstUtmMedium ?? ft.utms?.utm_medium ?? null,
      firstUtmCampaign: c.firstUtmCampaign ?? ft.utms?.utm_campaign ?? null,
      firstUtmContent: c.firstUtmContent ?? ft.utms?.utm_content ?? null,
    }).where(eq(contacts.id, contactId));
  }

  const before = await db.select().from(webEvents).where(and(eq(webEvents.visitorId, visitorId), lte(webEvents.occurredAt, conversionAt))).orderBy(asc(webEvents.occurredAt));
  const views = before.filter((e) => e.type === "page_view");
  const groups = new Map<string, number>();
  for (const e of views) groups.set(e.pageGroup, (groups.get(e.pageGroup) ?? 0) + 1);
  const summary = {
    sessions: new Set(views.map((e) => e.sessionId)).size,
    pageviews: views.length,
    firstSeenAt: v.firstSeenAt.toISOString(),
    daysToConvert: Math.max(0, Math.round((conversionAt.getTime() - v.firstSeenAt.getTime()) / 86_400_000)),
    channel: channelOf(ft),
    topPages: Array.from(groups.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([g, n]) => `${g} (${n})`),
  };
  await recordEvent({ contactId, accountId: c.accountId, type: "WEB_HISTORY_LINKED", source: "site", dedupeKey: `link:${visitorId}:${contactId}`, data: summary });

  const weekAgo = conversionAt.getTime() - 7 * 86_400_000;
  const productViews = views.filter((e) => (e.data as { kind?: string } | null)?.kind === "producto" && e.occurredAt.getTime() >= weekAgo);
  if (productViews.length) {
    const last = productViews[productViews.length - 1];
    await recordEvent({ contactId, accountId: c.accountId, type: "PRODUCT_VIEWED", source: "site", at: last.occurredAt, dedupeKey: `pv_prev:${visitorId}:${contactId}`, data: { page: last.path, group: last.pageGroup, via: "recorrido previo" } });
    await afterChange(contactId, { meaningful: true });
  }
}

/** Recalcula el resumen web del contacto desde todos sus visitantes (puede usar varios equipos). */
export async function refreshContactWeb(contactId: string) {
  const [agg] = await db.select({
    first: sql<Date | null>`min(${webEvents.occurredAt})`,
    last: sql<Date | null>`max(${webEvents.occurredAt})`,
    views: sql<number>`count(*) FILTER (WHERE ${webEvents.type} = 'page_view')::int`,
    sessions: sql<number>`count(DISTINCT ${webEvents.sessionId}) FILTER (WHERE ${webEvents.type} = 'page_view')::int`,
  }).from(webEvents).where(eq(webEvents.contactId, contactId));
  await db.update(contacts).set({
    webFirstSeenAt: agg?.first ? new Date(agg.first) : null,
    webLastSeenAt: agg?.last ? new Date(agg.last) : null,
    webPageviews: agg?.views ?? 0,
    webSessions: agg?.sessions ?? 0,
  }).where(eq(contacts.id, contactId));
}

/** La persona retiró el consentimiento de analítica: se borra el visitante y todas sus páginas. */
export async function forgetVisitor(visitorId: string): Promise<boolean> {
  if (!VISITOR_ID.test(visitorId)) return false;
  const [v] = await db.select({ contactId: visitors.contactId }).from(visitors).where(eq(visitors.id, visitorId));
  if (!v) return false;
  await db.delete(visitors).where(eq(visitors.id, visitorId)); // web_events en cascada
  if (v.contactId) await refreshContactWeb(v.contactId);
  return true;
}

export const CONSENT_DECISIONS = ["todas", "rechazo", "personalizado", "revocado"] as const;
export async function recordConsentDecision(decision: string) {
  if (!(CONSENT_DECISIONS as readonly string[]).includes(decision)) return false;
  await db.insert(consentStats).values({ day: dayEc(), decision, count: 1 })
    .onConflictDoUpdate({ target: [consentStats.day, consentStats.decision], set: { count: sql`${consentStats.count} + 1` } });
  return true;
}

/** Retención (LOPDP) con los plazos de Configuración → Sitio web. */
export async function purgeWeb(): Promise<number> {
  const cfg = await getSetting("web");
  const now = Date.now();
  const anonEvents = await db.delete(webEvents).where(and(isNull(webEvents.contactId), lt(webEvents.occurredAt, new Date(now - cfg.anonymousEventsDays * 86_400_000)))).returning({ id: webEvents.id });
  const contactEvents = await db.delete(webEvents).where(and(isNotNull(webEvents.contactId), lt(webEvents.occurredAt, new Date(now - cfg.contactEventsDays * 86_400_000)))).returning({ id: webEvents.id });
  const anonVisitors = await db.delete(visitors).where(and(isNull(visitors.contactId), lt(visitors.lastSeenAt, new Date(now - cfg.anonymousVisitorDays * 86_400_000)))).returning({ id: visitors.id });
  return anonEvents.length + contactEvents.length + anonVisitors.length;
}

/** Datos de la ficha del contacto: resumen, recorrido antes de convertir, páginas más vistas y últimas visitas. */
export async function contactWebSummary(contactId: string, firstConversionAt: Date | null) {
  const vs = await db.select().from(visitors).where(eq(visitors.contactId, contactId)).orderBy(asc(visitors.firstSeenAt));
  if (!vs.length) return null;
  const all = await db.select().from(webEvents).where(eq(webEvents.contactId, contactId)).orderBy(desc(webEvents.occurredAt)).limit(400);
  const views = all.filter((e) => e.type === "page_view");
  const groups = new Map<string, number>();
  for (const e of views) groups.set(e.pageGroup, (groups.get(e.pageGroup) ?? 0) + 1);
  const conv = firstConversionAt?.getTime() ?? Infinity;
  const pre = views.filter((e) => e.occurredAt.getTime() <= conv);
  const reads = all.filter((e) => e.type === "page_engaged" && (e.data as { kind?: string } | null)?.kind === "contenido");
  const first = vs[0];
  return {
    visitors: vs.length,
    devices: Array.from(new Set(vs.map((v) => v.device).filter(Boolean))) as string[],
    firstTouch: first.firstTouch,
    channel: channelOf(first.firstTouch),
    firstSeenAt: first.firstSeenAt,
    preSessions: new Set(pre.map((e) => e.sessionId)).size,
    prePageviews: pre.length,
    daysToConvert: firstConversionAt ? Math.max(0, Math.round((firstConversionAt.getTime() - first.firstSeenAt.getTime()) / 86_400_000)) : null,
    topGroups: Array.from(groups.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6),
    reads: reads.slice(0, 10).map((e) => ({ path: e.path, title: e.title, seconds: e.seconds, scroll: e.scroll, at: e.occurredAt })),
    recent: views.slice(0, 15).map((e) => ({ path: e.path, group: e.pageGroup, at: e.occurredAt, pre: e.occurredAt.getTime() <= conv })),
  };
}

/** Actividad web de la cuenta (todas sus personas) en los últimos N días. */
export async function accountWebSummary(accountId: string, days = 30) {
  const since = new Date(Date.now() - days * 86_400_000);
  const ids = (await db.select({ id: contacts.id }).from(contacts).where(eq(contacts.accountId, accountId))).map((r) => r.id);
  if (!ids.length) return null;
  const rows = await db.select({ contactId: webEvents.contactId, group: webEvents.pageGroup, at: webEvents.occurredAt, session: webEvents.sessionId })
    .from(webEvents).where(and(inArray(webEvents.contactId, ids), eq(webEvents.type, "page_view"), gte(webEvents.occurredAt, since)));
  const groups = new Map<string, number>();
  for (const r of rows) groups.set(r.group, (groups.get(r.group) ?? 0) + 1);
  return {
    days,
    people: new Set(rows.map((r) => r.contactId)).size,
    sessions: new Set(rows.map((r) => r.session)).size,
    pageviews: rows.length,
    lastAt: rows.reduce<Date | null>((m, r) => (!m || r.at > m ? r.at : m), null),
    topGroups: Array.from(groups.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5),
  };
}
