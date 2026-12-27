import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { accounts, contacts, opportunities, type OpportunityStage } from "@/db/schema";

type Opportunity = typeof opportunities.$inferSelect;
import { recordEvent } from "@/lib/engine/events";

/**
 * Efectos de un cambio de etapa (común a la pantalla de oportunidades y al asistente de IA):
 * evento OPPORTUNITY_STAGE_CHANGED, estado ABM de la cuenta y cliente al ganar.
 */
export async function applyStageChange(o: Pick<Opportunity, "id" | "stage" | "contactId" | "accountId">, stage: OpportunityStage, userId: string) {
  if (stage === o.stage) return;
  await recordEvent({ contactId: o.contactId, accountId: o.accountId, type: "OPPORTUNITY_STAGE_CHANGED", source: "user", userId, data: { from: o.stage, to: stage, opportunityId: o.id } });
  if (o.accountId && (stage === "PILOTO" || stage === "GANADA")) await db.update(accounts).set({ abmStatus: "PILOTO" }).where(eq(accounts.id, o.accountId));
  else if (o.accountId && stage !== "PERDIDA") await db.update(accounts).set({ abmStatus: "OPORTUNIDAD" }).where(eq(accounts.id, o.accountId));
  if (o.contactId && stage === "GANADA") await db.update(contacts).set({ lifecycle: "CUSTOMER" }).where(eq(contacts.id, o.contactId));
}
