import { and, eq, gte, inArray, ne, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { contacts, type CampaignAudience } from "@/db/schema";

/** Audiencia de una campaña: siempre con opt-in, sin suprimidos ni rebotes (MKT-00 §9). */
export async function audienceContacts(a: CampaignAudience) {
  const conds: SQL[] = [eq(contacts.marketingOptIn, true), eq(contacts.suppressed, false), eq(contacts.bounced, false), ne(contacts.engagementStatus, "INACTIVE")];
  if (!a.includeSoloRecursos) conds.push(eq(contacts.contentPreference, "todo"));
  if (a.segments?.length) conds.push(inArray(contacts.segment, a.segments));
  if (a.lifecycles?.length) conds.push(inArray(contacts.lifecycle, a.lifecycles as ("LEAD" | "MQL")[]));
  if (a.minScore) conds.push(gte(contacts.leadScore, a.minScore));
  return db.select().from(contacts).where(and(...conds));
}

