/**
 * Prueba local: el menú lateral del CRM queda fijo y solo se desplaza el contenido (27-12-2026).
 * En escritorio, en varias páginas largas: tras desplazar la página, el menú sigue arriba (top = 0), visible entero
 * y con su pie (usuario, cerrar sesión) a la vista; el contenido sí se movió. Si el menú no cabe en pantallas bajas,
 * se desplaza por dentro. En móvil se mantiene la cabecera fija con el botón de menú.
 * Usa un superusuario temporal que se borra al terminar; la contraseña no se imprime.
 */
import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { eq, inArray } from "drizzle-orm";
import { db, getPool } from "@/db";
import { loginAttempts, sessions, users } from "@/db/schema";
import { hashPassword } from "@/lib/auth/password";

type Page = {
  goto(u: string): Promise<unknown>; fill(s: string, v: string): Promise<void>; click(s: string): Promise<void>;
  waitForURL(u: RegExp, o?: { timeout?: number }): Promise<void>; screenshot(o: { path: string }): Promise<unknown>;
  evaluate<T>(f: () => T): Promise<T>; setViewportSize(v: { width: number; height: number }): Promise<void>; waitForTimeout(ms: number): Promise<void>;
};
type Browser = { newContext(o: { viewport: { width: number; height: number } }): Promise<{ newPage(): Promise<Page>; close(): Promise<void> }>; close(): Promise<void> };
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium } = require("playwright") as { chromium: { launch: () => Promise<Browser> } };

const CRM = process.env.CRM_PUBLIC_URL ?? "http://localhost:3002";
const RUN = Date.now().toString(36);
const checks: { check: string; ok: boolean; detail?: string }[] = [];
const check = (c: string, ok: boolean, detail?: string) => { checks.push({ check: c, ok, detail }); console.log(ok ? "✔" : "✘", c, detail ? `· ${detail}` : ""); };

async function main() {
  const out = join(process.cwd(), "qa-correos", `menu-fijo-${new Date().toISOString().replace(/[:.]/g, "-")}`);
  mkdirSync(out, { recursive: true });
  const email = `qa.menu.${RUN}@local.test`;
  const pass = `Qa${randomBytes(12).toString("base64url")}9z`;
  const [u] = await db.insert(users).values({ email, name: "QA Menú", role: "SUPERADMIN", passwordHash: await hashPassword(pass), mustChangePassword: false }).returning({ id: users.id });
  const browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({ viewport: { width: 1360, height: 800 } });
    const p = await ctx.newPage();
    await p.goto(`${CRM}/login`);
    await p.fill("#email", email);
    await p.fill("#password", pass);
    await p.click("button[type=submit]");
    await p.waitForURL(/\/$|\/\?/, { timeout: 20_000 }).catch(() => {});

    for (const path of ["/", "/contactos", "/configuracion?tab=usuarios", "/auditoria"]) {
      await p.goto(`${CRM}${path}`);
      await p.waitForTimeout(400);
      const r = await p.evaluate(() => {
        const side = document.querySelector(".sidebar")!.getBoundingClientRect();
        const before = document.querySelector(".main")!.getBoundingClientRect().top;
        const max = document.documentElement.scrollHeight - innerHeight;
        scrollTo(0, max);
        const s2 = document.querySelector(".sidebar")!.getBoundingClientRect();
        const after = document.querySelector(".main")!.getBoundingClientRect().top;
        const foot = document.querySelector(".sidebar-foot")!.getBoundingClientRect();
        return { max, top0: side.top, top: s2.top, h: s2.height, vh: innerHeight, moved: before - after, footBottom: foot.bottom, footTop: foot.top };
      });
      const label = path === "/" ? "Dashboard" : path;
      check(`${label}: el contenido se desplaza`, r.max > 0 && r.moved > 0, `desplazamiento ${Math.round(r.moved)} px`);
      check(`${label}: el menú queda fijo arriba y ocupa la pantalla`, Math.abs(r.top) < 1 && Math.abs(r.h - r.vh) < 2, `top ${Math.round(r.top)} px, alto ${Math.round(r.h)}/${r.vh}`);
      check(`${label}: el pie del menú (usuario y cerrar sesión) sigue visible`, r.footTop >= 0 && r.footBottom <= r.vh + 1);
      if (path === "/contactos") await p.screenshot({ path: join(out, "1-contactos-desplazado.png") });
    }

    const fits = await p.evaluate(() => { const n = document.querySelector(".sidebar > nav") as HTMLElement; return { sh: n.scrollHeight, ch: n.clientHeight, links: n.querySelectorAll(".nav-link").length }; });
    check("800 px de alto: el menú completo del superusuario cabe sin desplazarse", fits.sh <= fits.ch + 1 && fits.links >= 15, `${fits.links} enlaces, ${fits.sh}/${fits.ch} px`);

    // Pantalla baja: el menú no cabe, se desplaza por dentro sin mover la página.
    await p.setViewportSize({ width: 1360, height: 520 });
    await p.goto(`${CRM}/contactos`);
    await p.waitForTimeout(400);
    const low = await p.evaluate(() => {
      const side = document.querySelector(".sidebar") as HTMLElement;
      const nav = document.querySelector(".sidebar > nav") as HTMLElement;
      scrollTo(0, 400);
      const canScroll = nav.scrollHeight > nav.clientHeight;
      nav.scrollTop = nav.scrollHeight;
      const foot = document.querySelector(".sidebar-foot")!.getBoundingClientRect();
      const brand = document.querySelector(".sidebar .brand")!.getBoundingClientRect();
      return { canScroll, scrolled: nav.scrollTop > 0, top: side.getBoundingClientRect().top, y: scrollY, footOk: foot.bottom <= innerHeight + 1, brandOk: brand.top >= 0, contain: getComputedStyle(nav).overscrollBehaviorY };
    });
    check("pantalla baja: solo la lista de enlaces se desplaza por dentro; el menú sigue fijo", low.canScroll && low.scrolled && Math.abs(low.top) < 1 && low.y > 0 && low.contain === "contain");
    check("pantalla baja: la marca y el pie (usuario, cerrar sesión) siguen visibles", low.footOk && low.brandOk);
    await p.screenshot({ path: join(out, "2-pantalla-baja.png") });

    // Móvil: cabecera fija con botón de menú (la barra lateral se oculta).
    await p.setViewportSize({ width: 390, height: 844 });
    await p.goto(`${CRM}/contactos`);
    await p.waitForTimeout(400);
    const mob = await p.evaluate(() => {
      scrollTo(0, 600);
      const h = document.querySelector(".mobile-crm-header")?.getBoundingClientRect();
      return { side: getComputedStyle(document.querySelector(".sidebar")!).display, headerTop: h?.top ?? -1, y: scrollY };
    });
    check("móvil: barra lateral oculta y cabecera fija arriba", mob.side === "none" && Math.abs(mob.headerTop) < 1 && mob.y > 0);
    await p.screenshot({ path: join(out, "3-movil.png") });
    await ctx.close();
  } finally {
    await db.delete(sessions).where(eq(sessions.userId, u.id));
    await db.delete(users).where(eq(users.id, u.id));
    await db.delete(loginAttempts).where(inArray(loginAttempts.key, ["ip:local", "ip:::1", "ip:127.0.0.1"]));
    await browser.close();
    const ok = checks.filter((c) => c.ok).length;
    writeFileSync(join(out, "resultado.json"), JSON.stringify({ ok, total: checks.length, checks }, null, 2));
    console.log(`Resultado: ${ok}/${checks.length}`, out);
    if (ok !== checks.length) process.exitCode = 1;
    await getPool().end();
  }
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
