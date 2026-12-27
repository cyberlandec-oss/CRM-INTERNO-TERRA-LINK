// Regenera los dos PDF de recursos a partir de los HTML de esta carpeta (A4, mismo pie de página).
// Uso, desde la raíz del repo:  node docs/web/recursos-src/render.mjs
// Requiere Playwright con Chromium. Escribe en apps/marketing/public/recursos/archivos/.
// (Si se cambia el checklist, antes: python3 docs/web/recursos-src/gen_checklist.py)
import { readFileSync, writeFileSync, mkdtempSync, copyFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../../..");
const out = join(root, "apps/marketing/public/recursos/archivos");
const { chromium } = createRequire(join(root, "apps/crm/package.json"))("playwright");

// La hoja de estilos apunta a la fuente con una ruta absoluta antigua: se copia a una carpeta temporal con la ruta local.
const tmp = mkdtempSync(join(tmpdir(), "recursos-"));
const css = readFileSync(join(here, "brand.css"), "utf8").replace(/url\("file:\/\/[^"]*InterVariable-latin\.woff2"\)/, `url("file://${root}/apps/marketing/src/app/fonts/InterVariable-latin.woff2")`);
writeFileSync(join(tmp, "brand.css"), css);
for (const f of ["checklist.html", "guia.html"]) copyFileSync(join(here, f), join(tmp, f));

const docs = [
  ["checklist.html", "checklist-preparacion-eudr-agrodevec.pdf", "Checklist de preparación EUDR"],
  ["guia.html", "guia-practica-trazabilidad-agrodevec.pdf", "Guía práctica de trazabilidad"],
];
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [src, pdf, title] of docs) {
  await page.goto(`file://${join(tmp, src)}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({
    path: join(out, pdf), format: "A4", printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: "<span></span>",
    footerTemplate: `<div style="width:100%;font-family:Arial;font-size:7px;color:#4A5A57;padding:0 16mm;display:flex;justify-content:space-between"><span>AGRODEVEC · ${title} · v1.0 · octubre 2026 · Av. de los Shyris N35-174 y Suecia, Quito · Tel. +593 2 515 5524</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
  });
  console.log("PDF:", pdf);
}
await browser.close();
