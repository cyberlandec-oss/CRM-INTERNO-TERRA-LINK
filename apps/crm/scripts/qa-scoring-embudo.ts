/**
 * Prueba del Lead Scoring y la ubicación en el embudo, en local, desde las entradas reales del sitio (2026-12-27).
 *
 *  1. «Evaluar mi trazabilidad» desde la Home: diagnóstico sin pedir demo (exportador UE, ICP).
 *  2. La misma persona pide después una demostración con el formulario /demo: re-scoring y paso a ventas.
 *  3. Formulario /demo sin diagnóstico previo (otra empresa).
 *  4. Diagnóstico de un productor (fuera del ICP): puede sumar puntos, pero no pasa a MQL.
 *
 * Cada caso comprueba, contra las reglas de MKT-00 §6–§7:
 *  - Lead Score = Fit (formulario + diagnóstico ≤25, tope 40) + Engagement (tope 40) + Comercial (tope 20);
 *  - ciclo de vida: MQL = score ≥ 70 + ICP; SQL = ICP + intención comercial (+ score ≥ 50);
 *  - workflow: intención crítica o handoff → WF-04; MQL → BOFU; resto → nurturing WF-02/WF-03.
 * Requisitos: Mailpit, sitio 3001 y CRM 3002 (como scripts/qa-correos.ts). Informe en qa-correos/scoring-<fecha>/.
 */
import { createHash, randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { asc, eq } from "drizzle-orm";
import { db, getPool } from "@/db";
import { contacts, events, handoffs, sessions, users } from "@/db/schema";
import { getSetting } from "@/lib/settings";

type Locator = { count(): Promise<number>; textContent(): Promise<string | null>; filter(o: { hasText: string }): Locator; first(): Locator; last(): Locator; all(): Promise<Locator[]>; locator(s: string): Locator; check(): Promise<void>; click(): Promise<void> };
type Page = { goto(u: string): Promise<unknown>; fill(s: string, v: string): Promise<void>; selectOption(s: string, v: string): Promise<unknown>; check(s: string): Promise<void>; locator(s: string): Locator; getByRole(r: string, o: { name: string | RegExp }): Locator; waitForSelector(s: string, o?: { timeout?: number }): Promise<unknown>; waitForFunction(f: () => boolean, a: null, o: { timeout: number }): Promise<unknown>; waitForURL(u: RegExp, o?: { timeout?: number }): Promise<void>; waitForTimeout(ms: number): Promise<void>; screenshot(o: { path: string; fullPage?: boolean }): Promise<unknown>; close(): Promise<void> };
type Context = { newPage(): Promise<Page>; close(): Promise<void>; addCookies(c: { name: string; value: string; url: string }[]): Promise<void> };
type Browser = { newContext(o: { viewport: { width: number; height: number }; extraHTTPHeaders?: Record<string, string> }): Promise<Context>; close(): Promise<void> };
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium } = require("playwright") as { chromium: { launch: () => Promise<Browser> } };

