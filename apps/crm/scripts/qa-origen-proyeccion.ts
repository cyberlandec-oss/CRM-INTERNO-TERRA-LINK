/**
 * Prueba local de la entrega «origen de cada lead + oportunidades con valor y proyección» (2026-12-27).
 *  A. Origen: canal deducido de la marca de origen, del sitio de procedencia y de la página de entrada (artículo del blog),
 *     canal fijado a mano, informe por canal con oportunidades y valor ganado, artículos y enlace para publicar.
 *  B. Oportunidades con valor: fecha probable de cierre y probabilidad al crear y editar, validación, proyección
 *     ponderada en Oportunidades y en Dashboard → Proyección de ventas.
 * Usa un comercial y leads temporales que se borran al terminar (las contraseñas no se imprimen). Requisito: CRM en 3002.
 */
import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { eq, inArray } from "drizzle-orm";
import { db, getPool } from "@/db";
import { contacts, loginAttempts, opportunities, sessions, users, visitors } from "@/db/schema";
import { hashPassword } from "@/lib/auth/password";
import { originMetrics, salesForecast } from "@/lib/metrics";

type Locator = { count(): Promise<number>; textContent(): Promise<string | null>; first(): Locator; inputValue(): Promise<string> };
type Page = { goto(u: string): Promise<unknown>; fill(s: string, v: string): Promise<void>; click(s: string): Promise<void>; selectOption(s: string, v: string): Promise<unknown>; locator(s: string): Locator; waitForURL(u: RegExp, o?: { timeout?: number }): Promise<void>; url(): string; screenshot(o: { path: string; fullPage?: boolean }): Promise<unknown> };
type Context = { newPage(): Promise<Page>; close(): Promise<void> };
type Browser = { newContext(o: { viewport: { width: number; height: number } }): Promise<Context>; close(): Promise<void> };
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium } = require("playwright") as { chromium: { launch: () => Promise<Browser> } };

const CRM = process.env.CRM_PUBLIC_URL ?? "http://localhost:3002";
const RUN = Date.now().toString(36);
const started = Date.now();
const checks: { part: string; check: string; ok: boolean; detail?: string }[] = [];
const log = (...a: unknown[]) => console.log(`[origen ${((Date.now() - started) / 1000).toFixed(0)}s]`, ...a);
const check = (part: string, c: string, ok: boolean, detail?: string) => { checks.push({ part, check: c, ok, detail }); log(ok ? "✔" : "✘", part, "·", c, detail ? `· ${detail}` : ""); };
const text = async (p: Page) => (await p.locator("main").first().textContent()) ?? "";
const range = () => ({ from: new Date(Date.now() - 86_400_000), to: new Date(Date.now() + 86_400_000) });
const ch = (m: Awaited<ReturnType<typeof originMetrics>>, k: string) => m.channels.find((c) => c.k === k) ?? { leads: 0, opps: 0, won: 0, wonUsd: 0 };
const ymd = (d: Date) => new Date(d.getTime() - 5 * 3_600_000).toISOString().slice(0, 10);

