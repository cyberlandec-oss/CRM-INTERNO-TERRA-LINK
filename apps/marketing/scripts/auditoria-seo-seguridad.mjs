/**
 * Auditoría local de SEO técnico y seguridad del sitio (2026-12-27).
 * Recorre el sitemap del sitio levantado en producción (next build && next start) como lo haría un buscador:
 *  - SEO por página: estado HTTP, title (30-65), description (70-160), canonical propio y absoluto, un solo h1,
 *    robots, og:title/og:description/og:image, twitter:card, lang, alt de imágenes, JSON-LD válido, enlaces internos rotos.
 *  - Sitio: robots.txt, sitemap.xml, 404 real, redirecciones, manifest.
 *  - Seguridad: cabeceras (CSP, HSTS, nosniff, frame, referrer, permissions), X-Powered-By, cookies sin consentimiento,
 *    APIs: origen ajeno, tipo de contenido, tamaño, método, suplantación de IP en el límite de frecuencia, honeypot,
 *    rutas sensibles (.env, .git, archivos fuente), errores sin trazas.
 * Uso: node scripts/auditoria-seo-seguridad.mjs http://localhost:3001 <carpeta-salida>
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BASE = (process.argv[2] ?? "http://localhost:3001").replace(/\/$/, "");
const OUT = process.argv[3] ?? "auditoria";
mkdirSync(OUT, { recursive: true });
const findings = []; // { area, sev: ALTA|MEDIA|BAJA|OK, item, detail }
const add = (area, sev, item, detail = "") => findings.push({ area, sev, item, detail });

const get = (path, init = {}) => fetch(path.startsWith("http") ? path : BASE + path, { redirect: "manual", ...init });
const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`, "i"))?.[1];
const metas = (html) => [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]);
const meta = (html, key) => {
  const t = metas(html).find((m) => attr(m, "name") === key || attr(m, "property") === key);
  return t ? attr(t, "content") ?? "" : null;
};
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

async function seo() {
  const A = "SEO";
  const robots = await get("/robots.txt");
  const robotsTxt = await robots.text();
  add(A, robots.status === 200 ? "OK" : "ALTA", "robots.txt responde", `${robots.status}`);
  add(A, /Sitemap:\s*https?:\/\//.test(robotsTxt) ? "OK" : "ALTA", "robots.txt declara el sitemap", robotsTxt.match(/Sitemap:.*/)?.[0] ?? "");
  writeFileSync(join(OUT, "robots.txt"), robotsTxt);
  const sm = await get("/sitemap.xml");
  const smXml = await sm.text();
  writeFileSync(join(OUT, "sitemap.xml"), smXml);
  const urls = [...smXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  add(A, sm.status === 200 && urls.length ? "OK" : "ALTA", "sitemap.xml con URLs", `${urls.length} URLs`);
  add(A, smXml.includes("<lastmod>") ? "OK" : "BAJA", "sitemap con fecha de última modificación (lastmod)");
  const origin = urls[0] ? new URL(urls[0]).origin : "";
  add(A, origin.startsWith("https://") ? "OK" : "ALTA", "URLs del sitemap en https y dominio definitivo", origin);

  const titles = new Map(), descs = new Map();
  const internal = new Set();
  const rows = [];
  for (const u of urls) {
    const path = new URL(u).pathname;
    const r = await get(path);
    const html = await r.text();
    const title = decode(html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? "");
    const desc = decode(meta(html, "description") ?? "");
    const canonical = html.match(/<link[^>]+rel="canonical"[^>]*>/i)?.[0];
    const canonHref = canonical ? attr(canonical, "href") : null;
    const h1 = (html.match(/<h1\b/gi) ?? []).length;
    const robotsMeta = meta(html, "robots") ?? "";
    const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
    const noAlt = imgs.filter((t) => !/\balt=/.test(t)).length;
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
    let ldOk = true;
    const ldTypes = [];
    for (const j of ld) { try { const o = JSON.parse(j); ldTypes.push(...[].concat(o["@graph"] ?? o).map((x) => x["@type"])); } catch { ldOk = false; } }
    for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) internal.add(m[1]);
    const row = {
      path, status: r.status, title, tl: title.length, desc, dl: desc.length, canonical: canonHref, h1,
      robots: robotsMeta, ogTitle: meta(html, "og:title"), ogDesc: meta(html, "og:description"), ogImage: meta(html, "og:image"), ogUrl: meta(html, "og:url"),
      twitter: meta(html, "twitter:card"), lang: html.match(/<html[^>]+lang="([^"]+)"/)?.[1], imgs: imgs.length, noAlt, ld: ld.length, ldOk, ldTypes: ldTypes.join("+"),
    };
    rows.push(row);
    titles.set(title, [...(titles.get(title) ?? []), path]);
    descs.set(desc, [...(descs.get(desc) ?? []), path]);
  }
  writeFileSync(join(OUT, "paginas.json"), JSON.stringify(rows, null, 2));

  const bad = (pred) => rows.filter(pred).map((r) => r.path);
  const report = (sev, item, list) => add(A, list.length ? sev : "OK", item, list.length ? `${list.length}: ${list.slice(0, 8).join(", ")}${list.length > 8 ? "…" : ""}` : `${rows.length} páginas`);
  report("ALTA", "todas las páginas del sitemap responden 200", bad((r) => r.status !== 200));
  report("MEDIA", "title entre 30 y 65 caracteres", bad((r) => r.tl < 30 || r.tl > 65));
  report("MEDIA", "meta description entre 70 y 160 caracteres", bad((r) => r.dl < 70 || r.dl > 160));
  report("MEDIA", "la marca no se repite en el title", bad((r) => (r.title.match(/AGRODEVEC/g) ?? []).length > 1));
  report("MEDIA", "titles únicos", [...titles.values()].filter((v) => v.length > 1).flat());
  report("MEDIA", "descriptions únicas", [...descs.values()].filter((v) => v.length > 1).flat());
  report("ALTA", "canonical propio y absoluto en cada página", bad((r) => !r.canonical || !/^https?:\/\//.test(r.canonical) || new URL(r.canonical).pathname.replace(/\/$/, "") !== r.path.replace(/\/$/, "")));
  report("MEDIA", "un solo h1 por página", bad((r) => r.h1 !== 1));
  report("ALTA", "páginas del sitemap indexables (sin noindex)", bad((r) => /noindex/.test(r.robots)));
  report("MEDIA", "og:title y og:description", bad((r) => !r.ogTitle || !r.ogDesc));
  report("MEDIA", "og:image para compartir en redes y WhatsApp", bad((r) => !r.ogImage));
  report("BAJA", "og:url", bad((r) => !r.ogUrl));
  report("BAJA", "twitter:card", bad((r) => !r.twitter));
  report("MEDIA", "imágenes con texto alternativo", bad((r) => r.noAlt > 0));
  report("ALTA", "JSON-LD válido", bad((r) => !r.ldOk));
  report("BAJA", "datos estructurados (JSON-LD) presentes", bad((r) => r.ld === 0));
  add(A, rows.every((r) => r.lang?.startsWith("es")) ? "OK" : "MEDIA", "idioma del documento", rows[0]?.lang ?? "");

  const broken = [];
  for (const p of internal) {
    if (p.startsWith("/_next") || p.startsWith("/api")) continue;
    const r = await get(p, { method: "HEAD" });
    if (r.status >= 400) broken.push(`${p} (${r.status})`);
  }
  add(A, broken.length ? "ALTA" : "OK", "enlaces internos sin errores", broken.length ? broken.join(", ") : `${internal.size} enlaces`);
  const nf = await get(`/no-existe-${Date.now()}`);
  const nfHtml = await nf.text();
  add(A, nf.status === 404 ? "OK" : "ALTA", "página inexistente devuelve 404 real", `${nf.status}`);
  add(A, /noindex/.test(meta(nfHtml, "robots") ?? "") ? "OK" : "BAJA", "la página 404 no se indexa");
  const rd = await get("/soluciones/exportadores");
  add(A, rd.status === 308 || rd.status === 301 ? "OK" : "MEDIA", "redirección permanente de URL antigua", `${rd.status} → ${rd.headers.get("location")}`);
  const slash = await get("/eudr/");
  add(A, slash.status === 308 || slash.status === 301 ? "OK" : "MEDIA", "barra final redirige a la URL canónica", `${slash.status}`);
  const mf = await get("/site.webmanifest");
  add(A, mf.status === 200 ? "OK" : "BAJA", "manifest web", `${mf.status}`);
  return rows;
}

async function security() {
  const S = "Seguridad";
  const r = await get("/");
  const h = r.headers;
  const need = {
    "content-security-policy": "ALTA",
    "strict-transport-security": "ALTA",
    "x-content-type-options": "MEDIA",
    "x-frame-options": "MEDIA",
    "referrer-policy": "BAJA",
    "permissions-policy": "BAJA",
    "cross-origin-opener-policy": "BAJA",
  };
  for (const [k, sev] of Object.entries(need)) add(S, h.get(k) ? "OK" : sev, `cabecera ${k}`, h.get(k) ?? "falta");
  const csp = h.get("content-security-policy") ?? "";
  if (csp) {
    add(S, /frame-ancestors 'none'/.test(csp) ? "OK" : "MEDIA", "CSP impide incrustar el sitio en otro (clickjacking)");
    add(S, /object-src 'none'/.test(csp) && /base-uri 'self'/.test(csp) ? "OK" : "MEDIA", "CSP bloquea plugins y cambio de base");
    add(S, /form-action 'self'/.test(csp) ? "OK" : "BAJA", "CSP limita a dónde se envían formularios");
    add(S, /connect-src 'self'/.test(csp) ? "OK" : "MEDIA", "CSP impide enviar datos a otros dominios");
  }
  add(S, h.get("x-powered-by") ? "BAJA" : "OK", "no revela tecnología (X-Powered-By)", h.get("x-powered-by") ?? "");
  add(S, h.get("set-cookie") ? "ALTA" : "OK", "sin cookies antes del consentimiento", h.get("set-cookie") ?? "");
  const pdf = await get("/descargas/");
  void pdf;

  for (const p of ["/.env", "/.env.local", "/.git/config", "/package.json", "/next.config.ts", "/src/app/layout.tsx", "/_next/../.env", "/api/../../.env", "/server.js"]) {
    const x = await get(p);
    const body = await x.text();
    const leak = x.status === 200 && /(SECRET|DATABASE_URL|\[core\]|"dependencies")/.test(body);
    add(S, leak ? "ALTA" : "OK", `ruta sensible ${p} no expone contenido`, `${x.status}`);
  }

  const API = ["/api/leads", "/api/diagnosis", "/api/preferences", "/api/consent", "/api/track", "/api/verify/confirm", "/api/verify/resend", "/api/verify/status", "/api/resources/download"];
  const evil = { "content-type": "application/json", origin: "https://sitio-malicioso.example", "sec-fetch-site": "cross-site" };
  const okH = { "content-type": "application/json", origin: BASE, "sec-fetch-site": "same-origin" };
  const crossOk = [], typeOk = [], sizeOk = [], getOk = [], stackOk = [];
  for (const a of API) {
    const c = await get(a, { method: "POST", headers: evil, body: "{}" });
    if (c.status !== 403) crossOk.push(`${a} ${c.status}`);
    const t = await get(a, { method: "POST", headers: { ...okH, "content-type": "application/x-www-form-urlencoded" }, body: "a=1" });
    if (t.status !== 415) typeOk.push(`${a} ${t.status}`);
    const big = await get(a, { method: "POST", headers: okH, body: JSON.stringify({ x: "a".repeat(40_000) }) });
    if (big.status !== 413) sizeOk.push(`${a} ${big.status}`);
    const g = await get(a);
    if (g.status !== 405) getOk.push(`${a} ${g.status}`);
    const broken = await get(a, { method: "POST", headers: okH, body: "{no es json" });
    const bt = await broken.text();
    if (/at\s+\S+\s+\(|node_modules|SyntaxError/.test(bt) || broken.status >= 500) stackOk.push(`${a} ${broken.status}`);
  }
  add(S, crossOk.length ? "ALTA" : "OK", "APIs rechazan envíos desde otros sitios (CSRF)", crossOk.join(", ") || `${API.length} APIs → 403`);
  add(S, typeOk.length ? "MEDIA" : "OK", "APIs solo aceptan JSON", typeOk.join(", ") || "415");
  add(S, sizeOk.length ? "MEDIA" : "OK", "APIs rechazan cuerpos grandes", sizeOk.join(", ") || "413");
  add(S, getOk.length ? "BAJA" : "OK", "APIs solo aceptan POST", getOk.join(", ") || "405");
  add(S, stackOk.length ? "MEDIA" : "OK", "JSON roto no devuelve trazas ni error 500", stackOk.join(", ") || "400 sin trazas");

  // Límite de frecuencia: con la IP inventada en X-Forwarded-For no debe poder saltarse.
  let last = 0;
  for (let i = 0; i < 8; i++) {
    const x = await get("/api/preferences", { method: "POST", headers: { ...okH, "x-forwarded-for": `10.9.${i}.${i}, 203.0.113.7` }, body: JSON.stringify({ email: "x", choice: "todo" }) });
    last = x.status;
  }
  for (let i = 0; i < 6; i++) {
    const x = await get("/api/preferences", { method: "POST", headers: { ...okH, "x-forwarded-for": `10.8.${i}.${i}, 203.0.113.7` }, body: JSON.stringify({ email: "x", choice: "todo" }) });
    last = x.status;
  }
  add(S, last === 429 ? "OK" : "ALTA", "el límite de frecuencia no se salta inventando la IP (X-Forwarded-For)", `último estado ${last}`);
  const hp = await get("/api/leads", { method: "POST", headers: { ...okH, "x-forwarded-for": "198.51.100.20" }, body: JSON.stringify({ website: "spam", type: "demo" }) });
  add(S, hp.status === 202 ? "OK" : "MEDIA", "honeypot contra bots en formularios", `${hp.status}`);
  const xss = await get(`/blog?q=%3Cscript%3Ealert(1)%3C/script%3E`);
  const xt = await xss.text();
  add(S, xt.includes("<script>alert(1)</script>") ? "ALTA" : "OK", "parámetros de la URL no se reflejan sin escapar (XSS)");
}

const rows = await seo();
await security();
const order = { ALTA: 0, MEDIA: 1, BAJA: 2, OK: 3 };
findings.sort((a, b) => order[a.sev] - order[b.sev]);
const count = (s) => findings.filter((f) => f.sev === s).length;
const md = [
  `# Auditoría SEO técnico y seguridad · ${BASE}`, "", `Fecha: ${new Date().toISOString()} · ${rows.length} páginas del sitemap`, "",
  `Resultado: **${count("OK")} correctos**, ${count("ALTA")} altos, ${count("MEDIA")} medios, ${count("BAJA")} bajos`, "",
  "| Área | Severidad | Comprobación | Detalle |", "|---|---|---|---|",
  ...findings.map((f) => `| ${f.area} | ${f.sev === "OK" ? "✔ OK" : f.sev} | ${f.item} | ${String(f.detail).replace(/\|/g, "\\|").slice(0, 300)} |`),
].join("\n");
writeFileSync(join(OUT, "auditoria.md"), md);
console.log(md);
