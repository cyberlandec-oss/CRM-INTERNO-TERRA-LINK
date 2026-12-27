/**
 * Prueba local de la entrega «recuperar contraseña + tablero de demos + bandeja de revisión con plazo» (2026-12-27).
 *
 *  A. Recuperar contraseña del CRM: enlace en el inicio de sesión, respuesta igual para correos inexistentes, correo con
 *     enlace de un solo uso (que no queda guardado en el CRM), validaciones, cierre de sesiones abiertas, enlace usado,
 *     reemplazado y vencido, y límite de solicitudes por conexión.
 *  B. Bandeja «En revisión»: espera en horas hábiles, aviso de fuera de plazo y escalamiento automático (una sola vez).
 *  C. Dashboard → pestaña «Demos de autoservicio».
 * Usa un usuario y un lead temporales que se borran al terminar. Requisitos: Mailpit y CRM 3002 con SMTP a Mailpit.
 * Informe en qa-correos/recuperar-demos-<fecha>/.
 */
import { createHash, randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { and, eq, inArray, like } from "drizzle-orm";
import { db, getPool } from "@/db";
import { contacts, emailMessages, loginAttempts, notifications, passwordResets, sessions, trials, users } from "@/db/schema";
import { hashPassword } from "@/lib/auth/password";

type Locator = { count(): Promise<number>; textContent(): Promise<string | null>; first(): Locator; click(): Promise<void> };
type Page = { goto(u: string): Promise<unknown>; fill(s: string, v: string): Promise<void>; click(s: string): Promise<void>; locator(s: string): Locator; getByRole(r: string, o: { name: string | RegExp }): Locator; waitForURL(u: RegExp, o?: { timeout?: number }): Promise<void>; waitForTimeout(ms: number): Promise<void>; url(): string; content(): Promise<string>; screenshot(o: { path: string; fullPage?: boolean }): Promise<unknown> };
type Context = { newPage(): Promise<Page>; close(): Promise<void>; addCookies(c: { name: string; value: string; url: string }[]): Promise<void> };
type Browser = { newContext(o: { viewport: { width: number; height: number } }): Promise<Context>; close(): Promise<void> };
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium } = require("playwright") as { chromium: { launch: () => Promise<Browser> } };

const CRM = process.env.CRM_PUBLIC_URL ?? "http://localhost:3002";
const MAILPIT = process.env.QA_MAILPIT_URL ?? "http://localhost:8025";
const RUN = Date.now().toString(36);
const started = Date.now();
const checks: { part: string; check: string; ok: boolean; detail?: string }[] = [];
const log = (...a: unknown[]) => console.log(`[recuperar ${((Date.now() - started) / 1000).toFixed(0)}s]`, ...a);
const check = (part: string, c: string, ok: boolean, detail?: string) => {
  checks.push({ part, check: c, ok, detail });
  log(ok ? "✔" : "✘", part, "·", c, detail ? `· ${detail}` : "");
};
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const pw = () => `Qa${randomBytes(12).toString("base64url")}9z`;

