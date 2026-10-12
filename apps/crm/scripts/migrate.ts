/** Aplica las migraciones SQL de ./drizzle (producción: npm run db:deploy). */
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: true } : undefined });
  await migrate(drizzle(pool), { migrationsFolder: new URL("../drizzle", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1") });
  await pool.end();
  console.log("Migraciones aplicadas.");
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
