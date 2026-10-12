import { chromium } from '/tmp/claude-0/qa/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const p = await b.newPage();
for (const [src, out, title] of [['checklist.html','checklist-preparacion-eudr-agtech-ec.pdf','Checklist de preparación EUDR'],['guia.html','guia-practica-trazabilidad-agtech-ec.pdf','Guía práctica de trazabilidad']]) {
  await p.goto('file:///home/claude/pdfs/' + src, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: `<div style="width:100%;font-family:Arial;font-size:7px;color:#4A5A57;padding:0 16mm;display:flex;justify-content:space-between"><span>AG TECH EC · ${title} · v1.0 · octubre 2026 · Av. de los Shyris N35-174 y Suecia, Quito · Tel. +593 2 515 5524</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>` });
}
await b.close();
