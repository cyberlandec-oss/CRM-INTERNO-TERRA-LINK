/**
 * Prueba completa de una solicitud de demo, de punta a punta y en local (pedido del propietario, 2026-12-26).
 *
 *  1. El lead pide «Probar Terra Link 5 días» en el sitio, hace el diagnóstico y acepta las condiciones.
 *  2. Confirma su correo desde el correo recibido.
 *  3. El CRM registra todo, decide la demo y la pide a Terra Link (provisión firmada).
 *  4. El CRM envía el acceso: usuario (su correo) y el enlace para crear su contraseña.
 *  5. El lead crea su contraseña, entra a la plataforma y vuelve a entrar con usuario y contraseña.
 *  6. Terra Link avisa al CRM del primer ingreso.
 *  7. El súper administrador de Terra Link ve la demo (origen CRM, primer ingreso) y la extiende desde la plataforma.
 *  8. El CRM registra la extensión y el comercial ve todo en la ficha del contacto y en la cola de demos.
 *
 * Requisitos: los mismos de scripts/qa-correos.ts (Mailpit, sitio 3001, CRM 3002, API Terra Link 4000 con demos
 * habilitadas y DEMO_CRM_EVENTS_URL apuntando al CRM, web Terra Link 3000 compilada para esa API) y, por variables:
 *   QA_TL_ADMIN_EMAIL / QA_TL_ADMIN_PASS   súper administrador de Terra Link (cuentas locales de prueba)
 *   QA_CRM_ADMIN_EMAIL / CRM_ADMIN_PASS    usuario del CRM. Si la contraseña no coincide (base local de pruebas), se abre una
 *                                          sesión de 30 minutos para ese usuario con el mismo formato del CRM y se borra al final.
 * La contraseña del lead se genera al azar y no se imprime. Informe y capturas en qa-correos/demo-<fecha>/.
 */
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { asc, eq } from "drizzle-orm";
import { db, getPool } from "@/db";
import { contacts, emailMessages, events, sessions, trials, users } from "@/db/schema";

type Locator = { count(): Promise<number>; textContent(): Promise<string | null>; innerText(): Promise<string>; first(): Locator; last(): Locator; all(): Promise<Locator[]>; locator(s: string): Locator; filter(o: { hasText: string }): Locator; getByRole(r: string, o: { name: string | RegExp }): Locator; check(): Promise<void>; click(): Promise<void>; fill(v: string): Promise<void> };
type Page = { goto(u: string): Promise<unknown>; fill(s: string, v: string): Promise<void>; selectOption(s: string, v: string): Promise<unknown>; check(s: string): Promise<void>; locator(s: string): Locator; getByRole(r: string, o: { name: string | RegExp }): Locator; getByText(t: string | RegExp): Locator; waitForSelector(s: string, o?: { timeout?: number }): Promise<unknown>; waitForFunction(f: () => boolean, a: null, o: { timeout: number }): Promise<unknown>; waitForURL(u: RegExp, o?: { timeout?: number }): Promise<void>; waitForTimeout(ms: number): Promise<void>; screenshot(o: { path: string; fullPage?: boolean }): Promise<unknown>; url(): string; close(): Promise<void> };
type Context = { newPage(): Promise<Page>; close(): Promise<void>; addCookies(c: { name: string; value: string; url: string }[]): Promise<void> };
type Browser = { newContext(o: { viewport: { width: number; height: number }; extraHTTPHeaders?: Record<string, string> }): Promise<Context>; close(): Promise<void> };
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium } = require("playwright") as { chromium: { launch: () => Promise<Browser> } };

