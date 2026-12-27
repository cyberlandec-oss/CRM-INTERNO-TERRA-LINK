/**
 * Prueba local de punta a punta de las landings de campaña (apps/landings) → CRM.
 * Por cada landing: anuncio con UTM → aviso de cookies → formulario en 2 pasos → correo de confirmación (enlace a la
 * propia landing) → confirmación → descarga del PDF o solicitud de demo registrada → contacto en el CRM con la campaña,
 * la página y el correo verificado. Conversiones de LinkedIn con los identificadores reales: demo (33283402) y WhatsApp (33283410).
 * También: noindex, sin enlaces al sitio salvo privacidad y cookies, variantes por red, herramienta interactiva,
 * botón fijo en celular, y píxeles de LinkedIn y Meta: solo con permiso de Marketing, nunca con GPC, se retiran al revocar.
 * Requiere CRM en :3002 (CRM_VERIFY_TEST_LINKS=1, LANDINGS_URL=http://localhost:3003) y landings en :3003 (identificadores
 * de medidores por defecto).
 * Los dominios de LinkedIn y Meta se simulan en el navegador: la prueba no contacta a esas redes.
 * Usa correos «+test» (excluidos de los dashboards) y al terminar borra solo lo que creó.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { eq, inArray } from "drizzle-orm";
import { db, getPool } from "@/db";
import { accounts, contacts, events, pendingSubmissions } from "@/db/schema";

type Loc = { first(): Loc; nth(i: number): Loc; locator(s: string): Loc; getByRole(r: string, o: { name: string | RegExp }): Loc; click(): Promise<void>; fill(v: string): Promise<void>; check(): Promise<void>; uncheck(): Promise<void>; selectOption(v: string): Promise<unknown>; textContent(): Promise<string | null>; getAttribute(n: string): Promise<string | null>; isVisible(): Promise<boolean>; count(): Promise<number> };
type Route = { fulfill(o: { status: number; body: string; contentType?: string }): Promise<void> };
type Page = {
  goto(u: string): Promise<{ headers(): Record<string, string>; status(): number } | null>; locator(s: string): Loc; getByRole(r: string, o: { name: string | RegExp }): Loc;
  waitForSelector(s: string, o?: { timeout?: number }): Promise<unknown>; screenshot(o: { path: string; fullPage?: boolean }): Promise<unknown>;
  evaluate<T>(f: () => T): Promise<T>; waitForTimeout(ms: number): Promise<void>; waitForLoadState(s: string): Promise<void>;
  on(e: string, f: (x: { type?(): string; text?(): string; message?: string; url?(): string }) => void): void;
  route(re: RegExp, h: (r: Route) => Promise<void>): Promise<void>; addInitScript(f: () => void): Promise<void>;
  request: { get(u: string): Promise<{ status(): number; headers(): Record<string, string> }> };
};
type Ctx = { newPage(): Promise<Page>; close(): Promise<void> };
type Browser = { newContext(o: Record<string, unknown>): Promise<Ctx>; close(): Promise<void> };
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium, devices } = require("playwright") as { chromium: { launch: () => Promise<Browser> }; devices: Record<string, Record<string, unknown>> };

const LP = process.env.LANDINGS_URL ?? "http://localhost:3003";
const RUN = Date.now().toString(36);
const PIXEL = /snap\.licdn\.com|px\.ads\.linkedin\.com|connect\.facebook\.net|www\.facebook\.com/;
const checks: { check: string; ok: boolean; detail?: string }[] = [];
const emails: string[] = [];
const check = (c: string, ok: boolean, detail?: string) => { checks.push({ check: c, ok, detail }); console.log(ok ? "✔" : "✘", c, detail ? `· ${detail}` : ""); };

type W = { fbq?: { queue?: unknown[][] }; lintrk?: { q?: unknown[][] } };
const fbqCalls = (p: Page) => p.evaluate(() => ((window as unknown as W).fbq?.queue ?? []).map((a) => String(a[1])));
const convs = (p: Page) => p.evaluate(() => ((window as unknown as W).lintrk?.q ?? []).map((a) => Number((a[1] as { conversion_id?: number } | undefined)?.conversion_id ?? 0)));
const DEMO_CONV = 33283402;
const WA_CONV = 33283410;

/** Abre una página con las redes simuladas y registra las solicitudes a sus dominios y los errores de consola. */
async function open(browser: Browser, opts: Record<string, unknown>, errors: string[]) {
  const ctx = await browser.newContext(opts);
  const p = await ctx.newPage();
  const hits: string[] = [];
  p.on("pageerror", (e) => errors.push(String(e.message)));
  p.on("console", (m) => { if (m.type?.() === "error") errors.push(m.text?.() ?? ""); });
  p.on("request", (r) => { const u = r.url?.() ?? ""; if (PIXEL.test(u)) hits.push(u); });
  await p.route(PIXEL, (r) => r.fulfill({ status: 200, body: "", contentType: "text/javascript" }));
  return { ctx, p, hits };
}

