/**
 * QA local de TODOS los correos del CRM (pedido del propietario, 2026-12-26).
 *
 * Recorre los formularios reales del sitio, confirma cada correo DESDE el correo recibido (como lo haría la persona),
 * hace avanzar el tiempo solo para los contactos de esta corrida y comprueba en el buzón local (Mailpit) cada correo
 * que el CRM envió por SMTP: que llegó, que no quedan variables sin llenar ni datos de relleno, que los correos de
 * marketing traen la baja en un clic y que sus enlaces locales responden.
 *
 * Requisitos (todo local, nada sale a internet):
 *   - Mailpit:   docker run -d --name qa-mailpit -p 127.0.0.1:1025:1025 -p 127.0.0.1:8025:8025 axllent/mailpit
 *   - CRM:       SMTP_HOST=127.0.0.1 SMTP_PORT=1025 SMTP_FROM_EMAIL=hola@agrodevec.local ENGINE_AUTORUN_SECONDS=0 npm run dev (3002)
 *   - Sitio:     CRM_URL=http://localhost:3002 SKIP_MX_CHECK=1 npm run dev -w apps/marketing -- -p 3001
 *   - Terra Link (opcional, para la demo de autoservicio): API en 4000 con DEMO_PROVISIONING_ENABLED=true
 *   - Playwright disponible (NODE_PATH a los módulos globales)
 * Uso:  npx tsx --env-file=.env scripts/qa-correos.ts   (mismas variables SMTP_* que el CRM)
 * Salida: qa-correos/<fecha>/informe.md e informe.json (carpeta ignorada por git).
 *
 * Solo modifica los contactos creados por esta corrida (dominios *.qa-<id>.test) y, mientras corre, la ventana de envío
 * (se restaura al terminar). No borra datos.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { and, eq, gte, like, or } from "drizzle-orm";
import { db, getPool } from "@/db";
import { contacts, emailMessages, handoffs, settings, trials, users } from "@/db/schema";
import { runEngine } from "@/lib/engine/run";
import { scheduleDemo } from "@/lib/engine/handoff";
import { ALL_DEFAULT_TEMPLATES, sendTemplateToContact } from "@/lib/engine/mailer";
import { notify } from "@/lib/engine/notify";
import { SAMPLE_VARS } from "@/lib/email/preview";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium } = require("playwright") as { chromium: { launch: () => Promise<Browser> } };
// Tipos mínimos de Playwright (no es dependencia del CRM; se toma de los módulos globales).
type Locator = { count(): Promise<number>; textContent(): Promise<string | null>; first(): Locator; last(): Locator; all(): Promise<Locator[]>; locator(s: string): Locator; check(): Promise<void>; click(): Promise<void> };
type Page = { goto(u: string): Promise<unknown>; fill(s: string, v: string): Promise<void>; selectOption(s: string, v: string): Promise<unknown>; check(s: string): Promise<void>; click(s: string): Promise<void>; locator(s: string): Locator; getByRole(r: string, o: { name: string | RegExp }): Locator; waitForSelector(s: string, o?: { timeout?: number }): Promise<unknown>; waitForFunction(f: () => boolean, a: null, o: { timeout: number }): Promise<unknown>; waitForURL(u: RegExp): Promise<void>; waitForTimeout(ms: number): Promise<void>; screenshot(o: { path: string }): Promise<unknown>; url(): string };
type Browser = { newPage(o: { viewport: { width: number; height: number }; extraHTTPHeaders?: Record<string, string> }): Promise<Page>; close(): Promise<void> };

const SITE = process.env.QA_SITE_URL ?? "http://localhost:3001";
const CRM = process.env.CRM_PUBLIC_URL ?? "http://localhost:3002";
const MAILPIT = process.env.QA_MAILPIT_URL ?? "http://localhost:8025";
const RUN = Date.now().toString(36);
const DOMAIN = (company: string) => `${company}.qa-${RUN}.test`;
const started = new Date();
const log = (...a: unknown[]) => console.log(`[qa ${((Date.now() - started.getTime()) / 1000).toFixed(0)}s]`, ...a);

type Observation = { scenario: string; step: string; ok: boolean; detail?: string };
const observations: Observation[] = [];
const check = (scenario: string, step: string, ok: boolean, detail?: string) => {
  observations.push({ scenario, step, ok, detail });
  log(ok ? "✔" : "✘", scenario, "·", step, detail ? `· ${detail}` : "");
};

// ---------------------------------------------------------------- Mailpit
type MpSummary = { ID: string; Subject: string; To: { Address: string }[]; Created: string };
async function mpSearch(query: string): Promise<MpSummary[]> {
  const r = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(query)}&limit=200`);
  return ((await r.json()) as { messages: MpSummary[] }).messages ?? [];
}
async function mpMessage(id: string) {
  const m = (await (await fetch(`${MAILPIT}/api/v1/message/${id}`)).json()) as { HTML: string; Text: string; Subject: string; From: { Address: string; Name: string } };
  const headers = (await (await fetch(`${MAILPIT}/api/v1/message/${id}/headers`)).json()) as Record<string, string[]>;
  return { ...m, headers };
}
async function waitMail(to: string, subjectIncludes: string | RegExp, timeoutMs = 30_000) {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    const list = await mpSearch(`to:"${to}"`);
    const hit = list.find((m) => (typeof subjectIncludes === "string" ? m.Subject.includes(subjectIncludes) : subjectIncludes.test(m.Subject)));
    if (hit) return mpMessage(hit.ID);
    await new Promise((r) => setTimeout(r, 700));
  }
  return null;
}
const hrefs = (html: string) => [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&"));

// ---------------------------------------------------------------- reloj de los contactos de esta corrida
let shiftSql: string[] | null = null;
async function shiftBack(contactIds: string[], days: number) {
  if (!contactIds.length) return;
  if (!shiftSql) {
    const { rows } = await getPool().query<{ table_name: string; cols: string }>(
      `select c.table_name, string_agg(c.column_name, ',') cols from information_schema.columns c
       where c.table_schema='public' and c.data_type like 'timestamp%'
         and (c.table_name='contacts' or c.table_name in (select table_name from information_schema.columns where table_schema='public' and column_name='contact_id'))
       group by c.table_name`,
    );
    shiftSql = rows.map((r) => {
      const set = r.cols.split(",").map((col) => `"${col}" = "${col}" - ($2::float8 * interval '1 day')`).join(", ");
      return `update "${r.table_name}" set ${set} where ${r.table_name === "contacts" ? "id" : "contact_id"} = any($1)`;
    });
  }
  for (const q of shiftSql) await getPool().query(q, [contactIds, days]);
}
const engine = () => runEngine("script");
async function advance(ids: string[], days: number, times = 1) {
  for (let i = 0; i < times; i++) {
    await shiftBack(ids, days);
    await engine();
  }
}

// ---------------------------------------------------------------- formularios del sitio
type Person = { first: string; company: string; type: string; optIn: boolean; email: string };
// Empresa única por corrida: el CRM bloquea una segunda demo de la misma cuenta en 90 días (regla anti-abuso).
const person = (first: string, company: string, type: string, optIn: boolean): Person => ({
  first,
  company: `${company} QA ${RUN.toUpperCase()}`,
  type,
  optIn,
  email: `${first.toLowerCase()}@${DOMAIN(company.toLowerCase().replace(/[^a-z]/g, ""))}`,
});

async function main() {
  const out = join(process.cwd(), "qa-correos", new Date().toISOString().replace(/[:.]/g, "-"));
  mkdirSync(out, { recursive: true });

  // Ventana de envío abierta durante la prueba (se restaura al final).
  const [savedGeneral] = await db.select().from(settings).where(eq(settings.key, "general"));
  const general = { ...((savedGeneral?.value as Record<string, unknown>) ?? {}), sendWindowStart: 0, sendWindowEnd: 24 };
  await db.insert(settings).values({ key: "general", value: general }).onConflictDoUpdate({ target: settings.key, set: { value: general } });

  const browser = await chromium.launch();
  // Cada página es un visitante distinto (IP propia): el sitio limita 5 envíos por IP cada 10 minutos.
  let visitor = 0;
  const page = async () => browser.newPage({ viewport: { width: 1280, height: 900 }, extraHTTPHeaders: { "x-forwarded-for": `198.51.100.${++visitor}` } });
  try {
    await fetch(`${MAILPIT}/api/v1/messages`, { method: "DELETE" });

    async function fillContact(p: Awaited<ReturnType<typeof page>>, who: Person) {
      await p.fill("#firstName", who.first);
      await p.fill("#lastName", "Prueba QA");
      await p.fill("#company", who.company);
      await p.fill("#jobTitle", "Gerente de operaciones");
      await p.fill("#email", who.email);
      await p.selectOption("#companyType", who.type);
      await p.selectOption("#market", "ue");
      await p.selectOption("#traceabilityStatus", "parcial_manual");
      await p.check('input[name="consent"]');
      if (who.optIn) await p.check('input[name="marketingOptIn"]');
    }
    /** Abre el correo de confirmación recibido y sigue su enlace, como la persona. */
    async function confirmFromMail(scenario: string, who: Person) {
      const vf = await waitMail(who.email, "Confirme su correo");
      check(scenario, "llega el correo de confirmación (vf1)", Boolean(vf));
      const link = vf ? hrefs(vf.HTML).find((h) => h.includes("/confirmar?t=")) : undefined;
      check(scenario, "el correo trae el enlace de confirmación", Boolean(link));
      if (!link) return null;
      const p = await page();
      await p.goto(link);
      await p.waitForFunction(() => !document.body.innerText.includes("Confirmando su correo"), null, { timeout: 45_000 }).catch(() => {});
      const h = (await p.locator("h1, h2").first().textContent())?.trim() ?? "";
      check(scenario, "la página de confirmación responde", !/no es válido|venció|error/i.test(h), h);
      await p.screenshot({ path: join(out, `${scenario}-confirmado.png`) });
      return p;
    }
    async function contactId(email: string) {
      const [c] = await db.select({ id: contacts.id }).from(contacts).where(eq(contacts.email, email));
      return c?.id ?? null;
    }
    const hasMail = async (scenario: string, who: Person, subject: string | RegExp, label: string) => check(scenario, label, Boolean(await waitMail(who.email, subject, 15_000)));
    const templateSent = async (email: string, key: string) =>
      (await db.select({ id: emailMessages.id }).from(emailMessages).where(and(eq(emailMessages.toEmail, email), eq(emailMessages.templateKey, key)))).length > 0;

    // 1) Recurso con consentimiento → vf1 → descarga → w0 + n00 → nurturing WF-02 (n01…n09) → re-engagement WF-06
    const rita = person("Rita", "Cacao Recurso", "acopiador", true);
    {
      const p = await page();
      await p.goto(`${SITE}/recursos/checklist-eudr`);
      await fillContact(p, rita);
      await p.getByRole("button", { name: "Descargar el recurso" }).click();
      await p.waitForSelector(".verify", { timeout: 20_000 });
      check("recurso", "sin confirmar no hay descarga", (await p.getByRole("link", { name: /Descargar PDF/ }).count()) === 0);
      check("recurso", "sin confirmar no entra al CRM", (await contactId(rita.email)) === null);
      const c = await confirmFromMail("recurso", rita);
      check("recurso", "tras confirmar aparece la descarga", Boolean(c && (await c.getByRole("link", { name: /Descargar PDF/ }).count())));
      await hasMail("recurso", rita, "le damos la bienvenida", "bienvenida w0");
      await hasMail("recurso", rita, "Aquí tiene", "entrega del recurso n00");
      const id = (await contactId(rita.email))!;
      await advance([id], 3, 10);
      for (const k of ["n01", "n02_acopiador", "n03", "n04", "n05", "n06_acopiador", "n07", "n08", "n09"]) check("recurso", `nurturing ${k}`, await templateSent(rita.email, k));
      // 31 días sin interacción → WF-06
      await advance([id], 31);
      await advance([id], 8, 3);
      for (const k of ["r1", "r2", "r3"]) check("recurso", `re-engagement ${k}`, await templateSent(rita.email, k));
    }

    // 2) Contacto sin consentimiento → w0 + c1, handoff al comercial (int_handoff), sin marketing
    const carlos = person("Carlos", "Exportadora Contacto", "exportador", false);
    {
      const p = await page();
      await p.goto(`${SITE}/contacto`);
      await fillContact(p, carlos);
      await p.getByRole("button", { name: "Enviar y continuar" }).click();
      await p.waitForSelector(".verify", { timeout: 20_000 });
      await confirmFromMail("contacto", carlos);
      await hasMail("contacto", carlos, "le damos la bienvenida", "bienvenida w0");
      check("contacto", "confirmación de contacto c1", await templateSent(carlos.email, "c1"));
      const id = (await contactId(carlos.email))!;
      await advance([id], 3, 4);
      const mk = await db.select({ k: emailMessages.templateKey }).from(emailMessages).where(and(eq(emailMessages.toEmail, carlos.email), like(emailMessages.templateKey, "n%")));
      check("contacto", "sin consentimiento no recibe nurturing", mk.length === 0, mk.map((m) => m.k).join(","));
    }

    // 3) Demo guiada sin diagnóstico → w0 con botón al diagnóstico + d1 → el comercial agenda (d2) → recordatorio (d3) → no asistió (d4) / cierre
    const dora = person("Dora", "Exportadora Guiada", "exportador", true);
    {
      const p = await page();
      await p.goto(`${SITE}/demo`);
      await fillContact(p, dora);
      await p.getByRole("button", { name: "Solicitar demostración" }).click();
      await p.waitForSelector(".verify", { timeout: 20_000 });
      await confirmFromMail("demo-guiada", dora);
      const w0 = await waitMail(dora.email, "le damos la bienvenida");
      check("demo-guiada", "bienvenida w0 con botón al diagnóstico", Boolean(w0 && hrefs(w0.HTML).some((h) => h.includes("diagnostico") || h.includes("/r/"))));
      check("demo-guiada", "confirmación de la demo d1", await templateSent(dora.email, "d1"));
      check("demo-guiada", "no duplica con d1_diagnostico", !(await templateSent(dora.email, "d1_diagnostico")));
      const id = (await contactId(dora.email))!;
      const [h] = await db.select().from(handoffs).where(eq(handoffs.contactId, id));
      const [owner] = await db.select().from(users).where(eq(users.id, h.ownerId ?? "")).limit(1);
      const [admin] = owner ? [owner] : await db.select().from(users).where(eq(users.role, "SUPERADMIN")).limit(1);
      // Reunión para mañana (dentro de las 24 h): la siguiente pasada del motor envía el recordatorio.
      await scheduleDemo(h.id, new Date(Date.now() + 20 * 3600_000), "https://meet.example.test/qa", admin.id);
      check("demo-guiada", "agenda de la reunión d2", await templateSent(dora.email, "d2"));
      await engine();
      check("demo-guiada", "recordatorio d3", await templateSent(dora.email, "d3"));
      const [c] = await db.select().from(contacts).where(eq(contacts.id, id));
      for (const k of ["d4", "cierre", "d5"]) await sendTemplateToContact({ ...c, ownerId: h.ownerId ?? c.ownerId }, k, { workflow: "WF-04", userId: admin.id });
      for (const k of ["d4", "cierre", "d5"]) check("demo-guiada", `correo del comercial ${k}`, await templateSent(dora.email, k));
    }

    // 4) «Probar Terra Link 5 días» → diagnóstico + condiciones → dg1 + d1 + t0 → T1…T4, extensión desde el correo T3
    const diana = person("Diana", "Exportadora Autoservicio", "exportador", true);
    {
      const p = await page();
      await p.goto(SITE);
      await p.getByRole("link", { name: "Probar Terra Link 5 días" }).first().click();
      await p.waitForURL(/objetivo=demo/);
      if (await p.getByRole("button", { name: "Rechazar" }).count()) await p.getByRole("button", { name: "Rechazar" }).click();
      await p.getByRole("button", { name: "Empezar el diagnóstico" }).click();
      for (let step = 0; step < 12 && !(await p.locator("#firstName").count()); step++) {
        for (const fs of await p.locator("fieldset").all()) if (!(await fs.locator("input:checked").count())) await fs.locator("input").last().check();
        await p.getByRole("button", { name: "Continuar" }).click();
        await p.waitForTimeout(250);
      }
      await fillContact(p, diana);
      await p.getByRole("button", { name: /Confirmar mi correo/ }).click();
      check("autoservicio", "sin aceptar las condiciones no avanza", (await p.locator("#err-demoTerms").count()) > 0);
      await p.check('input[name="demoTerms"]');
      await p.getByRole("button", { name: /Confirmar mi correo/ }).click();
      await p.waitForSelector(".verify", { timeout: 20_000 });
      await confirmFromMail("autoservicio", diana);
      await hasMail("autoservicio", diana, "resultado de su diagnóstico", "resultado del diagnóstico dg1 (bienvenida)");
      check("autoservicio", "no recibe w0 además de dg1", !(await templateSent(diana.email, "w0_bienvenida")));
      const id = (await contactId(diana.email))!;
      const [t] = await db.select().from(trials).where(eq(trials.contactId, id));
      check("autoservicio", "decisión de la demo", Boolean(t), t ? `${t.decision} · ${t.status}` : "sin demo");
      if (t?.status === "PROVISIONADA" || t?.status === "ACTIVA") {
        check("autoservicio", "acceso t0", await templateSent(diana.email, "t0_demo_acceso"));
        const t0 = await waitMail(diana.email, "su demo de Terra Link está lista");
        const invite = t0 ? hrefs(t0.HTML).find((x) => x.includes("/invitacion")) : undefined;
        if (invite) {
          const p3 = await page();
          await p3.goto(invite);
          await p3.waitForSelector('input[type="password"]', { timeout: 20_000 }).catch(() => {});
          check("autoservicio", "el enlace de t0 abre Terra Link para crear la contraseña", (await p3.locator('input[type="password"]').count()) > 0, new URL(invite).origin);
          await p3.screenshot({ path: join(out, "autoservicio-invitacion.png") });
        } else check("autoservicio", "t0 trae el enlace de acceso", false);
        for (let d = 0; d < 4; d++) await advance([id], 1);
        for (const k of ["t1_demo_recordatorio", "t2_demo_caso", "t3_demo_vence"]) check("autoservicio", k, await templateSent(diana.email, k));
        const t3 = await waitMail(diana.email, "Su demo vence mañana");
        const ext = t3 ? hrefs(t3.HTML).find((x) => x.includes("demo-extension") || x.includes("/r/")) : undefined;
        if (ext) {
          const p2 = await page();
          await p2.goto(ext);
          if (await p2.getByRole("button", { name: "Pedir 2 días más" }).count()) {
            await p2.getByRole("button", { name: "Pedir 2 días más" }).click();
            await p2.waitForSelector(".notice", { timeout: 20_000 });
            check("autoservicio", "«Pedir 2 días más» desde el correo T3", true, (await p2.locator(".notice").textContent())?.trim());
          } else check("autoservicio", "«Pedir 2 días más» desde el correo T3", false, p2.url());
        } else check("autoservicio", "el correo T3 trae «Pedir 2 días más»", false);
        // La extensión toma el vencimiento real de Terra Link (no desplazado): se avanza hasta que vence.
        for (let d = 0; d < 10 && !(await templateSent(diana.email, "t4_demo_fin")); d++) await advance([id], 1);
        check("autoservicio", "fin de la demo t4", await templateSent(diana.email, "t4_demo_fin"));
      } else check("autoservicio", "demo otorgada automáticamente (A/B)", false, t ? `${t.decision} · ${(t.reasons as string[]).join(" / ")}` : "sin demo: ¿Terra Link en 4000?");
    }

    // 5) Diagnóstico sin demo, con consentimiento (productor) → dg1 → MQL o nurturing → baja desde el correo
    const pablo = person("Pablo", "Finca Productor", "productor", true);
    {
      const p = await page();
      await p.goto(`${SITE}/diagnostico`);
      if (await p.getByRole("button", { name: "Rechazar" }).count()) await p.getByRole("button", { name: "Rechazar" }).click();
      await p.getByRole("button", { name: "Empezar el diagnóstico" }).click();
      for (let step = 0; step < 12 && !(await p.locator("#firstName").count()); step++) {
        if (await p.locator('input[value="info"]').count()) await p.locator('input[value="info"]').check(); // «solo información»: sin demo
        for (const fs of await p.locator("fieldset").all()) if (!(await fs.locator("input:checked").count())) await fs.locator("input").first().check();
        await p.getByRole("button", { name: "Continuar" }).click();
        await p.waitForTimeout(250);
      }
      await fillContact(p, pablo);
      await p.getByRole("button", { name: /Confirmar mi correo/ }).click();
      await p.waitForSelector(".verify", { timeout: 20_000 });
      await confirmFromMail("diagnostico", pablo);
      await hasMail("diagnostico", pablo, "resultado de su diagnóstico", "resultado del diagnóstico dg1");
      const id = (await contactId(pablo.email))!;
      await advance([id], 3, 3);
      const sent = await db.select({ k: emailMessages.templateKey }).from(emailMessages).where(eq(emailMessages.toEmail, pablo.email));
      check("diagnostico", "entra al embudo (WF-02 o WF-03)", sent.some((s) => /^(n0|b1_|b2)/.test(s.k ?? "")), sent.map((s) => s.k).join(","));
      // Baja desde el enlace del último correo de marketing
      const mk = (await mpSearch(`to:"${pablo.email}"`)).find((m) => !/diagnóstico|Confirme/i.test(m.Subject));
      const msg = mk ? await mpMessage(mk.ID) : null;
      const unsub = msg ? hrefs(msg.HTML).find((h) => h.includes("/preferencias")) : undefined;
      if (unsub) {
        const p2 = await page();
        await p2.goto(unsub);
        await p2.check('input[value="baja"]');
        await p2.getByRole("button", { name: "Guardar preferencia" }).click();
        await p2.waitForSelector(".notice");
        const before = sent.length;
        await advance([id], 4, 3);
        const after = (await db.select({ k: emailMessages.templateKey }).from(emailMessages).where(eq(emailMessages.toEmail, pablo.email))).length;
        check("diagnostico", "tras darse de baja no recibe más marketing", after === before, `${before} → ${after}`);
      } else check("diagnostico", "el correo de marketing trae el enlace de baja", false);
    }

    // 6) Cobertura: correos que dependen de acciones manuales o casos poco frecuentes, con el mismo envío del CRM
    // Correos de esta corrida: los de sus contactos (sus fechas se desplazaron) y los internos enviados desde el inicio.
    const ofThisRun = or(like(emailMessages.toEmail, `%.qa-${RUN}.test`), gte(emailMessages.createdAt, started));
    const covered = new Set((await db.select({ k: emailMessages.templateKey }).from(emailMessages).where(ofThisRun)).map((r) => r.k));
    const [cov] = await db.select().from(contacts).where(eq(contacts.email, pablo.email));
    const covContact = { ...cov, suppressed: false, marketingOptIn: true, contentPreference: "todo" as const };
    const manual: string[] = [];
    for (const t of ALL_DEFAULT_TEMPLATES) {
      if (covered.has(t.key) || t.key === "vf1") continue;
      if (t.key.startsWith("int_")) {
        const [admin] = await db.select().from(users).where(eq(users.role, "SUPERADMIN")).limit(1);
        if (t.key === "int_alerta") await notify({ kind: "sistema", title: "Prueba QA de alerta", body: "Detalle de la alerta de prueba.", href: "/demos", userIds: [admin.id], dedupeKey: `qa:${RUN}`, email: true });
        continue;
      }
      const vars = { ...SAMPLE_VARS, asunto: "Novedades de Terra Link (prueba QA)", cuerpo: "Texto de una campaña de prueba." };
      await sendTemplateToContact(covContact, t.key, { workflow: t.workflow, vars, track: false });
      manual.push(t.key);
    }
    log("cobertura con envío directo:", manual.join(", "));

    // 7) El límite anti-abuso del sitio sigue activo: el sexto envío desde una misma IP en 10 minutos se rechaza.
    {
      const codes: number[] = [];
      for (let i = 0; i < 6; i++) {
        const r = await fetch(`${SITE}/api/leads`, { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.77" }, body: JSON.stringify({ website: "" }) });
        codes.push(r.status);
      }
      check("seguridad", "sexto envío desde la misma IP → 429", codes[5] === 429, codes.join(","));
    }

    // ---------------------------------------------------------------- revisión de cada correo enviado
    const rows = await db.select().from(emailMessages).where(ofThisRun);
    const results: { key: string; to: string; subject: string; status: string; delivered: boolean; problems: string[] }[] = [];
    for (const r of rows) {
      const problems: string[] = [];
      if (r.status !== "SENT") problems.push(`estado ${r.status}${r.error ? `: ${r.error}` : ""}`);
      const hit = (await mpSearch(`to:"${r.toEmail}"`)).find((m) => m.Subject === r.subject);
      const m = hit ? await mpMessage(hit.ID) : null;
      if (!m) problems.push("no llegó al buzón");
      else {
        const text = `${m.Subject}\n${m.HTML}\n${m.Text}`;
        const left = text.match(/\{\{\s*[a-z0-9_]+\s*\}\}/g);
        if (left) problems.push(`variables sin llenar: ${[...new Set(left)].join(" ")}`);
        if (/\[(Nombre|Razón social)\]/.test(text)) problems.push("dato de relleno [Nombre]/[Razón social]");
        if (/\bundefined\b|>null<|\bNaN\b/.test(text)) problems.push("valor vacío (undefined/null/NaN)");
        const marketing = !r.transactional;
        if (marketing && !m.headers["List-Unsubscribe"]) problems.push("marketing sin List-Unsubscribe");
        for (const h of hrefs(m.HTML)) {
          if (!/^https?:\/\/(localhost|127\.0\.0\.1)/.test(h)) continue;
          if (/\/confirmar\?|\/demo-extension\?|\/preferencias\?/.test(h)) continue; // ya probados con el navegador
          // Seguimiento de clics (/r/…): debe redirigir a un destino válido; los externos (WhatsApp, sitio público) no se abren.
          const res = await fetch(h, { redirect: "manual" }).catch(() => null);
          const rawLoc = res?.headers.get("location") ?? null;
          // Redirección relativa del sitio (p. ej. /soluciones/exportadores → /soluciones): se resuelve contra el enlace.
          const loc = rawLoc && rawLoc.startsWith("/") && !rawLoc.startsWith("/login") ? new URL(rawLoc, h).toString() : rawLoc;
          if (!res || res.status >= 400) problems.push(`enlace ${res?.status ?? "sin respuesta"}: ${h}`);
          else if (res.status >= 300 && loc?.startsWith("/login")) {
            // Avisos internos: piden iniciar sesión y deben volver exactamente al mismo destino.
            const u = new URL(h);
            const next = new URL(loc, CRM).searchParams.get("next");
            if (next !== `${u.pathname}${u.search}`) problems.push(`el inicio de sesión pierde el destino: ${u.pathname}${u.search} → ${next}`);
          }
          else if (res.status >= 300 && loc && /^https?:\/\/(localhost|127\.0\.0\.1)/.test(loc)) {
            const dest = await fetch(loc, { redirect: "follow" }).catch(() => null);
            if (!dest || dest.status >= 400) problems.push(`destino ${dest?.status ?? "sin respuesta"}: ${loc}`);
          } else if (res.status >= 300 && !/^(https?:|mailto:|tel:)/.test(loc ?? "")) problems.push(`redirección inválida: ${h} → ${loc}`);
        }
      }
      results.push({ key: r.templateKey ?? "?", to: r.toEmail.replace(/^(.).*?@/, "$1…@"), subject: r.subject, status: r.status, delivered: Boolean(m), problems });
    }
    const keysSent = new Set(results.filter((r) => r.delivered).map((r) => r.key));
    const missing = ALL_DEFAULT_TEMPLATES.map((t) => t.key).filter((k) => !keysSent.has(k));
    const failedObs = observations.filter((o) => !o.ok);
    const failedMail = results.filter((r) => r.problems.length);

    const md = [
      `# QA local de correos del CRM — ${started.toISOString()}`,
      "",
      `Corrida \`${RUN}\`. Buzón local Mailpit (${MAILPIT}); ningún correo salió a internet.`,
      "",
      `- Comprobaciones de flujo: **${observations.length - failedObs.length}/${observations.length}** correctas`,
      `- Correos enviados por SMTP y revisados: **${results.length - failedMail.length}/${results.length}** sin problemas`,
      `- Plantillas cubiertas: **${keysSent.size}/${ALL_DEFAULT_TEMPLATES.length}**${missing.length ? ` · sin cubrir: ${missing.join(", ")}` : ""}`,
      `- Enviadas en el paso de cobertura (acción manual o caso poco frecuente, con datos de ejemplo): ${manual.join(", ") || "ninguna"}`,
      "",
      "## Flujos",
      "",
      "| Escenario | Comprobación | Resultado | Detalle |",
      "|---|---|---|---|",
      ...observations.map((o) => `| ${o.scenario} | ${o.step} | ${o.ok ? "OK" : "**FALLA**"} | ${(o.detail ?? "").replace(/\|/g, "/")} |`),
      "",
      "## Correos",
      "",
      "| Plantilla | Para | Asunto | Resultado |",
      "|---|---|---|---|",
      ...results.map((r) => `| ${r.key} | ${r.to} | ${r.subject.replace(/\|/g, "/")} | ${r.problems.length ? `**${r.problems.join("; ").replace(/\|/g, "/")}**` : "OK"} |`),
    ].join("\n");
    writeFileSync(join(out, "informe.md"), md);
    writeFileSync(join(out, "informe.json"), JSON.stringify({ run: RUN, started, observations, results, missing, manual }, null, 2));
    log(`informe: ${join(out, "informe.md")}`);
    log(`flujos ${observations.length - failedObs.length}/${observations.length} · correos ${results.length - failedMail.length}/${results.length} · plantillas ${keysSent.size}/${ALL_DEFAULT_TEMPLATES.length}`);
    process.exitCode = failedObs.length || failedMail.length || missing.length ? 1 : 0;
  } finally {
    await browser.close();
    if (savedGeneral) await db.update(settings).set({ value: savedGeneral.value }).where(eq(settings.key, "general"));
    else await db.delete(settings).where(eq(settings.key, "general"));
    await getPool().end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