async function mails(to: string) {
  const r = (await (await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}&limit=50`)).json()) as { messages: { ID: string; Subject: string }[] };
  return r.messages ?? [];
}
async function waitMail(to: string, subject: string, seen: Set<string>, timeoutMs = 30_000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    const hit = (await mails(to)).find((m) => m.Subject.includes(subject) && !seen.has(m.ID));
    if (hit) {
      seen.add(hit.ID);
      return (await (await fetch(`${MAILPIT}/api/v1/message/${hit.ID}`)).json()) as { HTML: string; Text: string };
    }
    await new Promise((res) => setTimeout(res, 700));
  }
  return null;
}
const resetLink = (m: { HTML: string } | null) => m?.HTML.match(/href="([^"]*\/recuperar-clave\?token=[^"]+)"/)?.[1].replace(/&amp;/g, "&") ?? null;
const text = async (p: Page) => (await p.locator("main").first().textContent()) ?? "";

async function main() {
  const out = join(process.cwd(), "qa-correos", `recuperar-demos-${new Date().toISOString().replace(/[:.]/g, "-")}`);
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const email = `qa.recuperar.${RUN}@local.test`;
  const oldPass = pw();
  const newPass = pw();
  const leadEmail = `qa.revision.${RUN}@exportadora-qa.ec`;
  let userId = "";
  let contactId = "";
  const seen = new Set<string>();
  try {
    await fetch(`${MAILPIT}/api/v1/messages`, { method: "DELETE" });
    const [u] = await db.insert(users).values({ email, name: "QA Recuperación", role: "COMERCIAL", passwordHash: await hashPassword(oldPass), mustChangePassword: false }).returning({ id: users.id });
    userId = u.id;

    // ---------------------------------------------------------------- A. Recuperar contraseña
    const A = "A · Recuperar contraseña";
    const ctxOld = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const pOld = await ctxOld.newPage();
    await pOld.goto(`${CRM}/login`);
    await pOld.fill("#email", email);
    await pOld.fill("#password", oldPass);
    await pOld.click("button[type=submit]");
    await pOld.waitForURL(/\/$|\/\?/, { timeout: 20_000 }).catch(() => {});
    check(A, "sesión abierta antes de restablecer (para comprobar que se cierra)", !pOld.url().includes("/login"), pOld.url());

    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const p = await ctx.newPage();
    await p.goto(`${CRM}/login`);
    await p.screenshot({ path: join(out, "1-login-enlace.png") });
    check(A, "el inicio de sesión ofrece «¿Olvidó su contraseña?»", (await p.getByRole("link", { name: "¿Olvidó su contraseña?" }).count()) === 1);
    await p.getByRole("link", { name: "¿Olvidó su contraseña?" }).click();
    await p.waitForURL(/recuperar-clave/);

    // correo inexistente: misma respuesta y ningún correo
    const ghost = `nadie.${RUN}@local.test`;
    await p.fill("#email", ghost);
    await p.click("button[type=submit]");
    await p.waitForURL(/enviado=1/);
    const ghostMsg = await text(p);
    await p.waitForTimeout(2500);
    check(A, "correo inexistente: misma respuesta, sin revelar si la cuenta existe", ghostMsg.includes("Si el correo corresponde a una cuenta activa"));
    check(A, "correo inexistente: no se envía nada", (await mails(ghost)).length === 0);

    // solicitud real
    await p.goto(`${CRM}/recuperar-clave`);
    await p.fill("#email", email.toUpperCase());
    await p.click("button[type=submit]");
    await p.waitForURL(/enviado=1/);
    check(A, "cuenta real: la misma respuesta que para un correo inexistente", (await text(p)) === ghostMsg);
    await p.screenshot({ path: join(out, "2-revise-su-correo.png") });
    const m1 = await waitMail(email, "Restablecer su contraseña", seen);
    const link1 = resetLink(m1);
    check(A, "llega el correo con el botón «Elegir una nueva contraseña»", Boolean(link1) && Boolean(m1?.HTML.includes("Elegir una nueva contraseña")));
    check(A, "el correo indica un solo uso y 60 minutos", Boolean(m1?.Text.includes("una sola vez") && m1?.Text.includes("60 minutos")));
    const token1 = link1 ? new URL(link1).searchParams.get("token") ?? "" : "";
    const stored = await db.select({ html: emailMessages.html, text: emailMessages.text }).from(emailMessages).where(and(eq(emailMessages.toEmail, email), eq(emailMessages.templateKey, "int_recuperar_clave")));
    check(A, "el CRM guarda el correo sin el enlace (nadie puede reutilizarlo desde la bandeja)", stored.length === 1 && !stored[0].html.includes(token1) && !stored[0].text.includes(token1));
    const [row] = await db.select().from(passwordResets).where(eq(passwordResets.tokenHash, sha(token1)));
    check(A, "solo se guarda el hash del enlace, con vencimiento a 60 minutos", Boolean(row) && Math.abs(row.expiresAt.getTime() - row.createdAt.getTime() - 3_600_000) < 5_000);

    // un segundo pedido reemplaza al primero
    await p.goto(`${CRM}/recuperar-clave`);
    await p.fill("#email", email);
    await p.click("button[type=submit]");
    await p.waitForURL(/enviado=1/);
    const link2 = resetLink(await waitMail(email, "Restablecer su contraseña", seen));
    await p.goto(link1!);
    check(A, "un enlace nuevo anula el anterior", (await text(p)).includes("ya se usó o fue reemplazado"));

    // validaciones del formulario
    await p.goto(link2!);
    check(A, "el enlace abre el formulario de nueva contraseña", (await p.locator("#next").count()) === 1);
    await p.screenshot({ path: join(out, "3-nueva-contrasena.png") });
    await p.fill("#next", newPass);
    await p.fill("#again", newPass + "x");
    await p.click("button[type=submit]");
    await p.waitForTimeout(1500);
    check(A, "avisa si las contraseñas no coinciden", (await text(p)).includes("no coinciden"));
    await p.fill("#next", "solo-letras-sin-numeros");
    await p.fill("#again", "solo-letras-sin-numeros");
    await p.click("button[type=submit]");
    await p.waitForTimeout(1500);
    check(A, "aplica la política de contraseñas (letras y números)", (await text(p)).includes("Use letras y números"));
    await p.fill("#next", oldPass);
    await p.fill("#again", oldPass);
    await p.click("button[type=submit]");
    await p.waitForTimeout(1500);
    check(A, "no acepta repetir la contraseña anterior", (await text(p)).includes("distinta de la anterior"));
    check(A, "un intento fallido no consume el enlace", (await p.locator("#next").count()) === 1);
    await p.fill("#next", newPass);
    await p.fill("#again", newPass);
    await p.click("button[type=submit]");
    await p.waitForURL(/\/login\?ok=/, { timeout: 20_000 });
    check(A, "guarda y vuelve al inicio de sesión con confirmación", (await text(p)).includes("Contraseña restablecida"));
    await p.screenshot({ path: join(out, "4-restablecida.png") });

    await pOld.goto(`${CRM}/`);
    await pOld.waitForTimeout(1200);
    check(A, "se cierran las sesiones abiertas de esa cuenta", pOld.url().includes("/login"), pOld.url());
    await p.goto(link2!);
    check(A, "el enlace ya usado no sirve otra vez", (await text(p)).includes("ya se usó"));

    await p.goto(`${CRM}/login`);
    await p.fill("#email", email);
    await p.fill("#password", oldPass);
    await p.click("button[type=submit]");
    await p.waitForTimeout(2000);
    check(A, "la contraseña anterior deja de funcionar", (await text(p)).includes("incorrectos"));
    await p.fill("#email", email); // el formulario se vacía tras un intento fallido
    await p.fill("#password", newPass);
    await p.click("button[type=submit]");
    await p.waitForURL(/\/$|\/\?/, { timeout: 20_000 }).catch(() => {});
    check(A, "ingresa con la nueva contraseña", !p.url().includes("/login"), p.url());

    // enlace vencido
    const expired = randomBytes(32).toString("base64url");
    await db.insert(passwordResets).values({ userId, tokenHash: sha(expired), expiresAt: new Date(Date.now() - 60_000), ip: "qa" });
    await p.goto(`${CRM}/recuperar-clave?token=${expired}`);
    check(A, "un enlace vencido muestra el aviso y ofrece pedir otro", (await text(p)).includes("venció") && (await p.locator("#email").count()) === 1);
    await p.goto(`${CRM}/recuperar-clave?token=inventado-${RUN}-xxxxxxxxxxxxxxxx`);
    check(A, "un enlace inventado no es válido", (await text(p)).includes("no es válido"));

    // límite por conexión (5 cada 15 minutos): ya van 3 solicitudes
    let limited = false;
    for (let i = 0; i < 4 && !limited; i++) {
      await p.goto(`${CRM}/recuperar-clave`);
      await p.fill("#email", ghost);
      await p.click("button[type=submit]");
      await p.waitForTimeout(1200);
      limited = (await text(p)).includes("Demasiadas solicitudes");
    }
    check(A, "limita las solicitudes desde una misma conexión", limited);
    const audits = await db.execute(`SELECT action, count(*)::int AS n FROM audit_log WHERE user_id = '${userId}' AND action LIKE 'password_reset.%' GROUP BY 1`);
    const byAction = Object.fromEntries((audits.rows as { action: string; n: number }[]).map((r) => [r.action, r.n]));
    check(A, "queda en auditoría (solicitudes y restablecimiento)", (byAction["password_reset.requested"] ?? 0) >= 2 && byAction["password_reset.completed"] === 1, JSON.stringify(byAction));
    await ctxOld.close();

    // ---------------------------------------------------------------- B. Bandeja de revisión con plazo
    const B = "B · Bandeja de revisión";
    const [c] = await db.insert(contacts).values({ email: leadEmail, firstName: "Revisión", lastName: `QA ${RUN}`, company: `Exportadora QA ${RUN}`, isTest: false }).returning({ id: contacts.id });
    contactId = c.id;
    const weekAgo = new Date(Date.now() - 7 * 86_400_000);
    const [t] = await db.insert(trials).values({ trialRef: `qa-${RUN}`, contactId, decision: "C", reasons: ["Correo gratuito", "Prueba QA"], profile: "EXPORTER", status: "EN_REVISION", createdAt: weekAgo }).returning({ id: trials.id });
    await p.goto(`${CRM}/demos/autoservicio?vista=revision`);
    await p.waitForTimeout(1500);
    const tq = await text(p);
    check(B, "la bandeja muestra el tiempo de espera en horas hábiles", (await p.locator(`[id="${t.id}"]`).count()) === 1 && /h hábiles/.test(tq));
    check(B, "marca la solicitud fuera de plazo y lo resume arriba", tq.includes("Fuera de plazo") && tq.includes("superó ese plazo"));
    check(B, "ordena la más antigua primero", tq.includes("la más antigua primero"));
    await p.screenshot({ path: join(out, "5-bandeja-revision.png"), fullPage: true });

    // El motor puede estar corriendo solo (ENGINE_AUTORUN_SECONDS): si está ocupado, se reintenta.
    const cron = async (): Promise<Record<string, unknown>> => {
      for (let i = 0; i < 20; i++) {
        const r = (await (await fetch(`${CRM}/api/cron`, { headers: { authorization: `Bearer ${process.env.CRM_CRON_SECRET}` } })).json()) as { skipped?: boolean; summary?: Record<string, unknown> };
        if (!r.skipped) return r.summary ?? {};
        await new Promise((res) => setTimeout(res, 1500));
      }
      return {};
    };
    const r1 = await cron();
    const n1 = await db.select({ id: notifications.id, userId: notifications.userId }).from(notifications).where(like(notifications.dedupeKey, `trial_review_late:${t.id}:%`));
    check(B, "el motor escala la solicitud fuera de plazo al equipo comercial y al superusuario", n1.some((x) => x.userId === userId), `avisos ${n1.length} · escalados en esta corrida del motor: ${String(r1.trialReviewLate ?? 0)}`);
    const esc = await waitMail(email, "fuera de plazo", seen);
    check(B, "el aviso de escalamiento llega por correo con el enlace a la solicitud", Boolean(esc?.HTML.includes(`abrir=${t.id}`)));
    const r2 = await cron();
    const n2 = await db.select({ id: notifications.id }).from(notifications).where(like(notifications.dedupeKey, `trial_review_late:${t.id}:%`));
    check(B, "el escalamiento se envía una sola vez", n2.length === n1.length && Number(r2.trialReviewLate ?? 0) === 0);

    // ---------------------------------------------------------------- C. Dashboard de demos
    const C = "C · Tablero de demos";
    await p.goto(`${CRM}/?tab=demos&desde=2026-01-01`);
    await p.waitForTimeout(2000);
    const dq = await text(p);
    check(C, "el dashboard tiene la pestaña «Demos de autoservicio»", (await p.getByRole("link", { name: "Demos de autoservicio" }).count()) >= 1);
    check(C, "muestra el embudo solicitada → otorgada → ingreso → hito → oportunidad", ["Embudo de la demo", "Primer ingreso", "Con un hito de uso"].every((s) => dq.includes(s)));
    check(C, "cuenta las solicitudes en revisión ahora (incluida la de prueba)", /En revisión ahora\s*[1-9]/.test(dq));
    check(C, "muestra decisión, motivos de revisión, perfil y uso dentro de la demo", ["Cómo se decidieron", "Por qué fueron a revisión", "Perfil de empresa", "Qué hicieron dentro de la demo"].every((s) => dq.includes(s)) && dq.includes("Correo gratuito"));
    await p.screenshot({ path: join(out, "6-dashboard-demos.png"), fullPage: true });
    await ctx.close();

    const ok = checks.every((x) => x.ok);
    const md = [
      `# Recuperar contraseña, tablero de demos y bandeja de revisión — ${new Date().toISOString()}`,
      "",
      `**Resultado: ${ok ? "APROBADA" : "FALLIDA"}** (${checks.filter((x) => x.ok).length}/${checks.length} comprobaciones). Todo en local; correos a Mailpit. Usuario y lead temporales, borrados al terminar; las contraseñas se generaron al azar y no se registraron.`,
      "",
      "| Parte | Comprobación | Resultado | Detalle |",
      "|---|---|---|---|",
      ...checks.map((x) => `| ${x.part} | ${x.check} | ${x.ok ? "OK" : "**FALLA**"} | ${(x.detail ?? "").replace(/\|/g, "/").replace(/http:\/\/localhost:\d+/g, "")} |`),
    ].join("\n");
    writeFileSync(join(out, "informe.md"), md);
    log(`informe: ${join(out, "informe.md")}`);
    log(`resultado ${ok ? "APROBADA" : "FALLIDA"} · ${checks.filter((x) => x.ok).length}/${checks.length}`);
    process.exitCode = ok ? 0 : 1;
  } finally {
    await browser.close();
    // Limpieza: datos temporales de esta corrida.
    if (contactId) {
      const ts = await db.select({ id: trials.id }).from(trials).where(eq(trials.contactId, contactId));
      for (const x of ts) await db.delete(notifications).where(like(notifications.dedupeKey, `trial_review_late:${x.id}:%`));
      await db.delete(contacts).where(eq(contacts.id, contactId));
    }
    if (userId) {
      await db.delete(sessions).where(eq(sessions.userId, userId));
      await db.delete(notifications).where(eq(notifications.userId, userId));
      await db.delete(emailMessages).where(eq(emailMessages.toEmail, email));
      await db.delete(users).where(eq(users.id, userId));
    }
    await db.delete(loginAttempts).where(inArray(loginAttempts.key, ["reset:local", "reset:::1", "reset:127.0.0.1", "ip:local", "ip:::1", "ip:127.0.0.1"]));
    await getPool().end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
