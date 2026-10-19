/**
 * Elimina los DATOS DE DEMOSTRACIÓN de una base del CRM (p. ej. si se cargaron por error en producción).
 *   npm run db:purge:demo            → solo muestra qué se eliminaría (no cambia nada)
 *   npm run db:purge:demo -- --confirm  → elimina
 * Qué se considera demo: contactos y cuentas con dominio .demo (todos los de seed-demo), usuarios
 * @demo.agtech.ec (se desactivan, no se borran, para conservar la auditoría) y los textos «(demo)» de Operación.
 * Los contactos reales no se tocan.
 */
import { and, eq, inArray, like, or, sql } from "drizzle-orm";
import { db, getPool } from "@/db";
import { accounts, contacts, users } from "@/db/schema";
import { getSetting, saveSetting } from "@/lib/settings";

async function main() {
  const confirm = process.argv.includes("--confirm");
  const demoContacts = await db.select({ id: contacts.id, email: contacts.email, first: contacts.firstName, last: contacts.lastName }).from(contacts).where(like(contacts.email, "%.demo"));
  const demoAccounts = await db.select({ id: accounts.id, name: accounts.name }).from(accounts).where(or(like(accounts.domain, "%.demo"), like(accounts.name, "%(demo)%")));
  const demoUsers = await db.select({ id: users.id, email: users.email, active: users.active }).from(users).where(like(users.email, "%@demo.agtech.ec"));
  const general = await getSetting("general");
  const demoSettings = [general.senderName, general.companyLegalName].some((v) => typeof v === "string" && v.includes("(demo)"));

  console.log(`Contactos de demostración: ${demoContacts.length}${demoContacts.length ? ` (p. ej. ${demoContacts.slice(0, 3).map((c) => `${c.first} ${c.last}`).join(", ")})` : ""}`);
  console.log(`Cuentas de demostración: ${demoAccounts.length}`);
  console.log(`Usuarios de demostración activos: ${demoUsers.filter((u) => u.active).length} de ${demoUsers.length}`);
  console.log(`Remitente o razón social con «(demo)»: ${demoSettings ? "sí" : "no"}`);
  if (!confirm) {
    console.log("\nNo se cambió nada. Para eliminar, ejecute: npm run db:purge:demo -- --confirm");
    await getPool().end();
    return;
  }
  if (demoContacts.length) {
    // Eventos, correos, inscripciones, handoffs y diagnósticos caen en cascada con el contacto.
    await db.delete(contacts).where(inArray(contacts.id, demoContacts.map((c) => c.id)));
  }
  if (demoAccounts.length) await db.delete(accounts).where(inArray(accounts.id, demoAccounts.map((a) => a.id)));
  if (demoUsers.length) {
    // Siempre debe quedar un superusuario activo que no sea de demostración.
    const [real] = await db.select({ id: users.id }).from(users).where(and(eq(users.role, "SUPERADMIN"), eq(users.active, true), sql`${users.email} NOT LIKE '%@demo.agtech.ec'`)).limit(1);
    if (real) await db.update(users).set({ active: false }).where(and(like(users.email, "%@demo.agtech.ec"), eq(users.active, true)));
    else console.log("Aviso: no hay otro superusuario activo; los usuarios de demostración siguen activos. Cree uno con npm run superadmin y repita.");
  }
  if (demoSettings) {
    await saveSetting("general", {
      ...general,
      senderName: typeof general.senderName === "string" && general.senderName.includes("(demo)") ? "" : general.senderName,
      companyLegalName: typeof general.companyLegalName === "string" && general.companyLegalName.includes("(demo)") ? "" : general.companyLegalName,
    });
  }
  console.log("\nDatos de demostración eliminados. Revise Configuración → Operación para escribir el remitente y la razón social reales.");
  await getPool().end();
}

main().catch(async (e) => {
  console.error(e instanceof Error ? e.message : e);
  await getPool().end().catch(() => undefined);
  process.exit(1);
});
