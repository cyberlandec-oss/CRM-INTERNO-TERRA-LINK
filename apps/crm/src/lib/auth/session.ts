import "server-only";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { and, count, eq, gt, lt } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import { loginAttempts, sessions, users, type Role, type User } from "@/db/schema";
import { audit } from "@/lib/util/audit";
import { hashPassword, passwordProblem } from "./password";

export { hashPassword, passwordProblem };

export const SESSION_COOKIE = "crm_session";
const SESSION_HOURS = 12;
const MAX_FAILED = 5; // por cuenta → bloqueo de 15 minutos
const LOCK_MINUTES = 15;
const IP_WINDOW_MIN = 15;
const IP_MAX = 30;

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

const DUMMY_HASH = "$2b$12$5l8n90N9NSajwjjFXD9VWe9FBVJZgjCN.Pcg1LS9Pc2cZrz5jXtoO";

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}

export type LoginResult = { ok: true; mustChangePassword: boolean } | { ok: false; error: string };

export async function login(emailRaw: string, password: string): Promise<LoginResult> {
  const email = emailRaw.trim().toLowerCase();
  const ip = await clientIp();
  const generic = "Usuario o contraseña incorrectos.";

  // Límite por IP (persistente)
  const since = new Date(Date.now() - IP_WINDOW_MIN * 60_000);
  const [ipCount] = await db.select({ n: count() }).from(loginAttempts).where(and(eq(loginAttempts.key, `ip:${ip}`), gt(loginAttempts.at, since)));
  if ((ipCount?.n ?? 0) >= IP_MAX) return { ok: false, error: "Demasiados intentos desde esta conexión. Espere 15 minutos." };

  const [user] = await db.select().from(users).where(eq(users.email, email));
  // Comparación aunque el usuario no exista, para no revelar qué correos existen por el tiempo de respuesta
  const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

  if (!user || !user.active) {
    await db.insert(loginAttempts).values({ key: `ip:${ip}` });
    await audit("login.failed", { detail: { email: email.replace(/^(.).*(@.*)$/, "$1***$2"), reason: user ? "inactive" : "unknown" }, ip });
    return { ok: false, error: generic };
  }
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    await audit("login.locked", { userId: user.id, ip });
    return { ok: false, error: "Cuenta bloqueada temporalmente por intentos fallidos. Intente en 15 minutos o pida al superusuario que la desbloquee." };
  }
  if (!valid) {
    const failed = user.failedLogins + 1;
    await db.update(users).set({ failedLogins: failed, lockedUntil: failed >= MAX_FAILED ? new Date(Date.now() + LOCK_MINUTES * 60_000) : null }).where(eq(users.id, user.id));
    await db.insert(loginAttempts).values({ key: `ip:${ip}` });
    await audit("login.failed", { userId: user.id, detail: { failed }, ip });
    return { ok: false, error: generic };
  }

  await db.update(users).set({ failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() }).where(eq(users.id, user.id));
  await createSession(user.id, ip);
  await audit("login.ok", { userId: user.id, ip });
  await db.delete(loginAttempts).where(lt(loginAttempts.at, new Date(Date.now() - 24 * 3_600_000)));
  return { ok: true, mustChangePassword: user.mustChangePassword };
}

async function createSession(userId: string, ip: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 3_600_000);
  const h = await headers();
  await db.insert(sessions).values({ tokenHash: sha256(token), userId, expiresAt, ip, userAgent: h.get("user-agent")?.slice(0, 300) });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production" && process.env.CRM_INSECURE_COOKIES !== "true", sameSite: "lax", path: "/", expires: expiresAt });
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    const [s] = await db.delete(sessions).where(eq(sessions.tokenHash, sha256(token))).returning({ userId: sessions.userId });
    if (s) await audit("logout", { userId: s.userId });
  }
  jar.delete(SESSION_COOKIE);
}

export type SessionUser = Pick<User, "id" | "email" | "name" | "title" | "role" | "mustChangePassword">;

/** Usuario de la sesión actual (memorizado por petición). */
export const currentUser = cache(async (): Promise<SessionUser | null> => {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [row] = await db
    .select({ id: users.id, email: users.email, name: users.name, title: users.title, role: users.role, mustChangePassword: users.mustChangePassword, active: users.active, expiresAt: sessions.expiresAt, sessionId: sessions.id, lastSeenAt: sessions.lastSeenAt })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(eq(sessions.tokenHash, sha256(token)));
  if (!row || !row.active || row.expiresAt < new Date()) return null;
  if (Date.now() - row.lastSeenAt.getTime() > 5 * 60_000) {
    await db.update(sessions).set({ lastSeenAt: new Date() }).where(eq(sessions.id, row.sessionId));
  }
  return { id: row.id, email: row.email, name: row.name, title: row.title, role: row.role, mustChangePassword: row.mustChangePassword };
});

/** Capa de acceso: toda página y acción llama a requireUser con los roles permitidos. */
export async function requireUser(roles?: Role[]): Promise<SessionUser> {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.mustChangePassword) redirect("/cambiar-clave");
  if (roles && !roles.includes(user.role) && user.role !== "SUPERADMIN") redirect("/?denegado=1");
  return user;
}

export function can(user: SessionUser, roles: Role[]) {
  return user.role === "SUPERADMIN" || roles.includes(user.role);
}

export async function changePassword(userId: string, current: string | null, next: string) {
  const [u] = await db.select().from(users).where(eq(users.id, userId));
  if (!u) return { ok: false, error: "Usuario inexistente." };
  if (current !== null && !(await bcrypt.compare(current, u.passwordHash))) return { ok: false, error: "La contraseña actual no es correcta." };
  const problem = passwordProblem(next, u.email);
  if (problem) return { ok: false, error: problem };
  if (await bcrypt.compare(next, u.passwordHash)) return { ok: false, error: "La nueva contraseña debe ser distinta de la anterior." };
  await db.update(users).set({ passwordHash: await hashPassword(next), mustChangePassword: false }).where(eq(users.id, userId));
  // Cierra las demás sesiones del usuario
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  const keep = token ? sha256(token) : "";
  const all = await db.select({ id: sessions.id, tokenHash: sessions.tokenHash }).from(sessions).where(eq(sessions.userId, userId));
  for (const s of all) if (s.tokenHash !== keep) await db.delete(sessions).where(eq(sessions.id, s.id));
  await audit("user.password_changed", { userId, entityType: "user", entityId: userId });
  return { ok: true };
}

export async function revokeSessions(userId: string) {
  await db.delete(sessions).where(eq(sessions.userId, userId));
}
