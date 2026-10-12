import { and, desc, eq, ilike, isNull, max, sql } from "drizzle-orm";
import { db } from "@/db";
import { accounts, activities, contacts, diagnoses } from "@/db/schema";
import { accountScoreFromCriteria } from "@/lib/scoring/config";
import { KEY_ROLES } from "@/lib/options";

const ACCOUNT_SEGMENT_BY_TYPE: Record<string, string> = {
  exportador: "exportador",
  procesador: "procesador",
  acopiador: "acopiador",
  cooperativa: "cooperativa",
  productor: "otro",
  importador: "comprador_ue",
  fabricante: "fabricante",
  otro: "otro",
};

export function emailDomain(email: string) {
  return email.split("@")[1]?.toLowerCase() ?? "";
}

/**
 * WF-01: asocia el contacto a una cuenta. Con correo corporativo, por dominio; con correo gratuito, por nombre exacto
 * de la empresa. Si no existe, crea la cuenta (Lead y Account son unidades distintas: la cuenta no suma leads).
 */
export async function associateAccount(opts: { email: string; freeEmail: boolean; company: string; companyType?: string | null; country?: string }) {
  const domain = opts.freeEmail ? null : emailDomain(opts.email);
  if (domain) {
    const [byDomain] = await db.select().from(accounts).where(eq(accounts.domain, domain));
    if (byDomain) return { account: byDomain, created: false };
  }
  const name = opts.company.trim();
  if (name) {
    const [byName] = await db.select().from(accounts).where(ilike(accounts.name, name.replace(/[%_]/g, "\\$&"))).orderBy(desc(accounts.accountScore)).limit(1);
    if (byName) {
      if (domain && !byName.domain) {
        await db.update(accounts).set({ domain }).where(and(eq(accounts.id, byName.id), isNull(accounts.domain)));
      }
      return { account: byName, created: false };
    }
  }
  const [created] = await db
    .insert(accounts)
    .values({ name: name || domain || opts.email, domain, segment: ACCOUNT_SEGMENT_BY_TYPE[opts.companyType ?? ""] ?? "otro", country: opts.country ?? "Ecuador", source: "inbound" })
    .onConflictDoNothing({ target: accounts.domain })
    .returning();
  if (created) return { account: created, created: true };
  const [existing] = await db.select().from(accounts).where(eq(accounts.domain, domain!));
  return { account: existing, created: false };
}

/** Recalcula Account Score, cobertura del buying committee y Account Engagement (MKT-07 hoja «Cobertura»). */
export async function recomputeAccount(accountId: string) {
  const [acc] = await db.select().from(accounts).where(eq(accounts.id, accountId));
  if (!acc) return null;

  // Aportes del diagnóstico: el más reciente de cualquier contacto de la cuenta
  const [diag] = await db
    .select({ r: diagnoses.accountRelevance, s: diagnoses.accountScale, e: diagnoses.accountExposure, st: diagnoses.accountStrategic })
    .from(diagnoses)
    .innerJoin(contacts, eq(contacts.id, diagnoses.contactId))
    .where(eq(contacts.accountId, accountId))
    .orderBy(desc(diagnoses.createdAt))
    .limit(1);
  const d = diag ? { relevance: diag.r, scale: diag.s, exposure: diag.e, strategic: diag.st } : { relevance: acc.diagRelevance, scale: acc.diagScale, exposure: acc.diagExposure, strategic: acc.diagStrategic };
  const score = accountScoreFromCriteria(acc.criteria, d);

  const people = await db
    .select({ role: contacts.buyingRole, manual: contacts.contactEngagement, last: contacts.lastMeaningfulEngagementAt, eng: contacts.scoreEngagement })
    .from(contacts)
    .where(eq(contacts.accountId, accountId));
  const roles = new Set(people.map((p) => p.role).filter(Boolean));
  const covered = KEY_ROLES.filter((r) => roles.has(r)).length;
  const coverage = covered / KEY_ROLES.length;
  const recent = Date.now() - 30 * 86_400_000;
  const engaged = people.filter((p) => {
    if (p.manual) return p.manual === "Alto" || p.manual === "Medio";
    return p.eng >= 20 || (p.last && p.last.getTime() > recent);
  }).length;
  const engagementLevel = engaged >= 2 && coverage >= 0.6 ? "Alto" : engaged >= 1 ? "Medio" : "Bajo";

  const [act] = await db.select({ at: max(activities.at) }).from(activities).where(eq(activities.accountId, accountId));
  const lastPeople = people.reduce<Date | null>((m, p) => (p.last && (!m || p.last > m) ? p.last : m), null);
  const lastActivityAt = [act?.at ?? null, lastPeople].filter(Boolean).sort((a, b) => b!.getTime() - a!.getTime())[0] ?? null;

  const [updated] = await db
    .update(accounts)
    .set({
      diagRelevance: d.relevance,
      diagScale: d.scale,
      diagExposure: d.exposure,
      diagStrategic: d.strategic,
      scoreRelevance: score.relevance,
      scoreScale: score.scale,
      scoreExposure: score.exposure,
      scoreStrategic: score.strategic,
      accountScore: score.total,
      missingCriteria: score.missing,
      coverage,
      engagementLevel,
      lastActivityAt,
    })
    .where(eq(accounts.id, accountId))
    .returning();
  return updated;
}

export async function accountContactsCount(accountId: string) {
  const [r] = await db.select({ n: sql<number>`count(*)::int` }).from(contacts).where(eq(contacts.accountId, accountId));
  return r?.n ?? 0;
}