type Caso = { slug: string; canal: string; source: string; campaign: string; titular: string; archivo: string | null; cta: RegExp; out: string };

async function flujo(browser: Browser, k: Caso, errors: string[]) {
  const EMAIL = `qa.lp.${k.slug}.${RUN}+test@exportadoracacao.test`;
  emails.push(EMAIL);
  const { ctx, p, hits } = await open(browser, { viewport: { width: 1440, height: 900 } }, errors);
  const url = `${LP}/${k.slug}?utm_source=${k.source}&utm_medium=pagado&utm_campaign=${k.campaign}&utm_content=video_a`;
  const res = await p.goto(url);
  const t = (s: string) => `[${k.slug}] ${s}`;
  check(t("responde 200"), res?.status() === 200);
  check(t("no indexable (X-Robots-Tag noindex)"), /noindex/.test(res?.headers()["x-robots-tag"] ?? ""));
  const h1 = (await p.locator("h1").first().textContent()) ?? "";
  check(t(`variante ${k.canal} del titular`), h1.includes(k.titular), h1);
  const links = await p.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href") ?? ""));
  const outside = links.filter((h) => !h.startsWith("#") && !/\/(privacidad|cookies)$/.test(h) && !h.startsWith("https://wa.me/593987781303?"));
  check(t("sin enlaces al sitio (solo #formulario, privacidad, cookies y WhatsApp)"), outside.length === 0, outside.join(", ") || `${links.length} enlaces`);
  const urg = (await p.locator(".lp-urgency").textContent()) ?? "";
  check(t("barra de urgencia con la cuenta real del EUDR"), /EUDR/.test(urg) && /\d/.test(urg), urg);
  if (k.archivo) {
    const pages = await p.evaluate(() => [...document.querySelectorAll<HTMLImageElement>(".lp-mock img")].map((i) => i.naturalWidth));
    check(t("maqueta con las páginas reales del PDF"), pages.length === 3 && pages.every((w) => w > 0));
  } else {
    check(t("maqueta del producto marcada como ilustrativa"), ((await p.locator(".lp-app figcaption").first().textContent()) ?? "").includes("ilustrativa"));
  }
  const wa = (await p.locator(".lp-wa").getAttribute("href")) ?? "";
  const REF: Record<string, string> = { "checklist-eudr": "LP-CHECKLIST", "guia-trazabilidad": "LP-GUIA", "demo-terra-link": "LP-DEMO" };
  const red = k.source === "linkedin" ? "LinkedIn" : "Meta";
  const msg = decodeURIComponent(wa.split("?text=")[1] ?? "");
  check(t("WhatsApp: saludo, landing de origen y referencia para filtrar"), wa.startsWith("https://wa.me/593987781303?text=") && msg.startsWith("Hola, equipo de AGRODEVEC") && msg.includes("Les escribo desde la página") && msg.endsWith(`Ref: ${REF[k.slug]} · ${red}`), msg.replace(/\n/g, " / "));

  // Aviso de cookies: visible, sin píxeles antes de decidir; se aceptan para medir la conversión.
  check(t("aviso de cookies visible al llegar"), await p.locator(".lp-consent").isVisible());
  check(t("sin píxeles antes de decidir"), hits.length === 0, hits[0]);
  await p.screenshot({ path: join(k.out, `${k.slug}-0-hero.png`) });
  await p.locator(".lp-consent").getByRole("button", { name: "Aceptar" }).click();
  await p.waitForTimeout(500);
  check(t("al aceptar se cargan LinkedIn y Meta"), hits.some((u) => /licdn/.test(u)) && hits.some((u) => /facebook/.test(u)), `${hits.length} solicitudes`);
  check(t("vista de página enviada a Meta"), (await fbqCalls(p)).includes("PageView"));

  // Herramienta interactiva
  // WhatsApp: el clic cuenta como «Contacto por WhatsApp» (se evita abrir WhatsApp en la prueba).
  await p.evaluate(() => window.addEventListener("click", (e) => { if ((e.target as Element).closest(".lp-wa")) e.preventDefault(); }, true));
  await p.locator(".lp-wa").click();
  check(t("clic en WhatsApp: conversión 33283410 (LinkedIn) y «Contact» (Meta)"), (await convs(p)).includes(WA_CONV) && (await fbqCalls(p)).includes("Contact"));

  if (k.slug === "checklist-eudr") {
    for (let i = 0; i < 8; i++) await p.locator(".lp-quiz__item").nth(i).locator(".lp-seg__b--si").click();
    const ring = (await p.locator(".lp-ring span").textContent()) ?? "";
    check(t("prueba rápida: 8 «Sí» = 100 %"), ring.trim() === "100%", ring);
  } else if (k.slug === "demo-terra-link") {
    await p.getByRole("tab", { name: /Acopio o cooperativa/ }).click();
    const pitch = (await p.locator(".lp-seg2__pitch").textContent()) ?? "";
    check(t("selector por tipo de organización"), pitch.includes("productores"), pitch);
  } else {
    await p.getByRole("button", { name: /Reconstruir el embarque/ }).click();
    await p.waitForTimeout(2300);
    const big = (await p.locator(".lp-chain__big").textContent()) ?? "";
    check(t("cadena interactiva: reconstruye los 4 eslabones"), big.includes("reconstruida") && (await p.locator(".lp-chain__step.is-on").count()) === 4, big);
  }

  // Formulario
  await p.getByRole("button", { name: /Continuar/ }).click();
  check(t("paso 1 vacío: muestra errores"), (await p.locator(".lp-err").count()) >= 3);
  await p.locator('input[name="firstName"]').fill("Lucía");
  await p.locator('input[name="lastName"]').fill("Prueba Landing");
  await p.locator('input[name="email"]').fill(EMAIL);
  await p.getByRole("button", { name: /Continuar/ }).click();
  await p.locator('input[name="company"]').fill("Exportadora Cacao QA");
  await p.locator('input[name="jobTitle"]').fill("Jefa de calidad");
  await p.locator('select[name="companyType"]').selectOption("exportador");
  await p.locator('select[name="market"]').selectOption("ue");
  await p.locator('select[name="traceabilityStatus"]').selectOption("parcial_manual");
  await p.locator(".lp-form").getByRole("button", { name: k.cta }).click();
  check(t("sin aceptar privacidad no envía"), ((await p.locator(".lp-err").first().textContent()) ?? "").includes("aceptación"));
  await p.locator('input[name="consent"]').check();
  await p.locator('input[name="marketingOptIn"]').check();
  if (!k.archivo) await p.locator('textarea[name="message"]').fill("Geolocalización de parcelas y expediente para el comprador");
  await p.screenshot({ path: join(k.out, `${k.slug}-1-paso2.png`) });
  await p.locator(".lp-form").getByRole("button", { name: k.cta }).click();
  await p.waitForSelector(".lp-form--done", { timeout: 20_000 });
  check(t("pantalla «Revise su correo»"), ((await p.locator(".lp-form--done h2").textContent()) ?? "").includes("Revise su correo"));
  if (k.archivo) check(t("formulario enviado: «Lead» a Meta, sin conversión de demo"), (await fbqCalls(p)).includes("Lead") && !(await convs(p)).includes(DEMO_CONV));
  else check(t("demo enviada: conversión 33283402 (LinkedIn) y «Lead» (Meta)"), (await convs(p)).includes(DEMO_CONV) && (await fbqCalls(p)).includes("Lead"));
  const link = (await p.locator(".lp-form__test a").getAttribute("href")) ?? "";
  check(t("el enlace de confirmación vuelve a la landing"), link.startsWith(`${LP}/confirmar?t=`));
  const [pending] = await db.select().from(pendingSubmissions).where(eq(pendingSubmissions.email, EMAIL));
  const [before] = await db.select({ id: contacts.id }).from(contacts).where(eq(contacts.email, EMAIL));
  check(t("CRM: envío pendiente, aún sin contacto"), pending?.kind === (k.archivo ? "resource" : "demo") && !pending.confirmedAt && !before);
  await p.getByRole("button", { name: /Reenviar/ }).click();
  await p.waitForTimeout(1200);
  const resendMsg = (await p.locator(".lp-form--done .lp-form__small").nth(1).textContent()) ?? "";
  check(t("reenviar respeta la espera del CRM"), /Espere|nuevo/.test(resendMsg), resendMsg);

  // Confirmación y descarga
  await p.goto(link);
  await p.waitForSelector(".lp-okmark", { timeout: 20_000 });
  check(t("el código del enlace se quita de la dirección"), !(await p.evaluate(() => location.search)).includes("t="));
  const waConf = decodeURIComponent(((await p.locator(".lp-wa").getAttribute("href")) ?? "").split("?text=")[1] ?? "");
  check(t("WhatsApp en la confirmación: misma landing y «Ya confirmé»"), waConf.includes(`Ref: ${REF[k.slug]}`) && waConf.includes("Ya confirmé"), waConf.replace(/\n/g, " / "));
  if (k.archivo) {
    const href = (await p.locator(".lp-confirm__body a[download]").getAttribute("href")) ?? "";
    check(t("confirmación entrega su PDF"), href === k.archivo, href);
    await p.waitForTimeout(1600);
    check(t("descarga registrada en Meta (CompleteRegistration)"), (await fbqCalls(p)).includes("CompleteRegistration"));
    const pdf = await p.request.get(`${LP}${href}`);
    check(t("el PDF descarga (application/pdf)"), pdf.status() === 200 && /pdf/.test(pdf.headers()["content-type"] ?? ""));
  } else {
    const txt = (await p.locator(".lp-confirm__body").textContent()) ?? "";
    check(t("confirmación: solicitud de demo registrada y siguiente paso"), txt.includes("demostración") && txt.includes("evaluación"));
  }
  await p.screenshot({ path: join(k.out, `${k.slug}-2-confirmado.png`) });

  const [c] = await db.select().from(contacts).where(eq(contacts.email, EMAIL));
  check(t("CRM: contacto creado y verificado"), Boolean(c?.emailVerifiedAt));
  if (c) {
    check(t("CRM: campaña registrada"), c.lastUtmSource === k.source && c.lastUtmMedium === "pagado" && c.lastUtmCampaign === k.campaign && c.lastUtmContent === "video_a", `${c.lastUtmSource}/${c.lastUtmMedium}/${c.lastUtmCampaign}/${c.lastUtmContent}`);
    check(t("CRM: página de la landing en la atribución"), (c.lastTouch as { page?: string } | null)?.page === `lp:/${k.slug}`);
    const types = (await db.select({ type: events.type }).from(events).where(eq(events.contactId, c.id))).map((e) => e.type);
    const second = k.archivo ? "CONTENT_DOWNLOADED" : "DEMO_REQUESTED";
    check(t(`CRM: eventos FORM_SUBMITTED y ${second}`), types.includes("FORM_SUBMITTED") && types.includes(second), [...new Set(types)].join(", "));
  }
  await ctx.close();
}

