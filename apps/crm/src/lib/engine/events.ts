import { and, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { contacts, events } from "@/db/schema";
import { getSetting } from "@/lib/settings";

export type RecordEventInput = {
  contactId?: string | null;
  accountId?: string | null;
  type: string;
  data?: Record<string, unknown>;
  source?: "site" | "email" | "user" | "engine" | "system";
  /** Clave para los topes por recurso o por correo (p. ej. id del recurso, token del correo). */
  key?: string;
  /** Idempotencia: el mismo evento no se registra dos veces (p. ej. requestId del sitio). */
  dedupeKey?: string;
  userId?: string | null;
  at?: Date;
  /** Fuerza 0 puntos (p. ej. DEMO_REQUESTED que viene del diagnóstico: los puntos ya están en el delta). */
  noPoints?: boolean;
  /** Puntos manuales (ajuste de un usuario autorizado). */
  manualPoints?: { engagement?: number; commercial?: number };
};

export type RecordedEvent = { id: string; type: string; engagementPoints: number; commercialPoints: number; meaningful: boolean; duplicate: boolean };

/**
 * Registra un evento normalizado (MKT-00 §10) y calcula sus puntos con los topes anti-inflado de MKT-04 §1.
 * Los puntos se guardan en el evento: el Lead Score se recalcula siempre sumando eventos (auditable y reproducible).
 */
export async function recordEvent(input: RecordEventInput): Promise<RecordedEvent> {
  const cfg = await getSetting("scoring");
  const rule = cfg.events[input.type];
  const at = input.at ?? new Date();
  let engagement = 0;
  let commercial = 0;

  if (input.manualPoints) {
    engagement = input.manualPoints.engagement ?? 0;
    commercial = input.manualPoints.commercial ?? 0;
  } else if (rule && input.contactId && !input.noPoints) {
    engagement = rule.engagement ?? 0;
    commercial = rule.commercial ?? 0;
    if (engagement || commercial) {
      const prior = await db
        .select({ data: events.data, occurredAt: events.occurredAt, engagementPoints: events.engagementPoints, commercialPoints: events.commercialPoints })
        .from(events)
        .where(and(eq(events.contactId, input.contactId), eq(events.type, input.type)));
      const awarded = prior.filter((p) => p.engagementPoints > 0 || p.commercialPoints > 0);
      if (rule.limit === "once" && awarded.length > 0) engagement = commercial = 0;
      if (rule.limit === "per_key" && input.key && awarded.some((p) => (p.data as Record<string, unknown> | null)?.key === input.key)) engagement = commercial = 0;
      if (rule.limit === "cooldown" && rule.cooldownDays) {
        const since = at.getTime() - rule.cooldownDays * 86_400_000;
        if (awarded.some((p) => p.occurredAt.getTime() > since)) engagement = commercial = 0;
      }
      if (rule.weeklyMax && engagement > 0) {
        const since = at.getTime() - 7 * 86_400_000;
        const week = awarded.filter((p) => p.occurredAt.getTime() > since).reduce((a, p) => a + p.engagementPoints, 0);
        engagement = Math.max(0, Math.min(engagement, rule.weeklyMax - week));
      }
    }
  }

  const meaningful = Boolean(rule?.meaningful);
  const values = {
    type: input.type,
    occurredAt: at,
    contactId: input.contactId ?? null,
    accountId: input.accountId ?? null,
    source: input.source ?? "system",
    data: { ...(input.data ?? {}), ...(input.key ? { key: input.key } : {}) },
    engagementPoints: engagement,
    commercialPoints: commercial,
    meaningful,
    dedupeKey: input.dedupeKey ?? null,
    userId: input.userId ?? null,
  };

  const inserted = await db.insert(events).values(values).onConflictDoNothing({ target: events.dedupeKey }).returning({ id: events.id });
  if (inserted.length === 0) {
    return { id: "", type: input.type, engagementPoints: 0, commercialPoints: 0, meaningful, duplicate: true };
  }
  if (input.contactId && meaningful) {
    await db
      .update(contacts)
      .set({ lastMeaningfulEngagementAt: sql`GREATEST(COALESCE(${contacts.lastMeaningfulEngagementAt}, ${at}), ${at})` })
      .where(eq(contacts.id, input.contactId));
  }
  if (input.contactId && rule?.intent) {
    await db.update(contacts).set({ commercialIntent: true }).where(eq(contacts.id, input.contactId));
  }
  return { id: inserted[0].id, type: input.type, engagementPoints: engagement, commercialPoints: commercial, meaningful, duplicate: false };
}

/** Suma de puntos de comportamiento del contacto. */
export async function eventPointTotals(contactId: string) {
  const [row] = await db
    .select({
      engagement: sql<number>`COALESCE(SUM(${events.engagementPoints}), 0)::int`,
      commercial: sql<number>`COALESCE(SUM(${events.commercialPoints}), 0)::int`,
    })
    .from(events)
    .where(eq(events.contactId, contactId));
  return row ?? { engagement: 0, commercial: 0 };
}

export async function hasEventSince(contactId: string, since: Date, meaningfulOnly = true) {
  const rows = await db
    .select({ id: events.id })
    .from(events)
    .where(and(eq(events.contactId, contactId), gte(events.occurredAt, since), meaningfulOnly ? eq(events.meaningful, true) : sql`true`))
    .limit(1);
  return rows.length > 0;
}