async function main() {
  const out = join(process.cwd(), "qa-correos", `origen-proyeccion-${new Date().toISOString().replace(/[:.]/g, "-")}`);
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const seller = { email: `qa.origen.${RUN}@local.test`, pass: `Qa${randomBytes(12).toString("base64url")}9z`, id: "" };
  const ids: string[] = [];
  const now = new Date();
  try {
    const [u] = await db.insert(users).values({ email: seller.email, name: "QA Origen", role: "COMERCIAL", passwordHash: await hashPassword(seller.pass), mustChangePassword: false }).returning({ id: users.id });
    seller.id = u.id;
    const before = await originMetrics(range());
    const fcBefore = await salesForecast();

    // ---------------------------------------------------------------- A. Origen
    const A = "A · Origen";
    const mk = async (n: string, extra: Partial<typeof contacts.$inferInsert>) => {
      const [c] = await db.insert(contacts).values({ email: `qa.origen.${n}.${RUN}@exportadora-qa.ec`, firstName: `Origen${n}`, lastName: `QA ${RUN}`, company: `Exportadora Origen ${n} ${RUN}`, ownerId: seller.id, isTest: false, firstConversionAt: now, ...extra }).returning({ id: contacts.id });
      ids.push(c.id);
      return c.id;
    };
    const yt = await mk("yt", { firstUtmSource: "youtube", firstUtmMedium: "social", firstUtmCampaign: `qa_${RUN}` });
    const ig = await mk("ig", {});
    await db.insert(visitors).values({ id: `qa-${RUN}-ig`, contactId: ig, firstTouch: { referrerHost: "l.instagram.com", landing: "https://agtech.ec/blog/como-solicitar-su-demo" } });
    const blog = await mk("blog", {});
    await db.insert(visitors).values({ id: `qa-${RUN}-blog`, contactId: blog, firstTouch: { landing: "https://agtech.ec/blog/qa-articulo-origen" } });
    const wa = await mk("wa", {});
    const li = await mk("li", { firstUtmSource: "linkedin", firstUtmMedium: "social" });
    await db.insert(opportunities).values({ name: `Ganada YouTube ${RUN}`, contactId: yt, stage: "GANADA", amountUsd: 12000, nextStep: "Onboarding", nextStepAt: now, ownerId: seller.id, closedAt: now });

    const ctx = await browser.newContext({ viewport: { width: 1360, height: 950 } });
    const p = await ctx.newPage();
    await p.goto(`${CRM}/login`);
    await p.fill("#email", seller.email);
    await p.fill("#password", seller.pass);
    await p.click("button[type=submit]");
    await p.waitForURL(/\/$|\/\?/, { timeout: 20_000 }).catch(() => {});

    await p.goto(`${CRM}/contactos/${wa}`);
    check(A, "sin datos, la ficha muestra «Directo o desconocido»", (await text(p)).includes("Directo o desconocido"));
    await p.selectOption("#originChannel", "whatsapp");
    await p.click("form:has(#originChannel) button[type=submit]");
    await p.waitForURL(/ok=/, { timeout: 15_000 }).catch(() => {});
    check(A, "el comercial fija el canal a mano (WhatsApp)", (await text(p)).includes("WhatsApp (fijado a mano)"));
    await p.goto(`${CRM}/contactos/${ig}`);
    const igText = await text(p);
    check(A, "deduce Instagram del sitio de procedencia y el artículo de la página de entrada", igText.includes("Instagram") && igText.includes("como-solicitar-su-demo"));
    await p.screenshot({ path: join(out, "1-ficha-origen.png"), fullPage: false });

    const after = await originMetrics(range());
    const d = (k: string) => ({ leads: ch(after, k).leads - ch(before, k).leads, won: ch(after, k).won - ch(before, k).won, usd: ch(after, k).wonUsd - ch(before, k).wonUsd });
    check(A, "informe: YouTube suma el lead y la venta ganada con su valor", d("youtube").leads === 1 && d("youtube").won === 1 && d("youtube").usd === 12000, JSON.stringify(d("youtube")));
    check(A, "informe: Instagram, Blog, WhatsApp y LinkedIn suman un lead cada uno", ["instagram", "blog", "whatsapp", "linkedin"].every((k) => d(k).leads === 1), ["instagram", "blog", "whatsapp", "linkedin"].map((k) => `${k}:${d(k).leads}`).join(" "));
    check(A, "informe: artículos del blog que traen leads", after.articles.some((a) => a.k === "qa-articulo-origen") && after.articles.some((a) => a.k === "como-solicitar-su-demo"));

    await p.goto(`${CRM}/?tab=origen&desde=${ymd(new Date(now.getTime() - 86_400_000))}`);
    const ot = await text(p);
    check(A, "la pestaña «Origen de leads» muestra la tabla por canal", ot.includes("Leads, demos y ventas por canal") && ot.includes("YouTube") && ot.includes("WhatsApp"));
    check(A, "muestra los artículos que traen leads", ot.includes("qa-articulo-origen"));
    await p.goto(`${CRM}/?tab=origen&desde=${ymd(new Date(now.getTime() - 86_400_000))}&l_canal=youtube&l_pagina=%2Fblog%2Feudr&l_campana=lanzamiento_2027&l_pieza=video_1`);
    const link = await p.locator("#l_url").inputValue();
    check(A, "genera el enlace para publicar con su marca de origen", link.includes("/blog/eudr?utm_source=youtube&utm_medium=social&utm_campaign=lanzamiento_2027&utm_content=video_1"), link);
    await p.screenshot({ path: join(out, "2-dashboard-origen.png"), fullPage: true });

    // ---------------------------------------------------------------- B. Oportunidades con valor
    const B = "B · Oportunidades con valor";
    const close = new Date(now.getTime() + 35 * 86_400_000);
    await p.goto(`${CRM}/contactos/${li}`);
    await p.fill("#oname", `Propuesta LinkedIn ${RUN}`);
    await p.selectOption("form:has(#oname) #plan", "professional");
    await p.fill("form:has(#oname) #amountUsd", "8000");
    await p.fill("form:has(#oname) #nextStep", "Enviar propuesta");
    await p.fill("form:has(#oname) #nextStepAt", ymd(new Date(now.getTime() + 2 * 86_400_000)));
    await p.click("form:has(#oname) button[type=submit]");
    await p.waitForURL(/error=/, { timeout: 15_000 }).catch(() => {});
    check(B, "con valor estimado exige la fecha probable de cierre", (await text(p)).includes("fecha probable de cierre"));
    await p.goto(`${CRM}/contactos/${li}`);
    await p.fill("#oname", `Propuesta LinkedIn ${RUN}`);
    await p.selectOption("form:has(#oname) #plan", "professional");
    await p.fill("form:has(#oname) #amountUsd", "8000");
    await p.fill("form:has(#oname) #expectedCloseAt", ymd(close));
    await p.fill("form:has(#oname) #nextStep", "Enviar propuesta");
    await p.fill("form:has(#oname) #nextStepAt", ymd(new Date(now.getTime() + 2 * 86_400_000)));
    await p.click("form:has(#oname) button[type=submit]");
    await p.waitForURL(/oportunidades\?abrir=/, { timeout: 15_000 }).catch(() => {});
    const [op] = await db.select().from(opportunities).where(eq(opportunities.contactId, li));
    check(B, "crea la oportunidad con plan, valor y fecha probable de cierre", op?.plan === "professional" && op.amountUsd === 8000 && ymd(op.expectedCloseAt!) === ymd(close));
    await p.selectOption("#stage", "NEGOCIACION");
    await p.fill("#probability", "70");
    await p.click("form:has(#stage) button[type=submit]");
    await p.waitForURL(/actualizada/, { timeout: 15_000 }).catch(() => {});
    const [op2] = await db.select().from(opportunities).where(eq(opportunities.id, op.id));
    check(B, "edita etapa y probabilidad", op2.stage === "NEGOCIACION" && op2.probability === 70);
    await p.goto(`${CRM}/oportunidades`);
    const lt = await text(p);
    check(B, "la lista muestra cierre probable, probabilidad y valor ponderado", lt.includes("70 % · US$ 5.600") || lt.includes("70 % · US$ 5,600"), lt.match(/70 %[^A-Za-z]{0,20}/)?.[0]);
    check(B, "la lista resume valor en curso y proyección ponderada", lt.includes("Valor en curso") && lt.includes("Proyección ponderada"));
    await p.screenshot({ path: join(out, "3-oportunidades.png"), fullPage: false });

    const fcAfter = await salesForecast();
    check(B, "proyección: el valor en curso sube 8.000 y el ponderado 5.600", fcAfter.pipeline - fcBefore.pipeline === 8000 && fcAfter.weighted - fcBefore.weighted === 5600, `${fcAfter.pipeline - fcBefore.pipeline} / ${fcAfter.weighted - fcBefore.weighted}`);
    const mk2 = (m: typeof fcAfter.months) => m.find((x) => x.month === ymd(close).slice(0, 7))?.weighted ?? 0;
    check(B, "proyección: cae en el mes de cierre probable", mk2(fcAfter.months) - mk2(fcBefore.months) === 5600);
    check(B, "proyección: la venta ganada se cuenta en el mes de cierre", (fcAfter.months[0].won - fcBefore.months[0].won) === 12000);
    await p.goto(`${CRM}/?tab=proyeccion`);
    const pt = await text(p);
    check(B, "la pestaña «Proyección de ventas» muestra meses y etapas", pt.includes("Proyección por mes de cierre probable") && pt.includes("Negociación") && pt.includes("80 %"));
    await p.screenshot({ path: join(out, "4-dashboard-proyeccion.png"), fullPage: true });
    await ctx.close();

    const ok = checks.filter((c) => c.ok).length;
    writeFileSync(join(out, "informe.md"), [`# Prueba local · origen de leads y oportunidades con valor`, "", `Fecha: ${new Date().toISOString()} · CRM ${CRM}`, "", `Resultado: **${ok}/${checks.length}** ${ok === checks.length ? "APROBADA" : "CON FALLAS"}`, "", "| Parte | Comprobación | Resultado | Detalle |", "|---|---|---|---|", ...checks.map((c) => `| ${c.part} | ${c.check} | ${c.ok ? "✔" : "✘"} | ${c.detail ?? ""} |`), "", "Comercial y leads temporales con contraseña aleatoria no registrada; se borran al terminar."].join("\n"));
    log(`${ok}/${checks.length} · informe en ${out}`);
    if (ok !== checks.length) process.exitCode = 1;
  } finally {
    if (ids.length) {
      await db.delete(opportunities).where(inArray(opportunities.contactId, ids));
      await db.delete(contacts).where(inArray(contacts.id, ids));
    }
    if (seller.id) {
      await db.delete(opportunities).where(eq(opportunities.ownerId, seller.id));
      await db.delete(sessions).where(eq(sessions.userId, seller.id));
      await db.delete(users).where(eq(users.id, seller.id));
    }
    await db.delete(loginAttempts).where(inArray(loginAttempts.key, ["ip:local", "ip:::1", "ip:127.0.0.1"]));
    await browser.close();
    await getPool().end();
  }
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
