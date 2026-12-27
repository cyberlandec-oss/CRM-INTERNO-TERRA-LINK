/**
 * Prueba local de la entrega «WhatsApp en la ficha + Excel y respaldo + informe semanal» (2026-12-27).
 *  A. WhatsApp: importar el chat exportado, mensajes del contacto y del equipo, reimportar sin duplicar, archivo inválido,
 *     corregir quién es el contacto, sin cerrar el SLA, y borrado junto con el contacto.
 *  B. Excel: libro completo y por hoja (abierto con openpyxl), sin fórmulas inyectadas, solo superusuario, auditoría.
 *  C. Respaldo: crear, verificar con pg_restore, retención de copias y ejecución diaria por el motor.
 *  D. Informe semanal: vista previa, envío de prueba (Mailpit), envío único por semana.
 * Usa usuarios y contactos temporales que se borran al terminar; las contraseñas no se imprimen.
 * Las copias de respaldo de prueba se escriben en BACKUP_DIR (carpeta temporal) y se borran al terminar.
 * Requisitos: Mailpit y CRM 3002 con SMTP a Mailpit y BACKUP_DIR/BACKUP_KEEP=2.
 */
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { and, desc, eq, inArray, like } from "drizzle-orm";
import { db, getPool } from "@/db";
import { activities, auditLog, contacts, emailMessages, handoffs, loginAttempts, sessions, users, whatsappMessages } from "@/db/schema";
import { hashPassword } from "@/lib/auth/password";
import { sendWeeklyReport } from "@/lib/reports/weekly";

type Resp = { status(): number; body(): Promise<Buffer>; headers(): Record<string, string> };
type Locator = { count(): Promise<number>; textContent(): Promise<string | null>; first(): Locator; setInputFiles(f: string): Promise<void> };
type Page = { goto(u: string): Promise<unknown>; fill(s: string, v: string): Promise<void>; click(s: string): Promise<void>; selectOption(s: string, v: string): Promise<unknown>; locator(s: string): Locator; waitForURL(u: RegExp, o?: { timeout?: number }): Promise<void>; url(): string; screenshot(o: { path: string; fullPage?: boolean }): Promise<unknown> };
type Context = { newPage(): Promise<Page>; close(): Promise<void>; request: { get(u: string): Promise<Resp> } };
type Browser = { newContext(o: { viewport: { width: number; height: number } }): Promise<Context>; close(): Promise<void> };
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium } = require("playwright") as { chromium: { launch: () => Promise<Browser> } };

const CRM = process.env.CRM_PUBLIC_URL ?? "http://localhost:3002";
const MAILPIT = process.env.QA_MAILPIT_URL ?? "http://localhost:8025";
const BACKUP = process.env.BACKUP_DIR!;
const RUN = Date.now().toString(36);
const started = Date.now();
const checks: { part: string; check: string; ok: boolean; detail?: string }[] = [];
const log = (...a: unknown[]) => console.log(`[wa-xls ${((Date.now() - started) / 1000).toFixed(0)}s]`, ...a);
const check = (part: string, c: string, ok: boolean, detail?: string) => { checks.push({ part, check: c, ok, detail }); log(ok ? "✔" : "✘", part, "·", c, detail ? `· ${detail}` : ""); };
const text = async (p: Page) => (await p.locator("main").first().textContent()) ?? "";
const pw = () => `Qa${randomBytes(12).toString("base64url")}9z`;

