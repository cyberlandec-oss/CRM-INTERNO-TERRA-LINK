import "server-only";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { and, count, eq, gt, isNull } from "drizzle-orm";
import { db } from "@/db";
import { emailMessages, loginAttempts, passwordResets, sessions, users } from "@/db/schema";
import { deliver } from "@/lib/email/transport";
import { renderEmail } from "@/lib/email/render";
import { getSetting } from "@/lib/settings";
import { audit } from "@/lib/util/audit";
import { env } from "@/lib/util/env";
import { hashPassword, passwordProblem } from "./password";

/**
 * Recuperación de contraseña del CRM por correo.
 * - La respuesta es siempre la misma, exista o no la cuenta (no revela qué correos existen).
 * - El enlace es de un solo uso, vence en 60 minutos y solo se guarda su hash. Un enlace nuevo anula los anteriores.
 * - Límites: 5 solicitudes por conexión cada 15 minutos y 3 por cuenta cada hora.
 * - Al restablecer: se desbloquea la cuenta y se cierran todas sus sesiones.
 */
export const RESET_MINUTES = 60;
const IP_MAX = 5;
const IP_WINDOW_MIN = 15;
const USER_MAX_PER_HOUR = 3;

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
const mask = (email: string) => email.replace(/^(.).*(@.*)$/, "$1***$2");

export type ResetRequestResult = { ok: true } | { ok: false; error: string };

export async function requestPasswordReset(emailRaw: string, ip: string): Promise<ResetRequestResult> {
  const email = emailRaw.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Escriba un correo válido." };

  const since = new Date(Date.now() - IP_WINDOW_MIN * 60_000);
  const [ipCount] = await db.select({ n: count() }).from(loginAttempts).where(and(eq(loginAttempts.key, `reset:${ip}`), gt(loginAttempts.at, since)));
  if ((ipCount?.n ?? 0) >= IP_MAX) return { ok: false, error: "Demasiadas solicitudes desde esta conexión. Espere 15 minutos." };
  await db.insert(loginAttempts).values({ key: `reset:${ip}` });

  const [user] = await db.select().from(users).where(eq(users.email, email));
  if (!user || !user.active) {
    await audit("password_reset.requested", { detail: { email: mask(email), sent: false, reason: user ? "inactive" : "unknown" }, ip });
    return { ok: true };
  }
  const hourAgo = new Date(Date.now() - 3_600_000);
  const [recent] = await db.select({ n: count() }).from(passwordResets).where(and(eq(passwordResets.userId, user.id), gt(passwordResets.createdAt, hourAgo)));
  if ((recent?.n ?? 0) >= USER_MAX_PER_HOUR) {
    await audit("password_reset.requested", { userId: user.id, detail: { sent: false, reason: "rate_limited" }, ip });
    return { ok: true };
  }

  // Un enlace nuevo anula los pendientes.
  await db.update(passwordResets).set({ usedAt: new Date() }).where(and(eq(passwordResets.userId, user.id), isNull(passwordResets.usedAt)));
  const token = randomBytes(32).toString("base64url");
  await db.insert(passwordResets).values({ userId: user.id, tokenHash: sha256(token), expiresAt: new Date(Date.now() + RESET_MINUTES * 60_000), ip });

  const link = `${env.publicUrl}/recuperar-clave?token=${encodeURIComponent(token)}`;
  const general = await getSetting("general");
  const rendered = renderEmail(
    {
      subject: "Restablecer su contraseña del CRM",
      preheader: `Enlace de un solo uso, válido por ${RESET_MINUTES} minutos.`,
      body: `Hola, ${user.name}:\n\nRecibimos una solicitud para restablecer la contraseña de su cuenta del CRM de AGRODEVEC (${user.email}).\n\nEl enlace es personal, sirve una sola vez y vence en ${RESET_MINUTES} minutos. Al usarlo se cierran todas sus sesiones abiertas.\n\nSi usted no lo pidió, ignore este correo: su contraseña actual sigue funcionando. Si recibe avisos que no pidió, informe al superusuario.`,
      ctaLabel: "Elegir una nueva contraseña",
      ctaUrl: link,
    },
    { vars: {}, token: randomBytes(8).toString("hex"), publicUrl: env.publicUrl, siteUrl: general.siteUrl, kind: "interno", senderName: "CRM", senderTitle: "", companyLegalName: general.companyLegalName, track: false, greeting: false },
  );
  // El correo guardado nunca conserva el enlace: quien vea la bandeja no puede usarlo.
  const scrub = (t: string) => t.split(link).join("[enlace de un solo uso]").split(token).join("[enlace de un solo uso]");
  const [msg] = await db
    .insert(emailMessages)
    .values({ token: randomBytes(12).toString("hex"), toEmail: user.email, templateKey: "int_recuperar_clave", workflow: "INTERNO", transactional: true, subject: rendered.subject, html: scrub(rendered.html), text: scrub(rendered.text), status: "QUEUED" })
    .returning({ id: emailMessages.id });
  try {
    const res = await deliver({ to: user.email, fromName: "CRM AGRODEVEC", subject: rendered.subject, html: rendered.html, text: rendered.text });
    await db.update(emailMessages).set({ status: res.status, sentAt: new Date(), providerId: res.providerId }).where(eq(emailMessages.id, msg.id));
    await audit("password_reset.requested", { userId: user.id, detail: { sent: res.status === "SENT", status: res.status }, ip });
  } catch (e) {
    await db.update(emailMessages).set({ status: "FAILED", error: String(e) }).where(eq(emailMessages.id, msg.id));
    await audit("password_reset.requested", { userId: user.id, detail: { sent: false, reason: "smtp_error" }, ip });
  }
  return { ok: true };
}

