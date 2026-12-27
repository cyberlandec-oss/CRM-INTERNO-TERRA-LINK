"use server";
import { and, count, eq, ne } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/db";
import { users, type Role } from "@/db/schema";
import { hashPassword, temporaryPassword } from "@/lib/auth/password";
import { requireUser, revokeSessions } from "@/lib/auth/session";
import { verifySmtp } from "@/lib/email/transport";
import { newAssistantKey } from "@/lib/assistant/key";
import { clearSettingsCache, getSetting, saveSetting } from "@/lib/settings";
import { audit } from "@/lib/util/audit";
import { back, bool, int, opt, s } from "@/lib/util/form";

/** La contraseña temporal no viaja en la URL: se muestra una vez desde una cookie de 2 minutos. */
async function showOnce(email: string, temp: string) {
  (await cookies()).set("crm_temp_pw", JSON.stringify({ email, temp }), { httpOnly: true, sameSite: "strict", path: "/configuracion", maxAge: 120, secure: process.env.NODE_ENV === "production" && process.env.CRM_INSECURE_COOKIES !== "true" });
}

/** Clave del conector del asistente de IA: se muestra una sola vez (cookie de 2 minutos, solo en /configuracion). */
export async function generateAssistantKeyAction() {
  const admin = await requireUser(["SUPERADMIN"]);
  const { key, hash, hint } = newAssistantKey();
  await db.update(users).set({ assistantKeyHash: hash, assistantKeyHint: hint, assistantKeyCreatedAt: new Date(), assistantKeyLastUsedAt: null }).where(eq(users.id, admin.id));
  await audit("assistant.key_generated", { userId: admin.id, entityType: "user", entityId: admin.id, detail: { hint } });
  (await cookies()).set("crm_assistant_key", key, { httpOnly: true, sameSite: "strict", path: "/configuracion", maxAge: 120, secure: process.env.NODE_ENV === "production" && process.env.CRM_INSECURE_COOKIES !== "true" });
  back("/configuracion?tab=asistente", { ok: "Clave generada. Cópiela ahora: no se volverá a mostrar." });
}

export async function revokeAssistantKeyAction() {
  const admin = await requireUser(["SUPERADMIN"]);
  await db.update(users).set({ assistantKeyHash: null, assistantKeyHint: null, assistantKeyCreatedAt: null, assistantKeyLastUsedAt: null }).where(eq(users.id, admin.id));
  await audit("assistant.key_revoked", { userId: admin.id, entityType: "user", entityId: admin.id });
  back("/configuracion?tab=asistente", { ok: "Clave revocada: el asistente ya no puede entrar al CRM." });
}