async function login(browser: Browser, email: string, pass: string) {
  const ctx = await browser.newContext({ viewport: { width: 1360, height: 950 } });
  const p = await ctx.newPage();
  await p.goto(`${CRM}/login`);
  await p.fill("#email", email);
  await p.fill("#password", pass);
  await p.click("button[type=submit]");
  await p.waitForURL(/\/$|\/\?/, { timeout: 20_000 }).catch(() => {});
  return { ctx, p };
}
async function waitMail(to: string, subject: string, timeoutMs = 30_000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    const r = (await (await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}&limit=20`)).json()) as { messages: { ID: string; Subject: string }[] };
    const hit = (r.messages ?? []).find((m) => m.Subject.includes(subject));
    if (hit) return (await (await fetch(`${MAILPIT}/api/v1/message/${hit.ID}`)).json()) as { HTML: string; Subject: string };
    await new Promise((res) => setTimeout(res, 700));
  }
  return null;
}
const cron = async () => {
  for (let i = 0; i < 20; i++) {
    const r = (await (await fetch(`${CRM}/api/cron`, { headers: { authorization: `Bearer ${process.env.CRM_CRON_SECRET}` } })).json()) as { skipped?: boolean; summary?: Record<string, number> };
    if (!r.skipped) return r.summary ?? {};
    await new Promise((res) => setTimeout(res, 3000));
  }
  return {};
};

const PY_XLSX = [
  "import sys, json, openpyxl",
  "wb = openpyxl.load_workbook(sys.argv[1])",
  "out = {ws.title: [[('' if c is None else str(c)) for c in r] for r in ws.iter_rows(values_only=True)] for ws in wb.worksheets}",
  "print(json.dumps(out, ensure_ascii=False))",
].join("\n");

async function main() {
  const out = join(process.cwd(), "qa-correos", `wa-exportar-informe-${new Date().toISOString().replace(/[:.]/g, "-")}`);
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const admin = { email: `qa.admin.${RUN}@local.test`, pass: pw(), id: "" };
  const seller = { email: `qa.vendedor.${RUN}@local.test`, pass: pw(), id: "" };
  let contactId = "";
  try {
    await fetch(`${MAILPIT}/api/v1/messages`, { method: "DELETE" });
    for (const [u, role] of [[admin, "SUPERADMIN"], [seller, "COMERCIAL"]] as const) {
      const [r] = await db.insert(users).values({ email: u.email, name: role === "SUPERADMIN" ? "QA Gerencia" : "QA Vendedor", role, passwordHash: await hashPassword(u.pass), mustChangePassword: false }).returning({ id: users.id });
      u.id = r.id;
    }
    const [c] = await db.insert(contacts).values({ email: `qa.wa.${RUN}@exportadora-qa.ec`, firstName: "Ana", lastName: `QA ${RUN}`, company: `=Exportadora QA ${RUN}`, ownerId: seller.id, isTest: false }).returning({ id: contacts.id });
    contactId = c.id;
    const [h] = await db.insert(handoffs).values({ contactId, trigger: "whatsapp", isDemo: true, ownerId: seller.id, slaDueAt: new Date(Date.now() + 3_600_000), reassignDueAt: new Date(Date.now() + 7_200_000) }).returning();

    // ---------------------------------------------------------------- A. WhatsApp
    const A = "A · WhatsApp";
    const chat = join(out, "chat-qa.txt");
    writeFileSync(chat, [
      "20/12/26, 09:00 - Los mensajes y las llamadas están cifrados de extremo a extremo.",
      "20/12/26, 09:01 - Ana Pérez: Hola, vi su video en YouTube",
      "¿Tienen demo para exportadores?",
      "20/12/26, 09:05 - Carlos (Terra Link): ¡Hola Ana! Sí, le envío el enlace para agendar",
      "20/12/26, 09:06 - Ana Pérez: <Multimedia omitido>",
      "21/12/26, 16:30 - Ana Pérez: Perfecto, nos vemos el lunes",
    ].join("\n"));
    const bad = join(out, "no-es-chat.txt");
    writeFileSync(bad, "Lista de compras\nleche\npan");
    const { ctx: sc, p } = await login(browser, seller.email, seller.pass);
    await p.goto(`${CRM}/contactos/${contactId}`);
    await p.locator("#wa-chat").setInputFiles(bad);
    await p.click("form:has(#wa-chat) button[type=submit]");
    await p.waitForURL(/error=/, { timeout: 20_000 }).catch(() => {});
    check(A, "rechaza un .txt que no es un chat de WhatsApp", (await text(p)).includes("no parece un chat exportado"));
    await p.goto(`${CRM}/contactos/${contactId}`);
    await p.locator("#wa-chat").setInputFiles(chat);
    await p.click("form:has(#wa-chat) button[type=submit]");
    await p.waitForURL(/ok=/, { timeout: 20_000 }).catch(() => {});
    check(A, "importa el chat y lo informa", (await text(p)).includes("Chat importado: 4 mensajes nuevos"));
    const msgs = await db.select().from(whatsappMessages).where(eq(whatsappMessages.contactId, contactId));
    check(A, "guarda los 4 mensajes (omite el aviso del sistema y une líneas)", msgs.length === 4 && msgs.some((m) => m.body.includes("¿Tienen demo para exportadores?")));
    check(A, "reconoce al contacto por su nombre y separa los del equipo", msgs.filter((m) => m.fromContact).length === 3 && msgs.find((m) => m.author.startsWith("Carlos"))?.fromContact === false);
    check(A, "marca los adjuntos omitidos", msgs.some((m) => m.media));
    const pageText = await text(p);
    check(A, "la ficha muestra la conversación", pageText.includes("Conversaciones de WhatsApp") && pageText.includes("4 mensajes") && pageText.includes("nos vemos el lunes"));
    await p.screenshot({ path: join(out, "1-ficha-whatsapp.png"), fullPage: true });
    await p.goto(`${CRM}/contactos/${contactId}`);
    await p.locator("#wa-chat").setInputFiles(chat);
    await p.click("form:has(#wa-chat) button[type=submit]");
    await p.waitForURL(/ok=/, { timeout: 20_000 }).catch(() => {});
    const again = await db.select().from(whatsappMessages).where(eq(whatsappMessages.contactId, contactId));
    check(A, "reimportar el mismo chat no duplica mensajes", again.length === 4 && (await text(p)).includes("0 mensajes nuevos, 4 ya estaban"));
    const acts = await db.select().from(activities).where(and(eq(activities.contactId, contactId), eq(activities.outcome, "chat_importado")));
    check(A, "deja una sola actividad de resumen", acts.length === 1 && acts[0].isHumanContact === false);
    const [h2] = await db.select().from(handoffs).where(eq(handoffs.id, h.id));
    check(A, "importar mensajes pasados no cierra el SLA del primer contacto", h2.firstContactAt === null);
    await p.selectOption("#wa-author", "Carlos (Terra Link)");
    await p.click("form:has(#wa-author) button[type=submit]");
    await p.waitForURL(/Actualizado/, { timeout: 20_000 }).catch(() => {});
    const fixed = await db.select().from(whatsappMessages).where(and(eq(whatsappMessages.contactId, contactId), eq(whatsappMessages.fromContact, true)));
    check(A, "se puede corregir quién es el contacto en el chat", fixed.length === 1 && fixed[0].author.startsWith("Carlos"));
    await p.goto(`${CRM}/contactos/${contactId}`);
    await p.selectOption("#wa-author", "Ana Pérez");
    await p.click("form:has(#wa-author) button[type=submit]");
    await p.waitForURL(/Actualizado/, { timeout: 20_000 }).catch(() => {});

    // ---------------------------------------------------------------- B. Excel
    const B = "B · Excel";
    const r403 = await sc.request.get(`${CRM}/api/exportar?libro=todo`);
    check(B, "un comercial no puede descargar la exportación", r403.status() === 403);
    await p.goto(`${CRM}/exportar`);
    check(B, "la página de exportar es solo para el superusuario", !(await text(p)).includes("Exportar a Excel"));
    await sc.close();
    const { ctx: ac, p: q } = await login(browser, admin.email, admin.pass);
    const res = await ac.request.get(`${CRM}/api/exportar?libro=todo`);
    const file = join(out, "crm-completo.xlsx");
    writeFileSync(file, await res.body());
    check(B, "descarga el libro completo como .xlsx", res.status() === 200 && res.headers()["content-type"].includes("spreadsheetml") && /crm-terra-link-completo-\d{4}-\d{2}-\d{2}\.xlsx/.test(res.headers()["content-disposition"] ?? ""));
    const book = JSON.parse(execFileSync("python3", ["-c", PY_XLSX, file]).toString()) as Record<string, string[][]>;
    check(B, "Excel lo abre con las 4 hojas", ["Contactos", "Oportunidades", "Demos y handoff", "Tareas"].every((s) => s in book), Object.keys(book).join(", "));
    const row = book.Contactos.find((r) => r.includes(`qa.wa.${RUN}@exportadora-qa.ec`));
    check(B, "la hoja Contactos trae el contacto con su canal de origen", Boolean(row) && book.Contactos[0].includes("Canal de origen"));
    check(B, "un texto que empieza con «=» queda como texto, no como fórmula", Boolean(row?.includes(`'=Exportadora QA ${RUN}`)));
    check(B, "no exporta contraseñas ni tokens", !JSON.stringify(book).includes("$2") && !JSON.stringify(book).toLowerCase().includes("pref_token"));
    const one = await ac.request.get(`${CRM}/api/exportar?libro=oportunidades`);
    const f2 = join(out, "oportunidades.xlsx");
    writeFileSync(f2, await one.body());
    const b2 = JSON.parse(execFileSync("python3", ["-c", PY_XLSX, f2]).toString()) as Record<string, string[][]>;
    check(B, "descarga una sola hoja (Oportunidades) con la proyección", Object.keys(b2).join() === "Oportunidades" && b2.Oportunidades[0].includes("Valor ponderado (USD)"));
    const [aud] = await db.select().from(auditLog).where(and(eq(auditLog.action, "export.xlsx"), eq(auditLog.userId, admin.id))).limit(1);
    check(B, "cada descarga queda en Auditoría", Boolean(aud));
    await q.goto(`${CRM}/exportar`);
    await q.screenshot({ path: join(out, "2-exportar-respaldos.png"), fullPage: true });

    // ---------------------------------------------------------------- C. Respaldo
    const C = "C · Respaldo";
    mkdirSync(BACKUP, { recursive: true });
    for (const old of ["crm-20200101-0000.dump", "crm-20200102-0000.dump", "crm-20200103-0000.dump"]) writeFileSync(join(BACKUP, old), "copia antigua de prueba");
    await q.goto(`${CRM}/exportar`);
    await q.click("form:has(button:has-text('Crear respaldo ahora')) button[type=submit]");
    await q.waitForURL(/ok=|error=/, { timeout: 120_000 }).catch(() => {});
    const bt = await text(q);
    check(C, "crea el respaldo y lo verifica", bt.includes("Respaldo creado y verificado"), bt.match(/Respaldo[^.]*\./)?.[0] ?? bt.match(/No se pudo[^.]*\./)?.[0]);
    const files = readdirSync(BACKUP).filter((f) => f.endsWith(".dump")).sort();
    const real = files.filter((f) => !f.startsWith("crm-2020"));
    check(C, "conserva solo las últimas copias (BACKUP_KEEP=2)", files.length === 2 && real.length === 1, files.join(", "));
    const list = real[0] ? execFileSync("pg_restore", ["--list", join(BACKUP, real[0])]).toString() : "";
    check(C, "el respaldo contiene las tablas del CRM (pg_restore)", ["contacts", "opportunities", "tasks", "whatsapp_messages"].every((t) => list.includes(`TABLE DATA public ${t}`)));
    check(C, "la página lista la copia", bt.includes(real[0] ?? "—"));
    for (const f of readdirSync(BACKUP)) rmSync(join(BACKUP, f));
    const sum = await cron();
    check(C, "el motor crea el respaldo diario si aún no hay uno hoy", sum.backupOk === 1 && readdirSync(BACKUP).some((f) => f.endsWith(".dump")), JSON.stringify({ backupOk: sum.backupOk }));
    const sum2 = await cron();
    check(C, "no repite el respaldo el mismo día", sum2.backupOk === undefined && readdirSync(BACKUP).filter((f) => f.endsWith(".dump")).length === 1);
    const [aud2] = await db.select().from(auditLog).where(eq(auditLog.action, "backup.daily")).orderBy(desc(auditLog.at)).limit(1);
    check(C, "el respaldo diario queda en Auditoría sin la URL de la base", Boolean(aud2) && !JSON.stringify(aud2.detail).includes("postgres://"));

    // ---------------------------------------------------------------- D. Informe semanal
    const D = "D · Informe semanal";
    await q.goto(`${CRM}/informe-semanal`);
    const it = await text(q);
    check(D, "muestra la vista previa con asunto y estado", it.includes("Asunto: Informe semanal Terra Link") && (await q.locator("iframe[title='Vista previa del informe semanal']").count()) === 1);
    await q.click("form:has(button:has-text('Enviarme una prueba')) button[type=submit]");
    await q.waitForURL(/ok=|error=/, { timeout: 30_000 }).catch(() => {});
    check(D, "envía una prueba al superusuario", (await text(q)).includes(`Prueba enviada a ${admin.email}`));
    const mail = await waitMail(admin.email, "Informe semanal Terra Link");
    check(D, "el correo llega con embudo, origen, proyección y equipo", Boolean(mail && ["Embudo", "Origen de los leads", "Proyección de ventas", "Equipo", "Abrir el Dashboard"].every((s) => mail.HTML.includes(s))));
    check(D, "lleva la marca Terra Link y no expone datos de contacto", Boolean(mail?.HTML.includes("terra-link-cabecera") && !mail.HTML.includes(`qa.wa.${RUN}`)));
    await q.screenshot({ path: join(out, "3-informe-semanal.png"), fullPage: true });
    if (mail) writeFileSync(join(out, "informe-semanal.html"), mail.HTML);
    // Envío automático: una sola vez por semana (fecha fija del pasado para no afectar la semana real).
    // Un lunes distinto en cada corrida (2015-2019): la regla es «una vez por semana» y una semana ya probada queda enviada.
    const monday = new Date(Date.UTC(2015, 0, 5, 14) + Math.floor(Math.random() * 250) * 7 * 86_400_000);
    const s1 = await sendWeeklyReport(monday, { to: [admin.email] });
    const s2 = await sendWeeklyReport(monday, { to: [admin.email] });
    check(D, "el envío automático sale una sola vez por semana", s1.status === "SENT" && s2.status === "SKIPPED", `${s1.status} → ${s2.status}`);
    await ac.close();

    // ---------------------------------------------------------------- borrado (LOPDP)
    await db.delete(contacts).where(eq(contacts.id, contactId));
    const left = await db.select().from(whatsappMessages).where(eq(whatsappMessages.contactId, contactId));
    check(A, "al eliminar el contacto se borran sus mensajes de WhatsApp", left.length === 0);
    contactId = "";

    const ok = checks.filter((x) => x.ok).length;
    writeFileSync(join(out, "informe.md"), [`# Prueba local · WhatsApp, Excel, respaldo e informe semanal`, "", `Fecha: ${new Date().toISOString()} · CRM ${CRM} · Mailpit ${MAILPIT}`, "", `Resultado: **${ok}/${checks.length}** ${ok === checks.length ? "APROBADA" : "CON FALLAS"}`, "", "| Parte | Comprobación | Resultado | Detalle |", "|---|---|---|---|", ...checks.map((x) => `| ${x.part} | ${x.check} | ${x.ok ? "✔" : "✘"} | ${x.detail ?? ""} |`), "", "Usuarios y contacto temporales con contraseñas aleatorias no registradas; se borran al terminar. Las copias de respaldo de prueba se borraron. Los libros .xlsx de prueba no se versionan (contienen datos locales)."].join("\n"));
    log(`${ok}/${checks.length} · informe en ${out}`);
    if (ok !== checks.length) process.exitCode = 1;
  } finally {
    if (contactId) await db.delete(contacts).where(eq(contacts.id, contactId));
    const ids = [admin.id, seller.id].filter(Boolean);
    if (ids.length) {
      await db.delete(sessions).where(inArray(sessions.userId, ids));
      await db.delete(emailMessages).where(inArray(emailMessages.toEmail, [admin.email, seller.email]));
      await db.delete(users).where(inArray(users.id, ids));
    }
    if (BACKUP && existsSync(BACKUP)) for (const f of readdirSync(BACKUP)) rmSync(join(BACKUP, f));
    await db.delete(loginAttempts).where(inArray(loginAttempts.key, ["ip:local", "ip:::1", "ip:127.0.0.1"]));
    void like;
    await browser.close();
    await getPool().end();
  }
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
