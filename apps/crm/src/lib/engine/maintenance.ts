import { db } from "@/db";
import { contacts } from "@/db/schema";
import { afterChange } from "./lifecycle";

/** Recalcula todos los contactos con las reglas vigentes (no reescribe puntos de eventos ya registrados). */
export async function recomputeAll() {
  const all = await db.select({ id: contacts.id }).from(contacts);
  for (const c of all) await afterChange(c.id);
  return all.length;
}
