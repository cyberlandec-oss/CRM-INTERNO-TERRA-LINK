"use server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { accounts, contacts, opportunities, type OpportunityStage } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { recordEvent } from "@/lib/engine/events";
import { afterChange } from "@/lib/engine/lifecycle";
import { LOSS_REASONS, MISSING_FEATURES, STAGE_LABEL } from "@/lib/options";
import { parseLocalDateTime } from "@/lib/time/business";
import { audit } from "@/lib/util/audit";
import { back, int, opt, s } from "@/lib/util/form";

export async function updateOpportunityAction(id: string, fd: FormData) {
  const user = await requireUser(["COMERCIAL"]);
  const [o] = await db.select().from(opportunities).where(eq(opportunities.id, id));
  if (!o) back("/oportunidades", { error: "Oportunidad inexistente." });
  const stage = s(fd, "stage") as OpportunityStage;
  if (!(stage in STAGE_LABEL)) back(`/oportunidades?abrir=${id}`, { error: "Etapa inválida." });
  const lossReason = opt(fd, "lossReason");
  if (stage === "PERDIDA" && !LOSS_REASONS.some((r) => r.value === lossReason)) back(`/oportunidades?abrir=${id}`, { error: "Indique el motivo de pérdida." });
  const nextStepAt = parseLocalDateTime(`${s(fd, "nextStepAt")}T09:00`) ?? o.nextStepAt;
  const missing = fd.getAll("missingFeatures").map(String).filter((v) => MISSING_FEATURES.some((f) => f.value === v));
  const closed = stage === "GANADA" || stage === "PERDIDA";
  const expectedCloseAt = s(fd, "expectedCloseAt") ? parseLocalDateTime(`${s(fd, "expectedCloseAt")}T12:00`) : null;
  const probRaw = s(fd, "probability");
  const probability = probRaw === "" ? null : Math.min(100, Math.max(0, Math.round(Number(probRaw))));
  if (probRaw !== "" && !Number.isFinite(Number(probRaw))) back(`/oportunidades?abrir=${id}`, { error: "La probabilidad va de 0 a 100." });
  if (!closed && (int(fd, "amountUsd") ?? 0) > 0 && !expectedCloseAt) back(`/oportunidades?abrir=${id}`, { error: "Con un valor estimado, indique también la fecha probable de cierre para proyectar ventas." });
  await db.update(opportunities).set({
    name: s(fd, "name") || o.name,
    stage,
    plan: opt(fd, "plan"),
    amountUsd: int(fd, "amountUsd"),
    expectedCloseAt,
    probability,
    nextStep: s(fd, "nextStep") || o.nextStep,
    nextStepAt,
    lossReason: stage === "PERDIDA" ? lossReason : null,
    missingFeatures: missing,
    ownerId: opt(fd, "ownerId") ?? o.ownerId,
    closedAt: closed ? o.closedAt ?? new Date() : null,
  }).where(eq(opportunities.id, id));
  if (stage !== o.stage) {
    await recordEvent({ contactId: o.contactId, accountId: o.accountId, type: "OPPORTUNITY_STAGE_CHANGED", source: "user", userId: user.id, data: { from: o.stage, to: stage, opportunityId: id } });
    if (o.accountId && (stage === "PILOTO" || stage === "GANADA")) await db.update(accounts).set({ abmStatus: "PILOTO" }).where(eq(accounts.id, o.accountId));
    else if (o.accountId && stage !== "PERDIDA") await db.update(accounts).set({ abmStatus: "OPORTUNIDAD" }).where(eq(accounts.id, o.accountId));
    if (o.contactId && stage === "GANADA") await db.update(contacts).set({ lifecycle: "CUSTOMER" }).where(eq(contacts.id, o.contactId));
  }
  await audit("opportunity.update", { userId: user.id, entityType: "opportunity", entityId: id, detail: { stage, amountUsd: int(fd, "amountUsd"), expectedCloseAt: expectedCloseAt?.toISOString() ?? null, probability } });
  if (o.contactId) await afterChange(o.contactId);
  back(`/oportunidades?abrir=${id}`, { ok: "Oportunidad actualizada." });
}