const SITE = process.env.QA_SITE_URL ?? "http://localhost:3001";
const CRM = process.env.CRM_PUBLIC_URL ?? "http://localhost:3002";
const MAILPIT = process.env.QA_MAILPIT_URL ?? "http://localhost:8025";
const RUN = Date.now().toString(36);
const started = Date.now();
const checks: { scenario: string; check: string; ok: boolean; detail?: string }[] = [];
const rows: { scenario: string; fit: string; engagement: number; commercial: number; score: number; lifecycle: string; workflow: string; handoff: string }[] = [];
const log = (...a: unknown[]) => console.log(`[scoring ${((Date.now() - started) / 1000).toFixed(0)}s]`, ...a);
const check = (scenario: string, c: string, ok: boolean, detail?: string) => {
  checks.push({ scenario, check: c, ok, detail });
  log(ok ? "✔" : "✘", scenario, "·", c, detail ? `· ${detail}` : "");
};
const hrefs = (html: string) => [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&"));
const seenMail = new Set<string>();
/** Espera un correo NUEVO (no visto antes en esta corrida) con ese asunto. */
async function waitMail(to: string, subject: string, timeoutMs = 45_000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    const r = (await (await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}&limit=50`)).json()) as { messages: { ID: string; Subject: string }[] };
    const hit = r.messages?.find((m) => m.Subject.includes(subject) && !seenMail.has(m.ID));
    if (hit) {
      seenMail.add(hit.ID);
      return (await (await fetch(`${MAILPIT}/api/v1/message/${hit.ID}`)).json()) as { HTML: string };
    }
    await new Promise((res) => setTimeout(res, 800));
  }
  return null;
}

async function main() {
  const out = join(process.cwd(), "qa-correos", `scoring-${new Date().toISOString().replace(/[:.]/g, "-")}`);
  mkdirSync(out, { recursive: true });
  const cfg = await getSetting("scoring");
  const browser = await chromium.launch();
  let ip = 0;
  const newPage = async () => (await browser.newContext({ viewport: { width: 1280, height: 900 }, extraHTTPHeaders: { "x-forwarded-for": `198.51.100.${120 + ++ip}` } })).newPage();
  type Who = { first: string; company: string; type: string; email: string; job: string };
  const who = (first: string, company: string, type: string, job = "Gerente general"): Who => {
    const c = `${company} ${RUN.toUpperCase()}`;
    return { first, company: c, type, job, email: `${first.toLowerCase()}@${company.toLowerCase().replace(/[^a-z]/g, "")}-${RUN}.qa-${RUN}.test` };
  };
  async function fillContact(p: Page, w: Who) {
    await p.fill("#firstName", w.first);
    await p.fill("#lastName", "Prueba Scoring");
    await p.fill("#company", w.company);
    await p.fill("#jobTitle", w.job);
    await p.fill("#email", w.email);
    await p.selectOption("#companyType", w.type);
    await p.selectOption("#market", "ue");
    await p.selectOption("#traceabilityStatus", "parcial_manual");
    await p.check('input[name="consent"]');
    await p.check('input[name="marketingOptIn"]');
  }
  async function confirm(scenario: string, w: Who) {
    const vf = await waitMail(w.email, "Confirme su correo");
    const link = vf ? hrefs(vf.HTML).find((h) => h.includes("/confirmar?t=")) : undefined;
    check(scenario, "confirma su correo desde el mensaje recibido", Boolean(link));
    const p = await newPage();
    await p.goto(link!);
    await p.waitForFunction(() => !document.body.innerText.includes("Confirmando su correo"), null, { timeout: 60_000 });
    await p.waitForTimeout(1500); // el CRM procesa el ingreso y recalcula
    return p;
  }
  async function diagnosis(p: Page, w: Who, answer: "first" | "last", prefer: string[] = []) {
    if (await p.getByRole("button", { name: "Rechazar" }).count()) await p.getByRole("button", { name: "Rechazar" }).click();
    await p.getByRole("button", { name: "Empezar el diagnóstico" }).click();
    for (let i = 0; i < 12 && !(await p.locator("#firstName").count()); i++) {
      if (await p.locator('input[value="info"]').count()) await p.locator('input[value="info"]').check(); // «solo información»: no pide demo
      for (const v of prefer) if (await p.locator(`input[value="${v}"]`).count()) await p.locator(`input[value="${v}"]`).first().check();
      for (const fs of await p.locator("fieldset").all()) if (!(await fs.locator("input:checked").count())) await (answer === "first" ? fs.locator("input").first() : fs.locator("input").last()).check();
      await p.getByRole("button", { name: "Continuar" }).click();
      await p.waitForTimeout(250);
    }
    await fillContact(p, w);
    await p.getByRole("button", { name: /Confirmar mi correo/ }).click();
    await p.waitForSelector(".verify", { timeout: 20_000 });
  }
  async function demoForm(w: Who) {
    const p = await newPage();
    await p.goto(`${SITE}/demo`);
    await fillContact(p, w);
    await p.getByRole("button", { name: "Solicitar demostración" }).click();
    await p.waitForSelector(".verify", { timeout: 20_000 });
    await p.close();
  }
  /** Comprueba el puntaje con la fórmula de MKT-00 §6 a partir de las partes guardadas, y registra la fila del informe. */
  async function snapshot(scenario: string, email: string) {
    const [c] = await db.select().from(contacts).where(eq(contacts.email, email));
    if (!c) {
      check(scenario, "el CRM registra el contacto", false);
      return null;
    }
    const fit = Math.min(cfg.caps.fit, c.scoreFitForm + Math.min(cfg.diagnosisFitCap, c.scoreFitDiag));
    const expected = Math.min(100, fit + Math.min(cfg.caps.engagement, c.scoreEngagement) + Math.min(cfg.caps.commercial, c.scoreCommercial));
    check(scenario, "Lead Score = Fit + Engagement + Comercial con sus topes", c.leadScore === expected && c.scoreFit === fit, `${c.leadScore} = Fit ${c.scoreFit} (form ${c.scoreFitForm} + diag ${c.scoreFitDiag}) + Eng ${c.scoreEngagement} + Com ${c.scoreCommercial}`);
    const [h] = await db.select({ status: handoffs.status }).from(handoffs).where(eq(handoffs.contactId, c.id));
    rows.push({ scenario, fit: `${c.scoreFit} (${c.scoreFitForm}+${c.scoreFitDiag})`, engagement: c.scoreEngagement, commercial: c.scoreCommercial, score: c.leadScore, lifecycle: c.lifecycle, workflow: c.activeWorkflow ?? "—", handoff: h?.status ?? "—" });
    const evs = (await db.select({ type: events.type }).from(events).where(eq(events.contactId, c.id)).orderBy(asc(events.occurredAt))).map((e) => e.type);
    return { c, evs, handoff: h?.status ?? null };
  }
  /** Regla de ciclo de vida esperada, independiente del motor. */
  const expectedLifecycle = (c: { leadScore: number; icpValid: boolean; commercialIntent: boolean }) =>
    c.icpValid && c.commercialIntent && c.leadScore >= cfg.thresholds.sqlMinScore ? "SQL" : c.icpValid && c.leadScore >= cfg.thresholds.mql ? "MQL" : "LEAD";

  try {
    await fetch(`${MAILPIT}/api/v1/messages`, { method: "DELETE" });

    // 1. Home → «Evaluar mi trazabilidad» → diagnóstico sin demo
    const ana = who("Ana", "Exportadora Evaluacion", "exportador");
    {
      const p = await newPage();
      await p.goto(SITE);
      await p.waitForTimeout(2000); // hidratación y banner de cookies
      if (await p.getByRole("button", { name: "Rechazar" }).count()) await p.getByRole("button", { name: "Rechazar" }).click();
      await p.getByRole("link", { name: "Evaluar mi trazabilidad" }).last().click();
      await p.waitForURL(/\/diagnostico/);
      check("1 · Evaluación desde la Home", "el botón «Evaluar mi trazabilidad» de la Home abre el diagnóstico", true);
      // Lead educativo: evalúa sin urgencia (lo está considerando, plazo 3–6 meses) y pide solo información.
      await diagnosis(p, ana, "first", ["considerando", "3_6"]);
      await (await confirm("1 · Evaluación desde la Home", ana)).screenshot({ path: join(out, "1-resultado-diagnostico.png"), fullPage: true });
      const s = await snapshot("1 · Evaluación desde la Home", ana.email);
      if (s) {
        check("1 · Evaluación desde la Home", "registra diagnóstico iniciado y completado (+5 y +15 de engagement)", s.evs.includes("DIAGNOSIS_STARTED") && s.evs.includes("DIAGNOSIS_COMPLETED") && s.c.scoreEngagement >= 20);
        check("1 · Evaluación desde la Home", "el diagnóstico aporta Fit (máx. 25) además del formulario", s.c.scoreFitDiag > 0 && s.c.scoreFitDiag <= 25, `diag ${s.c.scoreFitDiag}`);
        check("1 · Evaluación desde la Home", "sin pedir demo no hay intención comercial ni SQL", !s.c.commercialIntent && s.c.lifecycle !== "SQL");
        check("1 · Evaluación desde la Home", "ciclo de vida según la regla MQL = score ≥ 70 + ICP", s.c.lifecycle === expectedLifecycle(s.c), `${s.c.lifecycle} con ${s.c.leadScore}`);
        check("1 · Evaluación desde la Home", "queda en el workflow que corresponde (nurturing o BOFU, no ventas)", Boolean(s.c.activeWorkflow) && s.c.activeWorkflow !== "WF-04", s.c.activeWorkflow ?? "—");
      }
    }

    // 2. La misma persona pide una demostración con el formulario /demo
    {
      const before = (await db.select({ score: contacts.leadScore, com: contacts.scoreCommercial }).from(contacts).where(eq(contacts.email, ana.email)))[0];
      await demoForm(ana);
      await (await confirm("2 · Evaluación + solicitud de demo", ana)).close();
      const s = await snapshot("2 · Evaluación + solicitud de demo", ana.email);
      if (s) {
        check("2 · Evaluación + solicitud de demo", "un solo contacto: el formulario actualiza el mismo registro", (await db.select({ id: contacts.id }).from(contacts).where(eq(contacts.email, ana.email))).length === 1);
        check("2 · Evaluación + solicitud de demo", "re-scoring: la demo suma puntos comerciales sobre el diagnóstico", s.c.leadScore > before.score && s.c.scoreCommercial > before.com, `${before.score} → ${s.c.leadScore}`);
        check("2 · Evaluación + solicitud de demo", "registra DEMO_REQUESTED con intención comercial", s.evs.includes("DEMO_REQUESTED") && s.c.commercialIntent);
        check("2 · Evaluación + solicitud de demo", "pasa a SQL (ICP + intención + score ≥ 50)", s.c.lifecycle === "SQL" && s.c.lifecycle === expectedLifecycle(s.c));
        check("2 · Evaluación + solicitud de demo", "se abre el handoff al comercial y entra en WF-04", Boolean(s.handoff) && s.c.activeWorkflow === "WF-04", `${s.handoff} · ${s.c.activeWorkflow}`);
        // Ficha del contacto en el CRM: «Por qué tiene este puntaje»
        const [u] = await db.select({ id: users.id }).from(users).limit(1);
        const token = randomBytes(32).toString("base64url");
        const th = createHash("sha256").update(token).digest("hex");
        await db.insert(sessions).values({ tokenHash: th, userId: u.id, expiresAt: new Date(Date.now() + 10 * 60_000), ip: "qa-local", userAgent: "qa-scoring-embudo" });
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
        await ctx.addCookies([{ name: "crm_session", value: token, url: CRM }]);
        const pc = await ctx.newPage();
        await pc.goto(`${CRM}/contactos/${s.c.id}`);
        await pc.waitForTimeout(1500);
        check("2 · Evaluación + solicitud de demo", "la ficha del CRM explica el puntaje por partes", (await pc.getByRole("heading", { name: "Por qué tiene este puntaje" }).count()) > 0);
        await pc.screenshot({ path: join(out, "2-crm-ficha-puntaje.png"), fullPage: true });
        await ctx.close();
        await db.delete(sessions).where(eq(sessions.tokenHash, th));
      }
    }

    // 3. Formulario /demo sin diagnóstico previo
    const beto = who("Beto", "Procesadora Directa", "procesador");
    {
      await demoForm(beto);
      await (await confirm("3 · Solo solicitud de demo", beto)).close();
      const s = await snapshot("3 · Solo solicitud de demo", beto.email);
      if (s) {
        check("3 · Solo solicitud de demo", "sin diagnóstico no hay Fit de diagnóstico ni engagement de diagnóstico", s.c.scoreFitDiag === 0 && !s.evs.includes("DIAGNOSIS_COMPLETED"));
        check("3 · Solo solicitud de demo", "la demo suma +12 comercial (intención crítica)", s.c.scoreCommercial >= 12 && s.c.commercialIntent);
        check("3 · Solo solicitud de demo", "ciclo de vida según la regla (SQL si ICP + intención + score ≥ 50)", s.c.lifecycle === expectedLifecycle(s.c), `${s.c.lifecycle} con ${s.c.leadScore}`);
        check("3 · Solo solicitud de demo", "intención crítica → WF-04 sin importar el score (MKT-00 §7)", s.c.activeWorkflow === "WF-04" && Boolean(s.handoff), `${s.handoff} · ${s.c.activeWorkflow}`);
      }
    }

    // 1b. Diagnóstico con señales de compra (compara alternativas ahora, plazo < 3 meses) sin pedir demo: MKT-05 §5
    const ciro = who("Ciro", "Exportadora Urgente", "exportador");
    {
      const p = await newPage();
      await p.goto(`${SITE}/diagnostico`);
      await diagnosis(p, ciro, "first", ["activo", "lt3"]);
      await (await confirm("1b · Evaluación con señales de compra", ciro)).close();
      const s = await snapshot("1b · Evaluación con señales de compra", ciro.email);
      if (s) {
        check("1b · Evaluación con señales de compra", "«comparamos alternativas ahora» marca intención comercial", s.c.commercialIntent && s.evs.includes("COMMERCIAL_INTENT_DETECTED"));
        check("1b · Evaluación con señales de compra", "pasa a SQL y a revisión de ventas (WF-04) aunque no pidió demo", s.c.lifecycle === expectedLifecycle(s.c) && s.c.lifecycle === "SQL" && s.c.activeWorkflow === "WF-04", `${s.c.lifecycle} · ${s.c.activeWorkflow}`);
      }
    }

    // 4. Productor (fuera del ICP) con diagnóstico avanzado
    const pia = who("Pia", "Finca Productora", "productor", "Propietaria");
    {
      const p = await newPage();
      await p.goto(`${SITE}/diagnostico`);
      await diagnosis(p, pia, "last");
      await (await confirm("4 · Productor fuera del ICP", pia)).close();
      const s = await snapshot("4 · Productor fuera del ICP", pia.email);
      if (s) {
        check("4 · Productor fuera del ICP", "el CRM lo marca fuera del ICP", !s.c.icpValid);
        check("4 · Productor fuera del ICP", "no pasa a MQL aunque sume puntos (MQL exige ICP)", s.c.lifecycle === "LEAD", `${s.c.leadScore} puntos · ${s.c.lifecycle}`);
      }
    }

    const ok = checks.every((c) => c.ok);
    const md = [
      `# Lead Scoring y embudo desde el sitio — ${new Date(started).toISOString()}`,
      "",
      `**Resultado: ${ok ? "APROBADA" : "FALLIDA"}** (${checks.filter((c) => c.ok).length}/${checks.length} comprobaciones). Todo en local; correos a Mailpit.`,
      "Reglas comprobadas (MKT-00 §6–§7): Lead Score = Fit ≤40 (formulario + diagnóstico ≤25) + Engagement ≤40 + Comercial ≤20 · MQL = score ≥ 70 + ICP · SQL = ICP + intención comercial (score ≥ 50) · intención crítica → WF-04.",
      "",
      "## Dónde queda cada lead",
      "",
      "| Caso | Fit (form+diag) | Engagement | Comercial | Lead Score | Ciclo de vida | Workflow | Handoff |",
      "|---|---|---|---|---|---|---|---|",
      ...rows.map((r) => `| ${r.scenario} | ${r.fit} | ${r.engagement} | ${r.commercial} | **${r.score}** | ${r.lifecycle} | ${r.workflow} | ${r.handoff} |`),
      "",
      "## Comprobaciones",
      "",
      "| Caso | Comprobación | Resultado | Detalle |",
      "|---|---|---|---|",
      ...checks.map((c) => `| ${c.scenario} | ${c.check} | ${c.ok ? "OK" : "**FALLA**"} | ${(c.detail ?? "").replace(/\|/g, "/")} |`),
    ].join("\n");
    writeFileSync(join(out, "informe.md"), md);
    log(`informe: ${join(out, "informe.md")}`);
    log(`resultado ${ok ? "APROBADA" : "FALLIDA"} · ${checks.filter((c) => c.ok).length}/${checks.length}`);
    process.exitCode = ok ? 0 : 1;
  } finally {
    await browser.close();
    await getPool().end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
