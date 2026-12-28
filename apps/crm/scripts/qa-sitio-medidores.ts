/**
 * Prueba local de los medidores de campañas (LinkedIn y Meta) en el sitio público (apps/marketing).
 * - No se cargan antes de decidir, ni al rechazar, ni con GPC, ni en páginas con códigos personales (/confirmar, /preferencias).
 * - Con permiso de Marketing: PageView; formulario de demo enviado = conversión 33283402 (LinkedIn) y «Lead» (Meta);
 *   clic en WhatsApp = conversión 33283410 (LinkedIn) y «Contact» (Meta).
 * - CSP abierta solo a esas redes; política de privacidad y de cookies mencionan a LinkedIn y Meta.
 * Requiere el sitio en :3000 (CRM_URL al CRM local, SKIP_MX_CHECK=1) y el CRM en :3002 (CRM_VERIFY_TEST_LINKS=1).
 * LinkedIn, Meta y WhatsApp se simulan en el navegador. Usa un correo «+test» y borra solo lo que creó.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { db, getPool } from "@/db";
import { pendingSubmissions } from "@/db/schema";

type Loc = { first(): Loc; getAttribute(n: string): Promise<string | null>; nth(i: number): Loc; click(): Promise<void>; fill(v: string): Promise<void>; check(): Promise<void>; selectOption(v: string): Promise<unknown>; textContent(): Promise<string | null>; isVisible(): Promise<boolean>; getByRole(r: string, o: { name: string | RegExp }): Loc };
type Route = { fulfill(o: { status: number; body: string; contentType?: string }): Promise<void> };
type Page = {
  goto(u: string): Promise<{ headers(): Record<string, string>; status(): number } | null>; locator(s: string): Loc; getByRole(r: string, o: { name: string | RegExp }): Loc;
  evaluate<T>(f: () => T): Promise<T>; waitForTimeout(ms: number): Promise<void>; waitForSelector(s: string, o?: { timeout?: number }): Promise<unknown>;
  on(e: string, f: (x: { type?(): string; text?(): string; message?: string; url?(): string }) => void): void;
  route(re: RegExp, h: (r: Route) => Promise<void>): Promise<void>; addInitScript(f: () => void): Promise<void>; screenshot(o: { path: string; fullPage?: boolean }): Promise<unknown>;
};
type Ctx = { newPage(): Promise<Page>; close(): Promise<void> };
type Browser = { newContext(o: Record<string, unknown>): Promise<Ctx>; close(): Promise<void> };
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium } = require("playwright") as { chromium: { launch: () => Promise<Browser> } };

const SITE = process.env.SITE_URL_QA ?? "http://localhost:3000";
const EMAIL = `qa.sitio.medidores.${Date.now().toString(36)}+test@exportadoracacao.test`;
const PIXEL = /snap\.licdn\.com|px\.ads\.linkedin\.com|connect\.facebook\.net|www\.facebook\.com/;
const checks: { check: string; ok: boolean; detail?: string }[] = [];
const check = (c: string, ok: boolean, detail?: string) => { checks.push({ check: c, ok, detail }); console.log(ok ? "✔" : "✘", c, detail ? `· ${detail}` : ""); };
type W = { fbq?: { queue?: unknown[][] }; lintrk?: { q?: unknown[][] } };
const fbq = (p: Page) => p.evaluate(() => ((window as unknown as W).fbq?.queue ?? []).map((a) => String(a[1])));
const convs = (p: Page) => p.evaluate(() => ((window as unknown as W).lintrk?.q ?? []).map((a) => Number((a[1] as { conversion_id?: number } | undefined)?.conversion_id ?? 0)));
const accepted = () => localStorage.setItem("agrodevec.consent.v1", JSON.stringify({ necessary: true, analytics: true, marketing: true, decidedAt: new Date().toISOString() }));

async function open(browser: Browser, errors: string[]) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  const p = await ctx.newPage();
  const hits: string[] = [];
  p.on("pageerror", (e) => errors.push(String(e.message)));
  p.on("console", (m) => { if (m.type?.() === "error") errors.push(m.text?.() ?? ""); });
  p.on("request", (r) => { const u = r.url?.() ?? ""; if (PIXEL.test(u)) hits.push(u); });
  await p.route(PIXEL, (r) => r.fulfill({ status: 200, body: "", contentType: "text/javascript" }));
  await p.route(/wa\.me/, (r) => r.fulfill({ status: 200, body: "ok", contentType: "text/plain" }));
  return { ctx, p, hits };
}

async function main() {
  const out = join(process.cwd(), "qa-correos", `sitio-medidores-${new Date().toISOString().replace(/[:.]/g, "-")}`);
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const errors: string[] = [];
  try {
    // 1. Sin decidir y al rechazar
    {
      const { ctx, p, hits } = await open(browser, errors);
      const res = await p.goto(`${SITE}/`);
      const csp = res?.headers()["content-security-policy"] ?? "";
      check("CSP del sitio abre solo LinkedIn y Meta", csp.includes("https://snap.licdn.com") && csp.includes("https://connect.facebook.net") && !csp.includes("*"));
      await p.waitForTimeout(800);
      check("sin medidores antes de decidir", hits.length === 0, hits[0]);
      const banner = (await p.locator(".consent").first().textContent()) ?? "";
      check("el aviso de cookies menciona LinkedIn y Meta", banner.includes("LinkedIn") && banner.includes("Meta"));
      await p.locator(".consent").getByRole("button", { name: "Rechazar" }).click();
      await p.waitForTimeout(600);
      check("al rechazar no se carga ningún medidor", hits.length === 0, hits[0]);
      await ctx.close();
    }
    // 2. Con permiso: carga, WhatsApp y demo
    {
      const { ctx, p, hits } = await open(browser, errors);
      await p.goto(`${SITE}/`);
      await p.locator(".consent").getByRole("button", { name: "Aceptar" }).click();
      await p.waitForTimeout(700);
      check("al aceptar se cargan LinkedIn (10368266) y Meta", hits.some((u) => /licdn/.test(u)) && hits.some((u) => /facebook/.test(u)) && (await p.evaluate(() => (window as unknown as { _linkedin_partner_id?: string })._linkedin_partner_id)) === "10368266");
      const init = await p.evaluate(() => ((window as unknown as W).fbq?.queue ?? []).find((a) => a[0] === "init")?.[1]);
      check("píxel de Meta 2315244469256443 con PageView", init === "2315244469256443" && (await fbq(p)).includes("PageView"));
      await p.evaluate(() => window.addEventListener("click", (e) => { if ((e.target as Element).closest(".wa-float")) e.preventDefault(); }, true));
      await p.locator(".wa-float").click();
      check("clic en WhatsApp: conversión 33283410 y «Contact»", (await convs(p)).includes(33283410) && (await fbq(p)).includes("Contact"));
      check("visitar una página no dispara la conversión de demo", !(await convs(p)).includes(33283402));

      await p.goto(`${SITE}/demo`);
      await p.waitForTimeout(500);
      await p.locator('input[name="firstName"]').fill("Lucía");
      await p.locator('input[name="lastName"]').fill("Prueba Medidores");
      await p.locator('input[name="email"]').fill(EMAIL);
      await p.locator('input[name="company"]').fill("Exportadora Cacao QA");
      await p.locator('input[name="jobTitle"]').fill("Jefa de calidad");
      await p.locator('select[name="companyType"]').selectOption("exportador");
      await p.locator('select[name="market"]').selectOption("ue");
      await p.locator('select[name="traceabilityStatus"]').selectOption("parcial_manual");
      await p.locator('input[name="consent"]').check();
      check("antes de enviar no hay conversión de demo", !(await convs(p)).includes(33283402));
      await p.getByRole("button", { name: /Solicitar demostración/ }).click();
      await p.waitForTimeout(2500);
      const [pending] = await db.select().from(pendingSubmissions).where(eq(pendingSubmissions.email, EMAIL));
      check("CRM: solicitud de demo pendiente de confirmar", pending?.kind === "demo");
      check("demo enviada con éxito: conversión 33283402 y «Lead»", (await convs(p)).includes(33283402) && (await fbq(p)).includes("Lead"));
      await p.screenshot({ path: join(out, "1-demo-enviada.png") });

      // Con permiso, igual no se cargan en páginas con códigos personales.
      const before = hits.length;
      await p.goto(`${SITE}/confirmar?t=codigo-de-prueba-no-valido-123456`);
      await p.waitForTimeout(1500);
      check("/confirmar: nunca se cargan medidores (aun con permiso)", hits.length === before && !(await p.evaluate(() => Boolean((window as unknown as W).fbq))));
      await p.goto(`${SITE}/preferencias?t=codigo-de-prueba-no-valido-123456`);
      await p.waitForTimeout(1200);
      check("/preferencias: nunca se cargan medidores (aun con permiso)", hits.length === before && !(await p.evaluate(() => Boolean((window as unknown as W).fbq))));
      await ctx.close();
    }
    // 3. GPC
    {
      const { ctx, p, hits } = await open(browser, errors);
      await p.addInitScript(() => Object.defineProperty(navigator, "globalPrivacyControl", { value: true }));
      await p.addInitScript(accepted);
      await p.goto(`${SITE}/plataforma`);
      await p.waitForTimeout(1000);
      check("con Global Privacy Control no se cargan medidores aunque se acepte", hits.length === 0, hits[0]);
      await ctx.close();
    }
    // 4. Mensaje de WhatsApp según la página
    {
      const { ctx, p } = await open(browser, errors);
      const msgOf = async (sel = ".wa-float") => decodeURIComponent(((await p.locator(sel).first().getAttribute("href")) ?? "").split("?text=")[1] ?? "");
      const casos: [string, string, string][] = [
        ["/", "la página de *Inicio* del sitio web", "Ref: WEB-INICIO"],
        ["/plataforma", "la página de *Plataforma* del sitio web", "Ref: WEB-PLATAFORMA"],
        ["/precios", "la página de *Precios* del sitio web", "Ref: WEB-PRECIOS"],
        ["/soluciones/cooperativas", "*Soluciones · Acopiadores, cooperativas y asociaciones*", "Ref: WEB-SOLUCIONES"],
        ["/recursos/checklist-eudr", "la página del recurso *Checklist de preparación EUDR*", "Ref: WEB-RECURSOS"],
        ["/contacto", "la página de *Contacto* del sitio web", "Ref: WEB-CONTACTO"],
      ];
      for (const [ruta, donde, ref] of casos) {
        await p.goto(`${SITE}${ruta}`);
        await p.waitForTimeout(400);
        const m = await msgOf();
        check(`WhatsApp desde ${ruta}: saludo, página y referencia`, m.startsWith("Hola, equipo de AGRODEVEC") && m.includes(donde) && m.endsWith(ref), m.replace(/\n/g, " / "));
      }
      const pie = await msgOf("footer a[href^='https://wa.me/']");
      check("enlace de WhatsApp del pie de página con la misma página", pie.includes("*Contacto*") && pie.endsWith("Ref: WEB-CONTACTO"));
      await p.goto(`${SITE}/blog`);
      const slug = await p.evaluate(() => document.querySelector<HTMLAnchorElement>("main a[href^='/blog/']")?.getAttribute("href") ?? "");
      await p.goto(`${SITE}${slug}`);
      await p.waitForTimeout(500);
      const h1 = ((await p.locator("main h1").first().textContent()) ?? "").trim();
      const mb = await msgOf();
      check("WhatsApp desde un artículo: título del artículo", Boolean(h1) && mb.includes(`el artículo *${h1}* del blog de Terra Link.`) && mb.endsWith("Ref: WEB-BLOG"), mb.replace(/\n/g, " / "));
      await p.goto(`${SITE}/precios?utm_source=linkedin&utm_medium=paid_social&utm_campaign=qa`);
      await p.waitForTimeout(500);
      check("llegada desde un anuncio: la referencia indica la red", (await msgOf()).endsWith("Ref: WEB-PRECIOS · LinkedIn"));
      await ctx.close();
    }
    // 5. Políticas
    {
      const { ctx, p } = await open(browser, errors);
      await p.goto(`${SITE}/privacidad`);
      const priv = (await p.locator("main").first().textContent()) ?? "";
      check("política de privacidad menciona LinkedIn y Meta (medición de campañas)", priv.includes("LinkedIn Ireland") && priv.includes("Meta Platforms Ireland") && priv.includes("Medición de campañas"));
      await p.goto(`${SITE}/cookies`);
      const ck = (await p.locator("main").first().textContent()) ?? "";
      check("política de cookies describe el Insight Tag y el píxel de Meta", ck.includes("Insight Tag") && ck.includes("píxel de Meta"));
      await ctx.close();
    }
    const real = errors.filter((e) => !/Failed to load resource/.test(e));
    check("sin errores de JavaScript en el navegador", real.length === 0, real.slice(0, 2).join(" | "));
  } finally {
    await db.delete(pendingSubmissions).where(eq(pendingSubmissions.email, EMAIL));
    await browser.close();
    const ok = checks.filter((x) => x.ok).length;
    writeFileSync(join(out, "resultado.json"), JSON.stringify({ ok, total: checks.length, checks }, null, 2));
    console.log(`Resultado: ${ok}/${checks.length}`, out);
    if (ok !== checks.length) process.exitCode = 1;
    await getPool().end();
  }
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