const ROLES: Role[] = ["SUPERADMIN", "MARKETING", "COMERCIAL", "LECTURA"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function superadmins(excludeId?: string) {
  const [r] = await db.select({ n: count() }).from(users).where(and(eq(users.role, "SUPERADMIN"), eq(users.active, true), excludeId ? ne(users.id, excludeId) : undefined));
  return r?.n ?? 0;
}

export async function createUserAction(fd: FormData) {
  const admin = await requireUser(["SUPERADMIN"]);
  const email = s(fd, "email", 254).toLowerCase();
  const role = s(fd, "role") as Role;
  if (!EMAIL.test(email) || !ROLES.includes(role) || s(fd, "name").length < 2) back("/configuracion?tab=usuarios", { error: "Datos incompletos." });
  const [exists] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
  if (exists) back("/configuracion?tab=usuarios", { error: "Ese correo ya tiene usuario." });
  const temp = temporaryPassword();
  const [u] = await db.insert(users).values({ email, name: s(fd, "name", 120), title: opt(fd, "title", 120), role, passwordHash: await hashPassword(temp), mustChangePassword: true }).returning();
  await audit("user.create", { userId: admin.id, entityType: "user", entityId: u.id, detail: { role } });
  await showOnce(email, temp);
  back("/configuracion?tab=usuarios", { ok: "Usuario creado." });
}

export async function updateUserAction(id: string, fd: FormData) {
  const admin = await requireUser(["SUPERADMIN"]);
  const role = s(fd, "role") as Role;
  const active = bool(fd, "active");
  if (!ROLES.includes(role)) back("/configuracion?tab=usuarios", { error: "Rol inválido." });
  const [u] = await db.select().from(users).where(eq(users.id, id));
  if (!u) back("/configuracion?tab=usuarios", { error: "Usuario inexistente." });
  if (u.role === "SUPERADMIN" && (role !== "SUPERADMIN" || !active) && (await superadmins(id)) === 0) back("/configuracion?tab=usuarios", { error: "Debe quedar al menos un superusuario activo." });
  await db.update(users).set({ role, active, name: s(fd, "name", 120) || u.name, title: opt(fd, "title", 120) }).where(eq(users.id, id));
  if (!active) await revokeSessions(id);
  await audit("user.update", { userId: admin.id, entityType: "user", entityId: id, detail: { role, active } });
  back("/configuracion?tab=usuarios", { ok: "Usuario actualizado." });
}

export async function resetPasswordAction(id: string) {
  const admin = await requireUser(["SUPERADMIN"]);
  const temp = temporaryPassword();
  await db.update(users).set({ passwordHash: await hashPassword(temp), mustChangePassword: true, failedLogins: 0, lockedUntil: null }).where(eq(users.id, id));
  await revokeSessions(id);
  await audit("user.password_reset", { userId: admin.id, entityType: "user", entityId: id });
  const [u] = await db.select({ email: users.email }).from(users).where(eq(users.id, id));
  await showOnce(u?.email ?? "", temp);
  back("/configuracion?tab=usuarios", { ok: "Contraseña restablecida." });
}

export async function unlockUserAction(id: string) {
  const admin = await requireUser(["SUPERADMIN"]);
  await db.update(users).set({ failedLogins: 0, lockedUntil: null }).where(eq(users.id, id));
  await audit("user.unlock", { userId: admin.id, entityType: "user", entityId: id });
  back("/configuracion?tab=usuarios", { ok: "Usuario desbloqueado." });
}

export async function saveGeneralAction(fd: FormData) {
  const admin = await requireUser(["SUPERADMIN"]);
  const g = await getSetting("general");
  const num = (k: string, min: number, max: number, def: number) => {
    const v = int(fd, k);
    return v === null || v < min || v > max ? def : v;
  };
  const next = {
    ...g,
    companyLegalName: s(fd, "companyLegalName", 200) || g.companyLegalName,
    siteUrl: /^https?:\/\//.test(s(fd, "siteUrl")) ? s(fd, "siteUrl").replace(/\/$/, "") : g.siteUrl,
    senderName: s(fd, "senderName", 120) || g.senderName,
    senderTitle: s(fd, "senderTitle", 120) || g.senderTitle,
    replyTo: s(fd, "replyTo", 200),
    bookingUrl: s(fd, "bookingUrl", 400),
    slaBusinessHours: num("slaBusinessHours", 1, 48, g.slaBusinessHours),
    reassignBusinessHours: num("reassignBusinessHours", 1, 72, g.reassignBusinessHours),
    autoReassign: bool(fd, "autoReassign"),
    businessStart: /^\d{2}:\d{2}$/.test(s(fd, "businessStart")) ? s(fd, "businessStart") : g.businessStart,
    businessEnd: /^\d{2}:\d{2}$/.test(s(fd, "businessEnd")) ? s(fd, "businessEnd") : g.businessEnd,
    sendWindowStart: num("sendWindowStart", 0, 23, g.sendWindowStart),
    sendWindowEnd: num("sendWindowEnd", 1, 24, g.sendWindowEnd),
    frequencyDays: num("frequencyDays", 1, 14, g.frequencyDays),
    inactivityDays: num("inactivityDays", 7, 180, g.inactivityDays),
    abmNoActivityDays: num("abmNoActivityDays", 7, 90, g.abmNoActivityDays),
    bofuAfterDays: num("bofuAfterDays", 3, 30, g.bofuAfterDays),
    testDomains: s(fd, "testDomains").split(/[,\s]+/).map((d) => d.trim().toLowerCase()).filter(Boolean),
    goalLeads: num("goalLeads", 1, 100000, g.goalLeads),
    goalMql: num("goalMql", 1, 100000, g.goalMql),
    goalDemos: num("goalDemos", 1, 100000, g.goalDemos),
    weeklyReportEnabled: fd.get("weeklyReportEnabled") === "on",
    managementEmails: [...new Set(s(fd, "managementEmails").split(/[,;\s]+/).map((e) => e.trim().toLowerCase()).filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)))].slice(0, 20),
    campaignStart: /^\d{4}-\d{2}-\d{2}$/.test(s(fd, "campaignStart")) ? s(fd, "campaignStart") : g.campaignStart,
  };
  await saveSetting("general", next, admin.id);
  await audit("settings.general", { userId: admin.id, detail: next as unknown as Record<string, unknown> });
  back("/configuracion?tab=general", { ok: "Ajustes guardados." });
}

