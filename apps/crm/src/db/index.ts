import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/** Conexión única por proceso (en desarrollo se reutiliza entre recargas). */
const globalForDb = globalThis as unknown as { __crmPool?: Pool; __crmDb?: NodePgDatabase<typeof schema> };

function makePool(): Pool {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL no está configurada");
  return new Pool({ connectionString: url, max: Number(process.env.DATABASE_POOL_MAX ?? 10), ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: true } : undefined });
}

export function getDb(): NodePgDatabase<typeof schema> {
  if (!globalForDb.__crmDb) {
    globalForDb.__crmPool = globalForDb.__crmPool ?? makePool();
    globalForDb.__crmDb = drizzle(globalForDb.__crmPool, { schema });
  }
  return globalForDb.__crmDb;
}

export const db = new Proxy({} as NodePgDatabase<typeof schema>, {
  get(_target, prop) {
    const real = getDb() as unknown as Record<string | symbol, unknown>;
    const value = real[prop];
    return typeof value === "function" ? (value as (...a: unknown[]) => unknown).bind(real) : value;
  },
});

export function getPool(): Pool {
  getDb();
  return globalForDb.__crmPool!;
}

export type Db = NodePgDatabase<typeof schema>;
export { schema };
