import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";

/**
 * Clave del conector del asistente de IA (MCP del CRM). Una sola, del superusuario que la genera:
 * - formato `crm_` + 43 caracteres (32 bytes aleatorios); se guarda solo su SHA-256 (con 256 bits de azar no hace falta sal);
 * - vale solo mientras su dueño siga activo, sea superusuario y no tenga que cambiar la contraseña;
 * - generar una nueva reemplaza a la anterior; revocarla corta el acceso al instante.
 */
export const KEY_RE = /^crm_[A-Za-z0-9_-]{43}$/;
export const hashKey = (key: string) => createHash("sha256").update(key).digest("hex");

export function newAssistantKey() {
  const key = `crm_${randomBytes(32).toString("base64url")}`;
  return { key, hash: hashKey(key), hint: `${key.slice(0, 8)}…${key.slice(-4)}` };
}

export type AssistantUser = { id: string; name: string; email: string };

export async function userForKey(authorization: string | null): Promise<AssistantUser | null> {
  const key = authorization?.match(/^Bearer\s+(\S+)$/)?.[1] ?? "";
  if (!KEY_RE.test(key)) return null;
  const [u] = await db.select({ id: users.id, name: users.name, email: users.email, role: users.role, active: users.active, must: users.mustChangePassword, lastUsed: users.assistantKeyLastUsedAt })
    .from(users).where(eq(users.assistantKeyHash, hashKey(key)));
  if (!u || !u.active || u.must || u.role !== "SUPERADMIN") return null;
  // Último uso, como mucho una escritura por minuto.
  if (!u.lastUsed || Date.now() - u.lastUsed.getTime() > 60_000) await db.update(users).set({ assistantKeyLastUsedAt: new Date() }).where(eq(users.id, u.id));
  return { id: u.id, name: u.name, email: u.email };
}

/** Límite de frecuencia por clave: 120 llamadas por minuto (un asistente que entra en bucle no satura el CRM). */
const hits = new Map<string, number[]>();
export function assistantLimited(userId: string, max = 120): boolean {
  const now = Date.now();
  const recent = (hits.get(userId) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(userId, recent);
  return recent.length > max;
}