const SITE = process.env.QA_SITE_URL ?? "http://localhost:3001";
const CRM = process.env.CRM_PUBLIC_URL ?? "http://localhost:3002";
const MAILPIT = process.env.QA_MAILPIT_URL ?? "http://localhost:8025";
const RUN = Date.now().toString(36);
const started = Date.now();
let qaSessionToken: string | null = null;
const steps: { n: number; step: string; ok: boolean; detail?: string; shot?: string }[] = [];
let n = 0;
const log = (...a: unknown[]) => console.log(`[demo ${((Date.now() - started) / 1000).toFixed(0)}s]`, ...a);
const step = (s: string, ok: boolean, detail?: string, shot?: string) => {
  steps.push({ n: ++n, step: s, ok, detail, shot });
  log(ok ? "✔" : "✘", s, detail ? `· ${detail}` : "");
};
const need = (k: string) => {
  const v = process.env[k];
  if (!v) throw new Error(`Falta la variable ${k}`);
  return v;
};
const hrefs = (html: string) => [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&"));
async function waitMail(to: string, subject: string, timeoutMs = 45_000) {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    const r = (await (await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}&limit=50`)).json()) as { messages: { ID: string; Subject: string }[] };
    const hit = r.messages?.find((m) => m.Subject.includes(subject));
    if (hit) return (await (await fetch(`${MAILPIT}/api/v1/message/${hit.ID}`)).json()) as { HTML: string; Text: string; Subject: string };
    await new Promise((res) => setTimeout(res, 800));
  }
  return null;
}
async function until<T>(fn: () => Promise<T | null | undefined | false>, timeoutMs = 60_000): Promise<T | null> {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    const v = await fn();
    if (v) return v;
    await new Promise((res) => setTimeout(res, 1500));
  }
  return null;
}

async function main() {
  const out = join(process.cwd(), "qa-correos", `demo-${new Date().toISOString().replace(/[:.]/g, "-")}`);
  mkdirSync(out, { recursive: true });
  const shot = async (p: Page, name: string) => {
    await p.screenshot({ path: join(out, `${String(n + 1).padStart(2, "0")}-${name}.png`), fullPage: true });
    return `${String(n + 1).padStart(2, "0")}-${name}.png`;
  };
  const company = `Exportadora Prueba Final ${RUN.toUpperCase()}`;
  const email = `gerencia@exportadora-final-${RUN}.qa-${RUN}.test`;
  const leadPass = `Tl-${randomBytes(12).toString("base64url")}`; // no se imprime
  const browser = await chromium.launch();
  const ctx = async (ip: string) => browser.newContext({ viewport: { width: 1280, height: 900 }, extraHTTPHeaders: { "x-forwarded-for": ip } });
  try {
    // 1. Solicitud en el sitio
    const lead = await ctx("198.51.100.201");
    const p = await lead.newPage();
    await p.goto(SITE);
    await p.getByRole("link", { name: "Probar Terra Link 5 días" }).first().click();
    await p.waitForURL(/objetivo=demo/);
    if (await p.getByRole("button", { name: "Rechazar" }).count()) await p.getByRole("button", { name: "Rechazar" }).click();
    await p.getByRole("button", { name: "Empezar el diagnóstico" }).click();
    for (let i = 0; i < 12 && !(await p.locator("#firstName").count()); i++) {
      for (const fs of await p.locator("fieldset").all()) if (!(await fs.locator("input:checked").count())) await fs.locator("input").last().check();
      await p.getByRole("button", { name: "Continuar" }).click();
      await p.waitForTimeout(250);
    }
    await p.fill("#firstName", "Gabriela");
    await p.fill("#lastName", "Prueba");
    await p.fill("#company", company);
    await p.fill("#jobTitle", "Gerente general");
    await p.fill("#email", email);
    await p.selectOption("#companyType", "exportador");
    await p.selectOption("#market", "ue");
    await p.selectOption("#traceabilityStatus", "parcial_manual");
    await p.check('input[name="consent"]');
    await p.check('input[name="marketingOptIn"]');
    await p.check('input[name="demoTerms"]');
    const s1 = await shot(p, "sitio-formulario");
    await p.getByRole("button", { name: /Confirmar mi correo/ }).click();
    await p.waitForSelector(".verify", { timeout: 20_000 });
    step("El lead pide «Probar Terra Link 5 días», completa el diagnóstico y acepta las condiciones", true, company, s1);
    step("Antes de confirmar el correo, el CRM no tiene el contacto", (await db.select({ id: contacts.id }).from(contacts).where(eq(contacts.email, email))).length === 0);

    // 2. Confirmación desde el correo
    const vf = await waitMail(email, "Confirme su correo");
    const confirm = vf ? hrefs(vf.HTML).find((h) => h.includes("/confirmar?t=")) : undefined;
    step("El CRM envía el correo de confirmación", Boolean(confirm));
    await p.goto(confirm!);
    await p.waitForFunction(() => !document.body.innerText.includes("Confirmando su correo"), null, { timeout: 60_000 });
    step("El lead confirma desde el correo y ve su resultado", true, (await p.locator("h1, h2").first().textContent())?.trim(), await shot(p, "sitio-confirmado"));

    // 3. Registro y decisión en el CRM
    const [c] = await db.select().from(contacts).where(eq(contacts.email, email));
    step("El CRM registra el contacto con el correo verificado", Boolean(c?.emailVerifiedAt), c ? `Lead Score ${c.leadScore} · ${c.lifecycle}` : "");
    const t = await until(async () => {
      const [row] = await db.select().from(trials).where(eq(trials.contactId, c.id));
      return row && row.status !== "EVALUADA" ? row : null;
    }, 30_000);
    step("El CRM decide la demo y la pide a Terra Link", t?.status === "PROVISIONADA", t ? `decisión ${t.decision} · ${t.status} · ${t.trialRef} · ${(t.reasons as string[]).join(" / ")}` : "sin demo");

    // 4. Correo de acceso: usuario + enlace para crear la contraseña
    const t0 = await waitMail(email, "su demo de Terra Link está lista");
    const invite = t0 ? hrefs(t0.HTML).find((h) => h.includes("/invitacion")) : undefined;
    const text = t0?.Text ?? "";
    step("El CRM envía el acceso: usuario, enlace para crear la contraseña y dirección de ingreso", Boolean(invite && text.includes(`Usuario: ${email}`) && /Para volver a entrar: https?:\/\//.test(text)), invite ? new URL(invite).origin : "sin enlace");
    const loginUrl = text.match(/Para volver a entrar: (https?:\/\/\S+)/)?.[1] ?? (invite ? `${new URL(invite).origin}/` : "");

    // 5. El lead crea su contraseña y entra; luego vuelve a entrar con usuario y contraseña
    await p.goto(invite!);
    await p.waitForSelector("#pass", { timeout: 20_000 });
    await p.fill("#first", "Gabriela");
    await p.fill("#last", "Prueba");
    await p.fill("#pass", leadPass);
    await p.fill("#confirm", leadPass);
    const s5 = await shot(p, "terralink-crear-contrasena");
    await p.getByRole("button", { name: "Aceptar invitación" }).click();
    await p.waitForURL(/\/organizaciones\//, { timeout: 30_000 });
    step("El lead crea su contraseña con el enlace y entra a su espacio de demo", true, p.url().replace(/^https?:\/\/[^/]+/, ""), s5);
    await p.waitForTimeout(2500);
    const s5b = await shot(p, "terralink-espacio-demo");
    const body = await p.locator("main").innerText().catch(() => "");
    step("Ve su organización «DEMO · empresa» con datos de ejemplo", body.includes("DEMO") || (await p.getByText(/DEMO ·/).count()) > 0, undefined, s5b);
    await lead.close();
    const lead2 = await ctx("198.51.100.202");
    const p2 = await lead2.newPage();
    await p2.goto(loginUrl);
    await p2.fill("#email", email);
    await p2.fill("#password", leadPass);
    await p2.getByRole("button", { name: "Iniciar sesión" }).click();
    await p2.waitForURL(/\/organizaciones/, { timeout: 30_000 });
    await p2.waitForTimeout(2000);
    step("Vuelve a entrar desde la dirección del correo con su usuario y contraseña", (await p2.getByText(/DEMO ·/).count()) > 0, loginUrl, await shot(p2, "terralink-ingreso-usuario-clave"));
    await lead2.close();

    // 6. Terra Link avisa al CRM del primer ingreso
    const started2 = await until(async () => (await db.select().from(events).where(eq(events.contactId, c.id))).find((e) => e.type === "TRIAL_STARTED"), 90_000);
    step("Terra Link informa al CRM el primer ingreso (TRIAL_STARTED)", Boolean(started2));

    // 7. Súper administrador de Terra Link: ve y extiende la demo desde la plataforma
    const admin = await ctx("198.51.100.203");
    const pa = await admin.newPage();
    await pa.goto(loginUrl);
    await pa.fill("#email", need("QA_TL_ADMIN_EMAIL"));
    await pa.fill("#password", need("QA_TL_ADMIN_PASS"));
    await pa.getByRole("button", { name: "Iniciar sesión" }).click();
    await pa.waitForURL(/\/organizaciones/, { timeout: 30_000 });
    await pa.goto(`${new URL(loginUrl).origin}/plataforma/demos`);
    const row = pa.locator("tr").filter({ hasText: company });
    await pa.waitForSelector(`tr:has-text("${company}")`, { timeout: 30_000 });
    const rowText = await row.innerText();
    step("El súper administrador ve la demo en Plataforma → Demos (origen CRM, primer ingreso)", rowText.includes("Desde el CRM") && rowText.includes("Primer ingreso"), rowText.replace(/\s+/g, " ").slice(0, 160), await shot(pa, "plataforma-demos"));
    await row.getByRole("button", { name: "Extender" }).click();
    await pa.getByRole("button", { name: "Confirmar" }).click();
    await pa.waitForSelector("text=Demo extendida.", { timeout: 20_000 });
    step("El súper administrador extiende la demo desde la plataforma", true, undefined, await shot(pa, "plataforma-demo-extendida"));
    await admin.close();

    // 8. El CRM registra la extensión; el comercial ve todo
    const ext = await until(async () => (await db.select().from(events).where(eq(events.contactId, c.id))).find((e) => e.type === "TRIAL_EXTENDED"), 90_000);
    const [t2] = await db.select().from(trials).where(eq(trials.contactId, c.id));
    step("El CRM registra la extensión hecha en la plataforma (TRIAL_EXTENDED) y la cuenta", Boolean(ext) && t2?.extensions === 1, t2 ? `vence ${t2.expiresAt?.toISOString().slice(0, 10)} · extensiones ${t2.extensions}` : "");
    const crm = await ctx("198.51.100.204");
    const pc = await crm.newPage();
    // Se comprueba la contraseña antes de usar la pantalla, para no sumar intentos fallidos (bloquean la cuenta).
    const [u] = await db.select({ id: users.id, hash: users.passwordHash }).from(users).where(eq(users.email, need("QA_CRM_ADMIN_EMAIL")));
    let crmAccess = "inicio de sesión con usuario y contraseña";
    if (u && (await bcrypt.compare(process.env.CRM_ADMIN_PASS ?? "", u.hash))) {
      await pc.goto(`${CRM}/login`);
      await pc.fill("#email", need("QA_CRM_ADMIN_EMAIL"));
      await pc.fill("#password", process.env.CRM_ADMIN_PASS ?? "");
      await pc.getByRole("button", { name: "Ingresar" }).click();
      await pc.waitForTimeout(2500);
    } else {
      const token = randomBytes(32).toString("base64url");
      await db.insert(sessions).values({ tokenHash: createHash("sha256").update(token).digest("hex"), userId: u.id, expiresAt: new Date(Date.now() + 30 * 60_000), ip: "qa-local", userAgent: "qa-demo-completa" });
      qaSessionToken = token;
      await crm.addCookies([{ name: "crm_session", value: token, url: CRM }]);
      crmAccess = "sesión de prueba local (la contraseña guardada no coincide)";
    }
    await pc.goto(`${CRM}/contactos/${c.id}`);
    await pc.waitForTimeout(1500);
    const ficha = await pc.locator("main").innerText().catch(() => "");
    step("El comercial ve en la ficha del contacto todo el recorrido", !pc.url().includes("/login") && ficha.includes(company) && /demo/i.test(ficha), crmAccess, await shot(pc, "crm-ficha-contacto"));
    await pc.goto(`${CRM}/demos/autoservicio?abrir=${t2.id}`);
    await pc.waitForTimeout(1500);
    step("La demo figura en la cola «Demos de autoservicio» del CRM", (await pc.getByText(company).count()) > 0, undefined, await shot(pc, "crm-demos-autoservicio"));
    await crm.close();

    // Línea de tiempo y correos registrados en el CRM
    const timeline = await db.select({ type: events.type, at: events.occurredAt, points: events.commercialPoints }).from(events).where(eq(events.contactId, c.id)).orderBy(asc(events.occurredAt));
    const mails = await db.select({ key: emailMessages.templateKey, status: emailMessages.status, subject: emailMessages.subject }).from(emailMessages).where(eq(emailMessages.toEmail, email)).orderBy(asc(emailMessages.createdAt));
    const ok = steps.every((s) => s.ok);
    const md = [
      `# Prueba completa de solicitud de demo — ${new Date(started).toISOString()}`,
      "",
      `**Resultado: ${ok ? "APROBADA" : "FALLIDA"}** (${steps.filter((s) => s.ok).length}/${steps.length} pasos). Lead de prueba: ${company} (${email.replace(/^(.).*?@/, "$1…@")}).`,
      "Todo en local: sitio 3001, CRM 3002, Terra Link API 4000 y web 3000; correos por SMTP a Mailpit (no salen a internet). La contraseña del lead se generó al azar y no se registró.",
      "",
      "| # | Paso | Resultado | Detalle | Captura |",
      "|---|---|---|---|---|",
      ...steps.map((s) => `| ${s.n} | ${s.step} | ${s.ok ? "OK" : "**FALLA**"} | ${(s.detail ?? "").replace(/\|/g, "/")} | ${s.shot ?? ""} |`),
      "",
      "## Línea de tiempo del contacto en el CRM",
      "",
      "| Momento (UTC) | Evento | Puntos comerciales |",
      "|---|---|---|",
      ...timeline.map((e) => `| ${e.at.toISOString().slice(0, 19).replace("T", " ")} | ${e.type} | ${e.points ?? 0} |`),
      "",
      "## Correos enviados por el CRM a la persona",
      "",
      "| Plantilla | Estado | Asunto |",
      "|---|---|---|",
      ...mails.map((m) => `| ${m.key} | ${m.status} | ${m.subject.replace(/\|/g, "/")} |`),
    ].join("\n");
    writeFileSync(join(out, "informe.md"), md);
    log(`informe: ${join(out, "informe.md")}`);
    log(`resultado ${ok ? "APROBADA" : "FALLIDA"} · ${steps.filter((s) => s.ok).length}/${steps.length}`);
    process.exitCode = ok ? 0 : 1;
  } finally {
    if (qaSessionToken) await db.delete(sessions).where(eq(sessions.tokenHash, createHash("sha256").update(qaSessionToken).digest("hex")));
    await browser.close();
    await getPool().end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
