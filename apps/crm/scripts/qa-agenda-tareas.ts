/**
 * Prueba local de la entrega «agenda de demostraciones guiadas + tareas y recordatorios del comercial» (2026-12-27).
 *
 *  A. Mi agenda: validaciones y publicación por el comercial.
 *  B. Agenda pública del lead (/agendar/<token>): enlace inválido, horarios libres, reserva → handoff AGENDADA con la sala
 *     del comercial, correo D2 con invitación .ics, aviso al comercial, horario ocupado para otro lead, reagendar.
 *  C. Tareas: automáticas (primer contacto, preparar y registrar la demo) creadas por el motor, cierre automático al
 *     reagendar y al registrar el primer contacto, recordatorio único al vencer, tareas manuales (crear, hecha,
 *     posponer), contador del menú y aislamiento entre comerciales.
 * Usa dos comerciales y tres leads temporales que se borran al terminar. Requisitos: Mailpit y CRM 3002 con SMTP a Mailpit.
 * Informe en qa-correos/agenda-tareas-<fecha>/.
 */
import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { and, eq, inArray, isNull, like, or } from "drizzle-orm";
import { db, getPool } from "@/db";
import { contacts, emailMessages, handoffs, loginAttempts, notifications, sessions, tasks, users, type Agenda } from "@/db/schema";
import { hashPassword } from "@/lib/auth/password";
import { bookingUrl } from "@/lib/booking-link";

type Locator = { count(): Promise<number>; textContent(): Promise<string | null>; first(): Locator; nth(i: number): Locator; click(): Promise<void>; getAttribute(n: string): Promise<string | null>; check(): Promise<void> };
type Page = { goto(u: string): Promise<unknown>; fill(s: string, v: string): Promise<void>; click(s: string): Promise<void>; check(s: string): Promise<void>; uncheck(s: string): Promise<void>; locator(s: string): Locator; waitForURL(u: RegExp, o?: { timeout?: number }): Promise<void>; waitForTimeout(ms: number): Promise<void>; url(): string; screenshot(o: { path: string; fullPage?: boolean }): Promise<unknown> };
type Context = { newPage(): Promise<Page>; close(): Promise<void> };
type Browser = { newContext(o: { viewport: { width: number; height: number } }): Promise<Context>; close(): Promise<void> };
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium } = require("playwright") as { chromium: { launch: () => Promise<Browser> } };

const CRM = process.env.CRM_PUBLIC_URL ?? "http://localhost:3002";
const MAILPIT = process.env.QA_MAILPIT_URL ?? "http://localhost:8025";
const RUN = Date.now().toString(36);
const started = Date.now();
const checks: { part: string; check: string; ok: boolean; detail?: string }[] = [];
const log = (...a: unknown[]) => console.log(`[agenda ${((Date.now() - started) / 1000).toFixed(0)}s]`, ...a);
const check = (part: string, c: string, ok: boolean, detail?: string) => {
  checks.push({ part, check: c, ok, detail });
  log(ok ? "✔" : "✘", part, "·", c, detail ? `· ${detail}` : "");
};
const pw = () => `Qa${randomBytes(12).toString("base64url")}9z`;
const text = async (p: Page) => (await p.locator("main").first().textContent()) ?? "";

