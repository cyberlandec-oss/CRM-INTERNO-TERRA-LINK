/**
 * Prueba local de punta a punta: landing de campaña «checklist-eudr» (apps/landings) → CRM (27-12-2026).
 * Anuncio de LinkedIn con UTM → formulario en 2 pasos → correo de confirmación (enlace a la propia landing) →
 * confirmación → descarga del PDF → contacto en el CRM con la campaña, la página de la landing y el correo verificado.
 * También: noindex, sin enlaces al sitio salvo privacidad, variante por red, prueba rápida y botón fijo en celular.
 * Requiere CRM en :3002 (CRM_VERIFY_TEST_LINKS=1, LANDINGS_URL=http://localhost:3003) y landings en :3003.
 * Usa un correo «+test» (excluido de los dashboards) y al terminar borra solo lo que creó.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { db, getPool } from "@/db";
import { accounts, contacts, events, pendingSubmissions } from "@/db/schema";

type Loc = { first(): Loc; nth(i: number): Loc; locator(s: string): Loc; click(): Promise<void>; fill(v: string): Promise<void>; check(): Promise<void>; selectOption(v: string): Promise<unknown>; textContent(): Promise<string | null>; getAttribute(n: string): Promise<string | null>; isVisible(): Promise<boolean>; count(): Promise<number> };
type Page = {
  goto(u: string): Promise<{ headers(): Record<string, string>; status(): number } | null>; locator(s: string): Loc; getByRole(r: string, o: { name: string | RegExp }): Loc;
  waitForSelector(s: string, o?: { timeout?: number }): Promise<unknown>; screenshot(o: { path: string; fullPage?: boolean }): Promise<unknown>;
  evaluate<T>(f: () => T): Promise<T>; waitForTimeout(ms: number): Promise<void>; on(e: string, f: (x: { type?(): string; text?(): string; message?: string }) => void): void;
  request: { get(u: string): Promise<{ status(): number; headers(): Record<string, string> }> };
};
type Ctx = { newPage(): Promise<Page>; close(): Promise<void> };
type Browser = { newContext(o: Record<string, unknown>): Promise<Ctx>; close(): Promise<void> };
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium, devices } = require("playwright") as { chromium: { launch: () => Promise<Browser> }; devices: Record<string, Record<string, unknown>> };

const LP = process.env.LANDINGS_URL ?? "http://localhost:3003";
const RUN = Date.now().toString(36);
const EMAIL = `qa.lp.${RUN}+test@exportadoracacao.test`;
const checks: { check: string; ok: boolean; detail?: string }[] = [];
const check = (c: string, ok: boolean, detail?: string) => { checks.push({ check: c, ok, detail }); console.log(ok ? "✔" : "✘", c, detail ? `· ${detail}` : ""); };

async function main() {
  const out = join(process.cwd(), "qa-correos", `landing-checklist-${new Date().toISOString().replace(/[:.]/g, "-")}`);
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const errors: string[] = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e.message)));
    p.on("console", (m) => { if (m.type?.() === "error") errors.push(m.text?.() ?? ""); });

    // 1. Llegada desde un anuncio de LinkedIn
    const url = `${LP}/checklist-eudr?utm_source=linkedin&utm_medium=pagado&utm_campaign=in_eudr_checklist_2027q1&utm_content=video_a`;
    const res = await p.goto(url);
    check("la landing responde 200", res?.status() === 200);
    check("no indexable (X-Robots-Tag noindex)", /noindex/.test(res?.headers()["x-robots-tag"] ?? ""));
    const meta = await p.evaluate(() => document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "");
    check("meta robots noindex", /noindex/.test(meta), meta);
    const h1 = (await p.locator("h1").first().textContent()) ?? "";
    check("variante LinkedIn del titular", h1.includes("¿Las tiene hoy?"), h1);
    const links = await p.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href") ?? ""));
    const outside = links.filter((h) => !h.startsWith("#") && !/\/privacidad$/.test(h));
    check("sin menú ni enlaces al sitio (solo #formulario y privacidad)", outside.length === 0, outside.join(", ") || `${links.length} enlaces`);
    const root = await p.request.get(`${LP}/`);
    check("la raíz no lista campañas (404)", root.status() === 404);
    const robots = await p.request.get(`${LP}/robots.txt`);
    check("robots.txt responde", robots.status() === 200);

    // 2. Prueba rápida (todo en el navegador)
    for (let i = 0; i < 8; i++) await p.locator(".lp-quiz__item").nth(i).locator(".lp-seg__b--si").click();
    const ring = (await p.locator(".lp-ring span").textContent()) ?? "";
    check("prueba rápida: 8 «Sí» = 100 %", ring.trim() === "100%", ring);

    // 3. Formulario en dos pasos
    await p.getByRole("button", { name: /Continuar/ }).click();
    check("paso 1 vacío: muestra errores", (await p.locator(".lp-err").count()) >= 3);
    await p.locator('input[name="firstName"]').fill("Lucía");
    await p.locator('input[name="lastName"]').fill("Prueba Landing");
    await p.locator('input[name="email"]').fill(EMAIL);
    await p.getByRole("button", { name: /Continuar/ }).click();
    check("pasa al paso 2", await p.locator('input[name="company"]').isVisible());
    await p.locator('input[name="company"]').fill("Exportadora Cacao QA");
    await p.locator('input[name="jobTitle"]').fill("Jefa de calidad");
    await p.locator('select[name="companyType"]').selectOption("exportador");
    await p.locator('select[name="market"]').selectOption("ue");
    await p.locator('select[name="traceabilityStatus"]').selectOption("parcial_manual");
    await p.getByRole("button", { name: /checklist gratis|Quiero/ }).click();
    check("sin aceptar privacidad no envía", ((await p.locator(".lp-err").first().textContent()) ?? "").includes("aceptación"));
    await p.locator('input[name="consent"]').check();
    await p.locator('input[name="marketingOptIn"]').check();
    await p.screenshot({ path: join(out, "1-paso2.png") });
    await p.getByRole("button", { name: /checklist gratis|Quiero/ }).click();
    await p.waitForSelector(".lp-form--done", { timeout: 20_000 });
    check("pantalla «Revise su correo»", ((await p.locator(".lp-form--done h2").textContent()) ?? "").includes("Revise su correo"));
    await p.screenshot({ path: join(out, "2-revise-correo.png") });
    const link = (await p.locator(".lp-form__test a").getAttribute("href")) ?? "";
    check("el enlace de confirmación vuelve a la landing", link.startsWith(`${LP}/confirmar?t=`));

    const [pending] = await db.select().from(pendingSubmissions).where(eq(pendingSubmissions.email, EMAIL));
    check("CRM: envío pendiente de confirmar (tipo recurso)", pending?.kind === "resource" && !pending.confirmedAt);
    const [before] = await db.select({ id: contacts.id }).from(contacts).where(eq(contacts.email, EMAIL));
    check("CRM: aún no hay contacto antes de confirmar", !before);

    await p.getByRole("button", { name: /Reenviar/ }).click();
    await p.waitForTimeout(1200);
    const resendMsg = (await p.locator(".lp-form--done .lp-form__small").nth(1).textContent()) ?? "";
    check("reenviar respeta la espera del CRM", /Espere|nuevo/.test(resendMsg), resendMsg);

    // 4. Confirmación y descarga
    await p.goto(link);
    await p.waitForSelector(".lp-okmark", { timeout: 20_000 });
    const href = (await p.locator(".lp-confirm__body a[download]").getAttribute("href")) ?? "";
    check("confirmación entrega el checklist", href === "/archivos/checklist-preparacion-eudr-agrodevec.pdf", href);
    await p.screenshot({ path: join(out, "3-confirmado.png") });
    const pdf = await p.request.get(`${LP}${href}`);
    check("el PDF descarga (application/pdf)", pdf.status() === 200 && /pdf/.test(pdf.headers()["content-type"] ?? ""));

    // 5. En el CRM
    const [c] = await db.select().from(contacts).where(eq(contacts.email, EMAIL));
    check("CRM: contacto creado al confirmar", Boolean(c));
    if (c) {
      check("CRM: correo verificado", Boolean(c.emailVerifiedAt));
      check("CRM: campaña de LinkedIn registrada", c.lastUtmSource === "linkedin" && c.lastUtmMedium === "pagado" && c.lastUtmCampaign === "in_eudr_checklist_2027q1" && c.lastUtmContent === "video_a", `${c.lastUtmSource}/${c.lastUtmMedium}/${c.lastUtmCampaign}/${c.lastUtmContent}`);
      check("CRM: página de la landing en la atribución", (c.lastTouch as { page?: string } | null)?.page === "lp:/checklist-eudr");
      check("CRM: tipo, mercado y trazabilidad", c.companyType === "exportador" && c.market === "ue" && c.traceabilityStatus === "parcial_manual");
      const ev = await db.select({ type: events.type }).from(events).where(eq(events.contactId, c.id));
      const types = ev.map((e) => e.type);
      check("CRM: eventos FORM_SUBMITTED y CONTENT_DOWNLOADED", types.includes("FORM_SUBMITTED") && types.includes("CONTENT_DOWNLOADED"), [...new Set(types)].join(", "));
    }
    await ctx.close();

    // 6. Meta en celular
    const m = await browser.newContext({ ...devices["iPhone 13"] });
    const q = await m.newPage();
    await q.goto(`${LP}/checklist-eudr?utm_source=instagram&utm_medium=pagado&utm_campaign=in_eudr_checklist_2027q1`);
    check("variante Meta del titular", ((await q.locator("h1").first().textContent()) ?? "").includes("puede entrar a Europa"));
    const formTop = await q.evaluate(() => document.getElementById("formulario")!.getBoundingClientRect().top);
    check("celular: el formulario empieza dentro de la primera pantalla y media", formTop < 844 * 1.5, `${Math.round(formTop)} px`);
    await q.evaluate(() => scrollTo(0, 2600));
    await q.waitForTimeout(600);
    check("celular: botón fijo visible al bajar", await q.evaluate(() => document.querySelector(".lp-sticky")!.classList.contains("is-on")));
    await q.screenshot({ path: join(out, "4-movil-boton-fijo.png") });
    await m.close();
    check("sin errores en la consola del navegador", errors.length === 0, errors.slice(0, 2).join(" | "));
  } finally {
    // Borra solo lo que creó esta prueba (el contacto arrastra sus eventos).
    const [mine] = await db.select({ accountId: contacts.accountId }).from(contacts).where(eq(contacts.email, EMAIL));
    await db.delete(contacts).where(eq(contacts.email, EMAIL));
    if (mine?.accountId) {
      const others = await db.select({ id: contacts.id }).from(contacts).where(eq(contacts.accountId, mine.accountId)).limit(1);
      if (!others.length) await db.delete(accounts).where(eq(accounts.id, mine.accountId));
    }
    await db.delete(pendingSubmissions).where(eq(pendingSubmissions.email, EMAIL));
    await browser.close();
    const ok = checks.filter((x) => x.ok).length;
    writeFileSync(join(out, "resultado.json"), JSON.stringify({ ok, total: checks.length, checks: checks.map((x) => ({ ...x, detail: x.detail?.replace(EMAIL, "[correo de prueba]") })) }, null, 2));
    console.log(`Resultado: ${ok}/${checks.length}`, out);
    if (ok !== checks.length) process.exitCode = 1;
    await getPool().end();
  }
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