/** Comprueba un enlace sin consumirlo (para mostrar el formulario o un aviso claro). */
export async function resetTokenState(token: string): Promise<"VALID" | "USED" | "EXPIRED" | "INVALID"> {
  if (!token || token.length < 20) return "INVALID";
  const [r] = await db.select().from(passwordResets).where(eq(passwordResets.tokenHash, sha256(token)));
  if (!r) return "INVALID";
  if (r.usedAt) return "USED";
  if (r.expiresAt <= new Date()) return "EXPIRED";
  return "VALID";
}

export async function resetPassword(token: string, next: string, ip: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const state = await resetTokenState(token);
  if (state === "USED") return { ok: false, error: "Este enlace ya se usó o fue reemplazado por uno más reciente. Pida uno nuevo." };
  if (state === "EXPIRED") return { ok: false, error: "Este enlace venció. Pida uno nuevo." };
  if (state === "INVALID") return { ok: false, error: "El enlace no es válido. Pida uno nuevo." };
  const [r] = await db.select({ userId: passwordResets.userId, email: users.email, hash: users.passwordHash }).from(passwordResets).innerJoin(users, eq(users.id, passwordResets.userId)).where(eq(passwordResets.tokenHash, sha256(token)));
  const problem = passwordProblem(next, r.email);
  if (problem) return { ok: false, error: problem };
  if (await bcrypt.compare(next, r.hash)) return { ok: false, error: "La nueva contraseña debe ser distinta de la anterior." };
  const newHash = await hashPassword(next);
  // Consumo atómico: solo una petición puede marcar el enlace como usado.
  const used = await db
    .update(passwordResets)
    .set({ usedAt: new Date() })
    .where(and(eq(passwordResets.tokenHash, sha256(token)), isNull(passwordResets.usedAt), gt(passwordResets.expiresAt, new Date())))
    .returning({ userId: passwordResets.userId });
  if (!used.length) return { ok: false, error: "Este enlace ya se usó o venció. Pida uno nuevo." };
  await db.update(users).set({ passwordHash: newHash, mustChangePassword: false, failedLogins: 0, lockedUntil: null }).where(eq(users.id, r.userId));
  await db.delete(sessions).where(eq(sessions.userId, r.userId));
  await audit("password_reset.completed", { userId: r.userId, entityType: "user", entityId: r.userId, ip });
  return { ok: true };
}