export async function saveWebAction(fd: FormData) {
  const admin = await requireUser(["SUPERADMIN"]);
  const w = await getSetting("web");
  const num = (k: string, min: number, max: number, def: number) => {
    const v = int(fd, k);
    return v === null || v < min || v > max ? def : v;
  };
  const rules = s(fd, "rules", 8000).split("\n").map((l) => l.trim()).filter((l) => l.startsWith("/") && l.split("|").length >= 3).join("\n");
  const next = {
    ...w,
    enabled: bool(fd, "enabled"),
    rules: rules || w.rules,
    highIntent: s(fd, "highIntent", 1000).split(/[,\s]+/).map((x) => x.trim().toLowerCase()).filter((x) => x.startsWith("/")),
    readSeconds: num("readSeconds", 5, 600, w.readSeconds),
    readScroll: num("readScroll", 10, 100, w.readScroll),
    anonymousEventsDays: num("anonymousEventsDays", 7, 395, w.anonymousEventsDays),
    anonymousVisitorDays: num("anonymousVisitorDays", 30, 395, w.anonymousVisitorDays),
    contactEventsDays: num("contactEventsDays", 30, 730, w.contactEventsDays),
    alertReturningHandoff: bool(fd, "alertReturningHandoff"),
  };
  await saveSetting("web", next, admin.id);
  await audit("settings.web", { userId: admin.id, detail: next as unknown as Record<string, unknown> });
  back("/configuracion?tab=web", { ok: "Ajustes del sitio web guardados." });
}

export async function saveScoringAction(fd: FormData) {
  const admin = await requireUser(["SUPERADMIN"]);
  const cfg = structuredClone(await getSetting("scoring"));
  const n = (k: string, cur: number, max = 100) => {
    const v = int(fd, k);
    return v === null || v < 0 || v > max ? cur : v;
  };
  cfg.thresholds.mql = n("t_mql", cfg.thresholds.mql);
  cfg.thresholds.sqlMinScore = n("t_sql", cfg.thresholds.sqlMinScore);
  cfg.thresholds.abmEligible = n("t_abm", cfg.thresholds.abmEligible);
  cfg.thresholds.abmLight = n("t_abml", cfg.thresholds.abmLight);
  for (const k of Object.keys(cfg.fitForm.companyType)) cfg.fitForm.companyType[k] = n(`ct_${k}`, cfg.fitForm.companyType[k], 40);
  for (const k of Object.keys(cfg.fitForm.market)) cfg.fitForm.market[k] = n(`mk_${k}`, cfg.fitForm.market[k], 40);
  for (const k of Object.keys(cfg.fitForm.traceability)) cfg.fitForm.traceability[k] = n(`tr_${k}`, cfg.fitForm.traceability[k], 40);
  cfg.fitForm.seniority.senior = n("sn_senior", cfg.fitForm.seniority.senior, 40);
  cfg.fitForm.seniority.mid = n("sn_mid", cfg.fitForm.seniority.mid, 40);
  cfg.fitForm.seniority.other = n("sn_other", cfg.fitForm.seniority.other, 40);
  cfg.fitForm.corporateEmail = n("corp", cfg.fitForm.corporateEmail, 40);
  for (const [k, r] of Object.entries(cfg.events)) {
    r.engagement = n(`ev_${k}_e`, r.engagement ?? 0, 40);
    r.commercial = n(`ev_${k}_c`, r.commercial ?? 0, 20);
  }
  cfg.icpCompanyTypes = fd.getAll("icp").map(String);
  await saveSetting("scoring", cfg, admin.id);
  clearSettingsCache();
  await audit("settings.scoring", { userId: admin.id, detail: cfg as unknown as Record<string, unknown> });
  back("/configuracion?tab=puntuacion", { ok: "Reglas guardadas. Se aplican a los próximos eventos; use «Recalcular todos» para aplicarlas a los contactos existentes." });
}

export async function recalcAllAction() {
  const admin = await requireUser(["SUPERADMIN"]);
  const { recomputeAll } = await import("@/lib/engine/maintenance");
  const n = await recomputeAll();
  await audit("settings.recalc_all", { userId: admin.id, detail: { contacts: n } });
  back("/configuracion?tab=puntuacion", { ok: `Recalculados ${n} contactos.` });
}

export async function testSmtpAction() {
  await requireUser(["SUPERADMIN"]);
  const r = await verifySmtp();
  back("/configuracion?tab=envio", r.ok ? { ok: "Conexión SMTP correcta." } : { error: `SMTP: ${r.error}` });
}
