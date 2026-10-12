import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { accounts, contacts, diagnoses } from "@/db/schema";
import { combineLeadScore, formFit, isIcp } from "@/lib/scoring/config";
import { getSetting } from "@/lib/settings";
import { recomputeAccount } from "./accounts";
import { eventPointTotals, recordEvent } from "./events";
import { createHandoff, findOpenHandoff } from "./handoff";
import { notify } from "./notify";
import { reactivateIfNeeded, syncWorkflows } from "./workflows";

/**
 * Recalcula el Lead Score (Fit ≤40 + Engagement ≤40 + Comercial ≤20) desde el formulario, el último diagnóstico y los
 * eventos, y aplica las transiciones de ciclo de vida: MQL = score ≥ 70 + ICP · SQL = ICP + intención comercial
 * (85 puntos no implican SQL). Sin score decay en V1.0 (MKT-00 §6).
 */
export async function recomputeContact(contactId: string) {
  const cfg = await getSetting("scoring");
  const [c] = await db.select().from(contacts).where(eq(contacts.id, contactId));
  if (!c) return null;
  const [acc] = c.accountId ? await db.select({ isEnterprise: accounts.isEnterprise }).from(accounts).where(eq(accounts.id, c.accountId)) : [];
  const [diag] = await db.select({ fit: diagnoses.fitDelta, commercial: diagnoses.commercialDelta }).from(diagnoses).where(eq(diagnoses.contactId, contactId)).orderBy(desc(diagnoses.createdAt)).limit(1);
  const fit = formFit(c, cfg);
  const totals = await eventPointTotals(contactId);
  const score = combineLeadScore({ fitForm: fit.total, fitDiag: diag?.fit ?? 0, engagement: totals.engagement, commercialEvents: totals.commercial, commercialDiag: diag?.commercial ?? 0 }, cfg);
  const icpValid = isIcp(c.companyType, Boolean(acc?.isEnterprise), cfg);
  const segment = acc?.isEnterprise ? "enterprise" : c.segment;

  const [updated] = await db
    .update(contacts)
    .set({ scoreFitForm: fit.total, scoreFitDiag: diag?.fit ?? 0, scoreFit: score.fit, scoreEngagement: score.engagement, scoreCommercial: score.commercial, leadScore: score.total, icpValid, segment })
    .where(eq(contacts.id, contactId))
    .returning();
  return { contact: updated, fitParts: fit.parts };
}

/** Punto único tras cualquier cambio: re-scoring → transiciones → workflows → cuenta. */
export async function afterChange(contactId: string, opts: { meaningful?: boolean; userId?: string | null } = {}) {
  const cfg = await getSetting("scoring");
  if (opts.meaningful) await reactivateIfNeeded(contactId);
  const result = await recomputeContact(contactId);
  if (!result) return null;
  let c = result.contact;
  const now = new Date();
  if (c.accountId) await recomputeAccount(c.accountId); // la ficha de handoff necesita el Account Score vigente

  if (c.lifecycle === "LEAD" && c.icpValid && c.leadScore >= cfg.thresholds.mql) {
    [c] = await db.update(contacts).set({ lifecycle: "MQL", mqlAt: now }).where(eq(contacts.id, c.id)).returning();
    await recordEvent({ contactId: c.id, accountId: c.accountId, type: "MQL_REACHED", source: "engine", dedupeKey: `mql:${c.id}`, data: { leadScore: c.leadScore } });
    await notify({ kind: "mql", title: `Nuevo MQL · ${c.company ?? c.email}`, body: `${c.firstName} ${c.lastName} alcanzó ${c.leadScore} puntos (Fit ${c.scoreFit} · Engagement ${c.scoreEngagement} · Comercial ${c.scoreCommercial}).`, href: `/contactos/${c.id}`, dedupeKey: `mql:${c.id}` });
  }

  if ((c.lifecycle === "LEAD" || c.lifecycle === "MQL") && c.icpValid && c.commercialIntent && c.leadScore >= cfg.thresholds.sqlMinScore) {
    [c] = await db.update(contacts).set({ lifecycle: "SQL", sqlAt: now, mqlAt: c.mqlAt ?? now }).where(eq(contacts.id, c.id)).returning();
    await recordEvent({ contactId: c.id, accountId: c.accountId, type: "SQL_REACHED", source: "engine", dedupeKey: `sql:${c.id}`, data: { leadScore: c.leadScore } });
    if (!(await findOpenHandoff(c.id))) await createHandoff(c, "sql", { sendConfirmation: false });
  }

  await syncWorkflows(c.id);
  if (c.accountId) await recomputeAccount(c.accountId);
  return c;
}