async function main() {
  const out = join(process.cwd(), "qa-correos", `landings-${new Date().toISOString().replace(/[:.]/g, "-")}`);
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const errors: string[] = [];
  try {
    const rc = await browser.newContext({});
    const root = await (await rc.newPage()).request.get(`${LP}/`);
    check("la raíz no lista campañas (404)", root.status() === 404);
    await rc.close();

    await flujo(browser, { slug: "checklist-eudr", canal: "LinkedIn", source: "linkedin", campaign: "in_eudr_checklist_2027q1", titular: "¿Las tiene hoy?", archivo: "/archivos/checklist-preparacion-eudr-agrodevec.pdf", cta: /Descargar gratis/, out }, errors);
    await flujo(browser, { slug: "demo-terra-link", canal: "LinkedIn", source: "linkedin", campaign: "in_demo_2027q1", titular: "Muéstreselo en minutos", archivo: null, cta: /Quiero mi demostración/, out }, errors);
    await flujo(browser, { slug: "guia-trazabilidad", canal: "Meta", source: "facebook", campaign: "in_trazabilidad_guia_2027q1", titular: "sin perder el origen", archivo: "/archivos/guia-practica-trazabilidad-agrodevec.pdf", cta: /Enviármela/, out }, errors);

    // Cookies: rechazo, preferencias, revocación
    {
      const { ctx, p, hits } = await open(browser, { viewport: { width: 1280, height: 800 } }, errors);
      const res = await p.goto(`${LP}/guia-trazabilidad?utm_source=linkedin`);
      const csp = res?.headers()["content-security-policy"] ?? "";
      check("CSP abre solo los dominios de los píxeles configurados", csp.includes("https://snap.licdn.com") && csp.includes("https://connect.facebook.net") && !csp.includes("*"));
      await p.locator(".lp-consent").getByRole("button", { name: "Rechazar" }).click();
      await p.waitForTimeout(500);
      check("al rechazar no se carga ningún píxel", hits.length === 0, hits[0]);
      check("«Rechazar» guarda la decisión (marketing: false)", await p.evaluate(() => JSON.parse(localStorage.getItem("agrodevec.consent.v1") ?? "{}").marketing === false));
      await p.goto(`${LP}/guia-trazabilidad`);
      check("la decisión se recuerda: el aviso no reaparece", !(await p.locator(".lp-consent").isVisible()));
      await p.getByRole("button", { name: "Preferencias de cookies" }).click();
      check("«Preferencias de cookies» reabre el panel", await p.locator(".lp-consent__panel").isVisible());
      await p.locator(".lp-consent__panel input[type=checkbox]").nth(1).check();
      await p.screenshot({ path: join(out, "cookies-preferencias.png") });
      await p.getByRole("button", { name: "Guardar preferencias" }).click();
      await p.waitForTimeout(500);
      check("activar Marketing en preferencias carga los píxeles", hits.length > 0);
      const n = hits.length;
      await p.getByRole("button", { name: "Preferencias de cookies" }).click();
      await p.locator(".lp-consent__panel input[type=checkbox]").nth(1).uncheck();
      await p.getByRole("button", { name: "Guardar preferencias" }).click();
      await p.waitForTimeout(1500);
      await p.waitForLoadState("load");
      check("al revocar, la página se recarga sin píxeles", hits.length === n && !(await p.evaluate(() => Boolean((window as unknown as W).fbq))));
      await ctx.close();
    }
    {
      const { ctx, p, hits } = await open(browser, { viewport: { width: 1280, height: 800 } }, errors);
      await p.addInitScript(() => Object.defineProperty(navigator, "globalPrivacyControl", { value: true }));
      await p.goto(`${LP}/checklist-eudr`);
      await p.locator(".lp-consent").getByRole("button", { name: "Aceptar" }).click();
      await p.waitForTimeout(600);
      check("con Global Privacy Control no se cargan píxeles aunque se acepte", hits.length === 0, hits[0]);
      await ctx.close();
    }

    // Celular (Meta)
    {
      const { ctx: m, p: q } = await open(browser, { ...devices["iPhone 13"] }, errors);
      await q.goto(`${LP}/guia-trazabilidad?utm_source=instagram&utm_medium=pagado&utm_campaign=in_trazabilidad_guia_2027q1`);
      await q.screenshot({ path: join(out, "movil-0-hero.png") });
      await q.locator(".lp-consent").getByRole("button", { name: "Rechazar" }).click();
      const formTop = await q.evaluate(() => document.getElementById("formulario")!.getBoundingClientRect().top);
      check("celular: el formulario empieza dentro de la primera pantalla y media", formTop < 844 * 1.5, `${Math.round(formTop)} px`);
      await q.evaluate(() => scrollTo(0, 2600));
      await q.waitForTimeout(600);
      check("celular: botón fijo visible al bajar", await q.evaluate(() => document.querySelector(".lp-sticky")!.classList.contains("is-on")));
      await q.screenshot({ path: join(out, "movil-1-boton-fijo.png") });
      await m.close();
    }
    check("sin errores en la consola del navegador", errors.length === 0, errors.slice(0, 2).join(" | "));
  } finally {
    // Borra solo lo que creó esta prueba (el contacto arrastra sus eventos).
    if (emails.length) {
      const mine = await db.select({ accountId: contacts.accountId }).from(contacts).where(inArray(contacts.email, emails));
      await db.delete(contacts).where(inArray(contacts.email, emails));
      for (const { accountId } of mine) {
        if (!accountId) continue;
        const others = await db.select({ id: contacts.id }).from(contacts).where(eq(contacts.accountId, accountId)).limit(1);
        if (!others.length) await db.delete(accounts).where(eq(accounts.id, accountId));
      }
      await db.delete(pendingSubmissions).where(inArray(pendingSubmissions.email, emails));
    }
    await browser.close();
    const ok = checks.filter((x) => x.ok).length;
    const scrub = (s?: string) => emails.reduce<string | undefined>((acc, e) => acc?.replace(e, "[correo de prueba]"), s);
    writeFileSync(join(out, "resultado.json"), JSON.stringify({ ok, total: checks.length, checks: checks.map((x) => ({ ...x, detail: scrub(x.detail) })) }, null, 2));
    console.log(`Resultado: ${ok}/${checks.length}`, out);
    if (ok !== checks.length) process.exitCode = 1;
    await getPool().end();
  }
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