async function waitMail(to: string, subject: string, seen: Set<string>, timeoutMs = 30_000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    const r = (await (await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}&limit=50`)).json()) as { messages: { ID: string; Subject: string }[] };
    const hit = (r.messages ?? []).find((m) => m.Subject.includes(subject) && !seen.has(m.ID));
    if (hit) {
      seen.add(hit.ID);
      return (await (await fetch(`${MAILPIT}/api/v1/message/${hit.ID}`)).json()) as { HTML: string; Text: string; Attachments: { FileName: string; ContentType: string }[] };
    }
    await new Promise((res) => setTimeout(res, 700));
  }
  return null;
}
const cron = async (): Promise<Record<string, unknown>> => {
  for (let i = 0; i < 20; i++) {
    const r = (await (await fetch(`${CRM}/api/cron`, { headers: { authorization: `Bearer ${process.env.CRM_CRON_SECRET}` } })).json()) as { skipped?: boolean; summary?: Record<string, unknown> };
    if (!r.skipped) return r.summary ?? {};
    await new Promise((res) => setTimeout(res, 3000));
  }
  return {};
};
async function login(browser: Browser, email: string, pass: string) {
  const ctx = await browser.newContext({ viewport: { width: 1360, height: 950 } });
  const p = await ctx.newPage();
  await p.goto(`${CRM}/login`);
  await p.fill("#email", email);
  await p.fill("#password", pass);
  await p.click("main form button[type=submit]");
  await p.waitForURL(/\/$|\/\?/, { timeout: 20_000 }).catch(() => {});
  return { ctx, p };
}

const ALL_DAY: Agenda["days"] = Object.fromEntries(["0", "1", "2", "3", "4", "5", "6"].map((d) => [d, [["07:00", "20:00"]] as [string, string][]]));

async function main() {
  const out = join(process.cwd(), "qa-correos", `agenda-tareas-${new Date().toISOString().replace(/[:.]/g, "-")}`);
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const seen = new Set<string>();
  const s1 = { email: `qa.agenda.${RUN}@local.test`, pass: pw(), id: "" };
  const s2 = { email: `qa.agenda2.${RUN}@local.test`, pass: pw(), id: "" };
  const leads = [1, 2, 3].map((n) => ({ email: `qa.lead${n}.${RUN}@exportadora-qa.ec`, id: "" }));
  try {
    await fetch(`${MAILPIT}/api/v1/messages`, { method: "DELETE" });
    for (const s of [s1, s2]) {
      const [u] = await db.insert(users).values({ email: s.email, name: s === s1 ? "QA Agenda Uno" : "QA Agenda Dos", role: "COMERCIAL", passwordHash: await hashPassword(s.pass), mustChangePassword: false }).returning({ id: users.id });
      s.id = u.id;
    }
    for (const [i, l] of leads.entries()) {
      const [c] = await db.insert(contacts).values({ email: l.email, firstName: `Lead${i + 1}`, lastName: `QA ${RUN}`, company: `Exportadora QA ${i + 1} ${RUN}`, ownerId: s1.id, isTest: false }).returning({ id: contacts.id });
      l.id = c.id;
    }

    // ---------------------------------------------------------------- A. Mi agenda
    const A = "A · Mi agenda";
    const { ctx: c1, p } = await login(browser, s1.email, s1.pass);
    await p.goto(`${CRM}/mi-agenda`);
    check(A, "la página «Mi agenda» abre para el comercial", (await text(p)).includes("Mi agenda de demostraciones"));
    await p.check("input[name=enabled]");
    await p.fill("#meetingUrl", "http://inseguro.example/sala");
    await p.click("main form button[type=submit]");
    await p.waitForURL(/error=/, { timeout: 15_000 }).catch(() => {});
    check(A, "rechaza un enlace de reunión sin https", (await text(p)).includes("https://"));
    await p.goto(`${CRM}/mi-agenda`);
    await p.check("input[name=enabled]");
    await p.fill("#meetingUrl", "");
    await p.click("main form button[type=submit]");
    await p.waitForURL(/error=/, { timeout: 15_000 }).catch(() => {});
    check(A, "no publica sin sala de videollamada", (await text(p)).includes("escriba el enlace de su sala"));
    await p.goto(`${CRM}/mi-agenda`);
    await p.check("input[name=enabled]");
    await p.fill("#meetingUrl", `https://meet.example.com/qa-${RUN}`);
    await p.fill("input[name=d1a_from]", "12:00");
    await p.fill("input[name=d1a_to]", "09:00");
    await p.click("main form button[type=submit]");
    await p.waitForURL(/error=/, { timeout: 15_000 }).catch(() => {});
    check(A, "rechaza una franja con inicio posterior al fin", (await text(p)).includes("Revise el horario del lunes"));
    await p.goto(`${CRM}/mi-agenda`);
    await p.check("input[name=enabled]");
    await p.fill("#meetingUrl", `https://meet.example.com/qa-${RUN}`);
    await p.click("main form button[type=submit]");
    await p.waitForURL(/ok=/, { timeout: 15_000 }).catch(() => {});
    const [saved] = await db.select({ agenda: users.agenda }).from(users).where(eq(users.id, s1.id));
    check(A, "publica la agenda con la sala y las franjas por defecto", Boolean(saved.agenda?.enabled && saved.agenda.meetingUrl.endsWith(RUN) && saved.agenda.days["1"]?.length));
    // Para que la prueba tenga horarios a cualquier hora, se amplían las franjas a toda la semana (07:00–20:00) y 1 h de anticipación.
    await db.update(users).set({ agenda: { ...saved.agenda!, days: ALL_DAY, minNoticeHours: 1, blocked: [] } }).where(eq(users.id, s1.id));
    await p.goto(`${CRM}/mi-agenda`);
    check(A, "muestra los próximos horarios que verá el lead", (await text(p)).includes("Agenda publicada"));
    await p.screenshot({ path: join(out, "1-mi-agenda.png"), fullPage: true });

    // ---------------------------------------------------------------- B. Agenda del lead
    const B = "B · Agenda del lead";
    const pub = await (await browser.newContext({ viewport: { width: 420, height: 900 } })).newPage();
    await pub.goto(`${CRM}/agendar/${leads[0].id}.falso`);
    check(B, "un enlace alterado no abre la agenda", (await text(pub)).includes("Enlace no válido"));
    const url1 = bookingUrl(leads[0].id);
    check(B, "el enlace del lead apunta al CRM y va firmado", url1.includes("/agendar/") && url1.split(".").length > 1);
    await pub.goto(url1);
    const radios = pub.locator("input[name=slot]");
    const nSlots = await radios.count();
    check(B, "muestra horarios libres del comercial", nSlots > 3, `${nSlots} horarios`);
    check(B, "dice con quién es la demo", (await text(pub)).includes("QA Agenda Uno"));
    await pub.screenshot({ path: join(out, "2-agenda-lead.png"), fullPage: true });
    const slotA = (await radios.nth(0).getAttribute("value"))!;
    const slotB = (await radios.nth(2).getAttribute("value"))!;
    await radios.nth(0).check();
    await pub.click("button[type=submit]");
    await pub.waitForURL(/listo=1/, { timeout: 30_000 }).catch(() => {});
    check(B, "confirma la reserva en pantalla", (await text(pub)).includes("Su demostración está agendada"));
    await pub.screenshot({ path: join(out, "3-agendada.png"), fullPage: true });
    const [h1] = await db.select().from(handoffs).where(eq(handoffs.contactId, leads[0].id));
    check(B, "crea el handoff AGENDADO a la hora elegida", h1?.status === "AGENDADA" && h1.scheduledFor?.toISOString() === slotA, `${h1?.status} ${h1?.scheduledFor?.toISOString()}`);
    check(B, "usa la sala del comercial y lo deja como responsable", h1?.meetingUrl === `https://meet.example.com/qa-${RUN}` && h1.ownerId === s1.id);
    const d2 = await waitMail(leads[0].email, "Demostración de Terra Link", seen);
    check(B, "envía al lead el correo D2 con la invitación de calendario (.ics)", Boolean(d2?.Attachments?.some((a) => a.FileName.endsWith(".ics"))), d2?.Attachments?.map((a) => a.FileName).join(","));
    check(B, "el correo D2 lleva el enlace de la sala", Boolean(d2?.HTML.includes(`qa-${RUN}`)));
    const [nt] = await db.select().from(notifications).where(and(eq(notifications.userId, s1.id), like(notifications.dedupeKey, `booked:${h1.id}:%`)));
    check(B, "avisa al comercial que el lead agendó", Boolean(nt));

    const pub2 = await (await browser.newContext({ viewport: { width: 420, height: 900 } })).newPage();
    await pub2.goto(bookingUrl(leads[1].id));
    const vals2: string[] = [];
    const r2 = pub2.locator("input[name=slot]");
    for (let i = 0; i < (await r2.count()); i++) vals2.push((await r2.nth(i).getAttribute("value"))!);
    check(B, "el horario tomado ya no se ofrece a otro lead", vals2.length > 0 && !vals2.includes(slotA));

    const prep1 = await cron();
    log("motor", JSON.stringify(prep1));
    await pub.goto(url1);
    await pub.locator(`input[name=slot][value="${slotB}"]`).check();
    await pub.click("button[type=submit]");
    await pub.waitForURL(/listo=1/, { timeout: 30_000 }).catch(() => {});
    const [h1b] = await db.select().from(handoffs).where(eq(handoffs.id, h1.id));
    check(B, "el lead puede reagendar desde el mismo enlace", h1b.scheduledFor?.toISOString() === slotB && h1b.reminderSentAt === null);
    check(B, "reagendar envía una nueva invitación", Boolean(await waitMail(leads[0].email, "Demostración de Terra Link", seen)));
    await pub2.goto(bookingUrl(leads[1].id));
    check(B, "el horario liberado vuelve a ofrecerse", (await pub2.locator(`input[name=slot][value="${slotA}"]`).count()) === 1);

    // ---------------------------------------------------------------- C. Tareas
    const C = "C · Tareas";
    const [h3] = await db.insert(handoffs).values({ contactId: leads[2].id, trigger: "demo", isDemo: true, ownerId: s1.id, slaDueAt: new Date(Date.now() - 3_600_000), reassignDueAt: new Date(Date.now() + 86_400_000) }).returning();
    const sum = await cron();
    log("motor", JSON.stringify(sum));
    const t1 = await db.select().from(tasks).where(eq(tasks.handoffId, h1.id));
    const openPrep = t1.filter((t) => !t.doneAt && t.autoKey?.startsWith("prep:"));
    const openRes = t1.filter((t) => !t.doneAt && t.autoKey?.startsWith("result:"));
    check(C, "crea «preparar» y «registrar resultado» para la demo agendada", openPrep.length === 1 && openRes.length === 1 && openPrep[0].autoKey!.endsWith(slotB));
    check(C, "las tareas de la fecha anterior se cierran solas al reagendar", t1.filter((t) => t.autoKey?.endsWith(slotA)).every((t) => t.doneAt && t.resolution?.includes("reagendó")), t1.map((t) => `${t.autoKey?.slice(0, 7)}:${t.resolution ?? "abierta"}`).join(" "));
    const [fc] = await db.select().from(tasks).where(eq(tasks.autoKey, `first_contact:${h3.id}`));
    check(C, "crea la tarea de primer contacto con el vencimiento del SLA", Boolean(fc && fc.ownerId === s1.id && fc.dueAt.getTime() === h3.slaDueAt.getTime()));
    const [rem] = await db.select().from(notifications).where(and(eq(notifications.userId, s1.id), eq(notifications.dedupeKey, `task_due:${fc?.id}:${s1.id}`)));
    check(C, "avisa al comercial cuando la tarea vence", Boolean(rem && fc?.remindedAt));
    const n1 = (await db.select().from(notifications).where(and(eq(notifications.userId, s1.id), like(notifications.dedupeKey, "task_due:%")))).length;
    await cron();
    const n2 = (await db.select().from(notifications).where(and(eq(notifications.userId, s1.id), like(notifications.dedupeKey, "task_due:%")))).length;
    check(C, "el aviso de vencimiento se envía una sola vez", n1 === n2 && n1 > 0, `${n1} → ${n2}`);
    const fcMail = await waitMail(s1.email, "Tarea vencida", seen, 15_000);
    check(C, "el aviso de tarea vencida llega también por correo", Boolean(fcMail));

    await p.goto(`${CRM}/tareas`);
    const tt = await text(p);
    check(C, "«Mis tareas» lista las tareas del comercial", tt.includes(`Primer contacto con Exportadora QA 3 ${RUN}`) && tt.includes("Preparar la demo"));
    check(C, "marca las vencidas", tt.includes("Vencida"));
    const navCount = await p.locator('a[href="/tareas"]').first().textContent();
    check(C, "el menú muestra el número de tareas vencidas", /\d/.test(navCount ?? ""), navCount ?? "");
    await p.screenshot({ path: join(out, "4-mis-tareas.png"), fullPage: true });

    await p.fill("#title", `Enviar propuesta QA ${RUN}`);
    await p.click("form:has(#title) button[type=submit]");
    await p.waitForURL(/ok=/, { timeout: 15_000 }).catch(() => {});
    const [manual] = await db.select().from(tasks).where(eq(tasks.title, `Enviar propuesta QA ${RUN}`));
    check(C, "crea una tarea manual", Boolean(manual && manual.kind === "MANUAL" && manual.ownerId === s1.id));
    const { ctx: c2, p: q } = await login(browser, s2.email, s2.pass);
    await q.goto(`${CRM}/tareas`);
    check(C, "otro comercial no ve las tareas ajenas en «Mis tareas»", !(await text(q)).includes(`Enviar propuesta QA ${RUN}`));
    await q.goto(`${CRM}/contactos/${leads[2].id}`);
    check(C, "en la ficha ajena, otro comercial no tiene botones para cerrarla", (await q.locator("#tareas button:has-text('Hecha')").count()) === 0);
    await c2.close();

    await p.goto(`${CRM}/contactos/${leads[2].id}`);
    check(C, "la ficha del contacto muestra sus tareas", (await text(p)).includes("Primer contacto con"));
    await p.screenshot({ path: join(out, "5-ficha-tareas.png"), fullPage: false });
    await p.goto(`${CRM}/tareas`);
    await p.locator(`tr:has-text("Enviar propuesta QA ${RUN}") button:has-text("Posponer")`).first().click();
    await p.waitForURL(/ok=/, { timeout: 15_000 }).catch(() => {});
    const [mp] = await db.select().from(tasks).where(eq(tasks.id, manual.id));
    check(C, "pospone una tarea", mp.dueAt > manual.dueAt && mp.remindedAt === null);
    await p.goto(`${CRM}/tareas`);
    await p.locator(`tr:has-text("Enviar propuesta QA ${RUN}") button:has-text("Hecha")`).first().click();
    await p.waitForURL(/ok=/, { timeout: 15_000 }).catch(() => {});
    const [md] = await db.select().from(tasks).where(eq(tasks.id, manual.id));
    check(C, "marca una tarea como hecha", Boolean(md.doneAt && md.doneById === s1.id));

    await db.update(handoffs).set({ firstContactAt: new Date(), status: "CONTACTADA" }).where(eq(handoffs.id, h3.id));
    await cron();
    const [fc2] = await db.select().from(tasks).where(eq(tasks.id, fc!.id));
    check(C, "la tarea de primer contacto se cierra sola al registrar el contacto", Boolean(fc2.doneAt && fc2.resolution?.includes("primer contacto")));
    await c1.close();

    const ok = checks.filter((c) => c.ok).length;
    const md2 = [`# Prueba local · agenda de demos guiadas y tareas del comercial`, "", `Fecha: ${new Date().toISOString()} · CRM ${CRM} · Mailpit ${MAILPIT}`, "", `Resultado: **${ok}/${checks.length}** ${ok === checks.length ? "APROBADA" : "CON FALLAS"}`, "", "| Parte | Comprobación | Resultado | Detalle |", "|---|---|---|---|", ...checks.map((c) => `| ${c.part} | ${c.check} | ${c.ok ? "✔" : "✘"} | ${c.detail ?? ""} |`), "", "Usuarios y leads temporales con contraseñas aleatorias no registradas; se borran al terminar."].join("\n");
    writeFileSync(join(out, "informe.md"), md2);
    log(`${ok}/${checks.length} · informe en ${out}`);
    if (ok !== checks.length) process.exitCode = 1;
  } finally {
    const leadIds = leads.map((l) => l.id).filter(Boolean);
    const userIds = [s1.id, s2.id].filter(Boolean);
    if (leadIds.length) await db.delete(contacts).where(inArray(contacts.id, leadIds));
    if (userIds.length) {
      await db.delete(tasks).where(or(inArray(tasks.ownerId, userIds), inArray(tasks.createdById, userIds)));
      await db.delete(sessions).where(inArray(sessions.userId, userIds));
      await db.delete(notifications).where(inArray(notifications.userId, userIds));
      await db.delete(emailMessages).where(inArray(emailMessages.toEmail, [s1.email, s2.email, ...leads.map((l) => l.email)]));
      await db.delete(users).where(inArray(users.id, userIds));
    }
    await db.delete(loginAttempts).where(inArray(loginAttempts.key, ["ip:local", "ip:::1", "ip:127.0.0.1"]));
    void isNull;
    await browser.close();
    await getPool().end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
