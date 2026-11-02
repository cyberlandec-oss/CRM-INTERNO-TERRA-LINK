import { readFile } from "node:fs/promises";
import { and, eq } from "drizzle-orm";
import { db, getPool } from "@/db";
import { users } from "@/db/schema";
import { importAbmRecords, parseAbmCsv } from "@/lib/import/abm-csv";

async function main() {
  const paths = process.argv.slice(2);
  if (!paths.length) throw new Error("Uso: npm run abm:import -- archivo.csv [archivo2.csv ...]");
  const records = [];
  for (const path of paths) records.push(...parseAbmCsv(await readFile(path, "utf8")));
  const [admin] = await db.select({ id: users.id }).from(users).where(and(eq(users.role, "SUPERADMIN"), eq(users.active, true))).limit(1);
  if (!admin) throw new Error("No se encontró un usuario superadministrador activo para registrar la importación.");
  const result = await importAbmRecords(records, admin.id);
  console.log(JSON.stringify({ rows: records.length, ...result, marketingOptIn: false, emailsSent: 0 }));
}
main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exitCode = 1; }).finally(async () => { await getPool().end(); });
