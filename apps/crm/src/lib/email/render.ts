/**
 * Render de correos con la plantilla de marca (docs/marketing/email-template.html, MKT-04).
 * - Variables {{...}} sustituidas antes de convertir el texto (los valores se escapan).
 * - Formato del cuerpo: párrafos separados por línea en blanco, **negrita**, [texto](url), listas "- " y "1. ".
 * - Enlaces al sitio: UTM de la plantilla (MKT-02 §4) y redirección de seguimiento /r/{token}/{i}.
 */
export type RenderInput = {
  subject: string;
  preheader?: string | null;
  body: string;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
  cta2Label?: string | null;
  cta2Url?: string | null;
  utmCampaign?: string | null;
  utmContent?: string | null;
};

export type RenderOptions = {
  vars: Record<string, string | number | null | undefined>;
  token: string;
  publicUrl: string; // URL pública del CRM (seguimiento y preferencias)
  siteUrl: string;
  kind: "marketing" | "transaccional" | "interno";
  senderName: string;
  senderTitle: string;
  companyLegalName: string;
  preferencesUrl?: string;
  track?: boolean;
  greeting?: boolean;
};

export type Rendered = { subject: string; html: string; text: string; links: { i: number; url: string }[] };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function fillVars(text: string, vars: RenderOptions["vars"]): string {
  return text.replace(/\{\{\s*([a-z0-9_]+)\s*\}\}/gi, (_m, key: string) => {
    const v = vars[key];
    return v === null || v === undefined || v === "" ? "" : String(v);
  });
}

/** Detecta variables sin valor para avisar antes de enviar un correo manual. */
export function missingVars(text: string, vars: RenderOptions["vars"]): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(/\{\{\s*([a-z0-9_]+)\s*\}\}/gi)) {
    const v = vars[m[1]];
    if (v === null || v === undefined || v === "") out.add(m[1]);
  }
  return [...out];
}

function absolutize(url: string, siteUrl: string): string {
  const u = url.trim();
  if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
  if (u.startsWith("/")) return siteUrl.replace(/\/$/, "") + u;
  return u;
}

function withUtm(url: string, siteUrl: string, campaign?: string | null, content?: string | null): string {
  if (!campaign) return url;
  try {
    const target = new URL(url);
    const site = new URL(siteUrl);
    if (target.host !== site.host) return url;
    if (target.pathname.startsWith("/recursos/archivos/")) return url; // los PDF no llevan UTM
    target.searchParams.set("utm_source", "email");
    target.searchParams.set("utm_medium", "email");
    target.searchParams.set("utm_campaign", campaign);
    if (content) target.searchParams.set("utm_content", content);
    return target.toString();
  } catch {
    return url;
  }
}

export function renderEmail(tpl: RenderInput, opts: RenderOptions): Rendered {
  const links: { i: number; url: string }[] = [];
  const isInternal = opts.kind === "interno";
  const linkFor = (raw: string): string => {
    const filled = fillVars(raw, opts.vars);
    if (!filled) return "";
    let url = absolutize(filled, opts.siteUrl);
    url = withUtm(url, opts.siteUrl, tpl.utmCampaign, tpl.utmContent);
    const trackable = opts.track !== false && !isInternal && /^https?:/i.test(url) && !url.startsWith(opts.publicUrl);
    if (!trackable) return url;
    const i = links.length;
    links.push({ i, url });
    return `${opts.publicUrl.replace(/\/$/, "")}/r/${opts.token}/${i}`;
  };

  const subject = fillVars(tpl.subject, opts.vars).replace(/\s+/g, " ").trim();
  const preheader = tpl.preheader ? fillVars(tpl.preheader, opts.vars) : "";
  const bodyText = fillVars(tpl.body, opts.vars).trim();

  // --- cuerpo HTML
  const inline = (s: string) =>
    esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong style="color:#173D35;">$1</strong>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label: string, href: string) => {
        const u = linkFor(href.replace(/&amp;/g, "&"));
        return `<a href="${esc(u)}" style="color:#2B6650;font-weight:bold;">${label}</a>`;
      });
  const blocks = bodyText.split(/\n{2,}/);
  const html: string[] = [];
  // Dentro de un bloque, las líneas seguidas del mismo tipo (párrafo, lista con «- », lista numerada) forman un grupo.
  const kindOf = (l: string) => (/^- /.test(l) ? "ul" : /^\d+\. /.test(l) ? "ol" : "p");
  const groups: string[] = [];
  for (const block of blocks) {
    let current: string[] = [];
    let kind = "";
    for (const l of block.split("\n").map((x) => x.trim()).filter(Boolean)) {
      if (kindOf(l) !== kind && current.length) {
        groups.push(current.join("\n"));
        current = [];
      }
      kind = kindOf(l);
      current.push(l);
    }
    if (current.length) groups.push(current.join("\n"));
  }
  for (const block of groups) {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length && lines.every((l) => /^- /.test(l))) {
      html.push(`<ul style="margin:0 0 16px;padding-left:22px;">${lines.map((l) => `<li style="margin:0 0 8px;">${inline(l.slice(2))}</li>`).join("")}</ul>`);
    } else if (lines.length && lines.every((l) => /^\d+\. /.test(l))) {
      html.push(`<ol style="margin:0 0 16px;padding-left:22px;">${lines.map((l) => `<li style="margin:0 0 8px;">${inline(l.replace(/^\d+\. /, ""))}</li>`).join("")}</ol>`);
    } else if (lines.length) {
      html.push(`<p style="margin:0 0 16px;">${lines.map(inline).join("<br>")}</p>`);
    }
  }

  const ctaLabel = tpl.ctaLabel ? fillVars(tpl.ctaLabel, opts.vars) : "";
  const ctaHref = tpl.ctaUrl ? linkFor(tpl.ctaUrl) : "";
  const cta2Label = tpl.cta2Label ? fillVars(tpl.cta2Label, opts.vars) : "";
  const cta2Href = tpl.cta2Url ? linkFor(tpl.cta2Url) : "";
  const prefUrl = opts.preferencesUrl ?? "";

  const ctaHtml =
    ctaLabel && ctaHref
      ? `<tr><td class="px" style="padding:8px 32px 8px;"><table role="presentation" cellpadding="0" cellspacing="0" class="btn"><tr><td style="background:#2B6650;border-radius:8px;"><a href="${esc(ctaHref)}" style="display:inline-block;padding:14px 24px;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:bold;color:#FFFFFF;text-decoration:none;">${esc(ctaLabel)}</a></td></tr></table>${
          cta2Label && cta2Href ? `<p style="margin:14px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:15px;"><a href="${esc(cta2Href)}" style="color:#2B6650;font-weight:bold;">${esc(cta2Label)}</a></p>` : ""
        }</td></tr>`
      : "";

  const footer =
    opts.kind === "interno"
      ? `Aviso interno del CRM de AGRODEVEC. No reenviar fuera del equipo: contiene datos personales (LOPDP).`
      : `${
          opts.kind === "marketing"
            ? "Recibe este correo porque aceptó recibir recursos de AGRODEVEC al completar un formulario en agtech.ec."
            : "Recibe este correo porque lo solicitó al completar un formulario en agtech.ec."
        }<br>${
          prefUrl
            ? `<a href="${esc(prefUrl)}" style="color:#2B6650;">Elegir qué recibo</a> · <a href="${esc(prefUrl + (prefUrl.includes("?") ? "&" : "?") + "accion=baja")}" style="color:#2B6650;">Darme de baja</a> · `
            : ""
        }<a href="${esc(opts.siteUrl.replace(/\/$/, ""))}/privacidad" style="color:#2B6650;">Política de privacidad</a><br>${esc(opts.companyLegalName)} · Av. de los Shyris N35-174 y Suecia, Quito, Ecuador · Tel. <a href="tel:+59325155524" style="color:#2B6650;">+593 2 515 5524</a><br>Terra Link es la plataforma de trazabilidad de AGRODEVEC.`;

  const base = esc(opts.siteUrl.replace(/\/$/, ""));
  const socialHtml = isInternal
    ? ""
    : `<tr><td class="px" align="center" style="background:#F5F2E9;padding:20px 32px 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#4A5A57;"><p style="margin:0 0 10px;">Síganos y vea Terra Link en acción</p><table role="presentation" cellpadding="0" cellspacing="0"><tr>${SOCIAL_CHANNELS.map(
        (c) => `<td style="padding:0 6px;"><a href="${esc(c.href)}" title="${esc(c.name)}"><img src="${base}/marca/redes/${c.id}-64.png" width="32" height="32" alt="${esc(c.name)}" style="display:block;border:0;width:32px;height:32px;color:#2B6650;font-family:Arial,Helvetica,sans-serif;font-size:12px;"></a></td>`,
      ).join("")}</tr></table></td></tr>`;

  const greeting = opts.greeting === false || isInternal ? "" : `<p style="margin:0 0 16px;">Hola, ${esc(String(opts.vars.nombre ?? ""))}:</p>`;

  const doc = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="x-apple-disable-message-reformatting"><title>${esc(subject)}</title>
<style>@media (max-width:620px){.container{width:100%!important}.px{padding-left:20px!important;padding-right:20px!important}.btn a{display:block!important}}</style></head>
<body style="margin:0;padding:0;background:#F5F2E9;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#F5F2E9;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F2E9;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:600px;background:#FFFFFF;border-radius:12px;overflow:hidden;">
<tr><td class="px" style="background:#173D35;padding:18px 32px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="vertical-align:middle;"><span style="font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:bold;letter-spacing:1px;color:#F5F2E9;">AGRODEVEC${isInternal ? " · CRM" : ""}</span></td><td align="right" style="vertical-align:middle;"><img src="${esc(opts.siteUrl.replace(/\/$/, ""))}/marca/terra-link-cabecera-blanco-40px@2x.png" width="161" height="32" alt="Terra Link" style="display:block;border:0;height:32px;width:161px;color:#F5F2E9;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;"></td></tr></table></td></tr>
<tr><td class="px" style="padding:32px 32px 8px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#172B29;">${greeting}${html.join("\n")}</td></tr>
${ctaHtml}
${
  isInternal
    ? ""
    : `<tr><td class="px" style="padding:24px 32px 32px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#172B29;"><p style="margin:0;">${esc(opts.senderName)}<br><span style="color:#4A5A57;">${esc(opts.senderTitle)} · AGRODEVEC</span></p><p style="margin:12px 0 0;color:#4A5A57;font-size:14px;">Puede responder directamente a este correo. Oficina: +593 2 515 5524 · WhatsApp: +593 98 778 1303</p></td></tr>`
}
${socialHtml}
<tr><td class="px" style="background:#F5F2E9;padding:20px 32px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#4A5A57;">${footer}</td></tr>
</table></td></tr></table></body></html>`;

  // --- versión de texto
  const plain = (s: string) => s.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, l: string, h: string) => `${l} (${linkFor(h)})`);
  const textParts = [
    isInternal ? "" : `Hola, ${opts.vars.nombre ?? ""}:`,
    plain(bodyText),
    ctaLabel && ctaHref ? `${ctaLabel}: ${ctaHref}` : "",
    cta2Label && cta2Href ? `${cta2Label}: ${cta2Href}` : "",
    isInternal ? "" : `${opts.senderName}\n${opts.senderTitle} · AGRODEVEC\nOficina: +593 2 515 5524 · WhatsApp: +593 98 778 1303`,
    isInternal ? "" : `Síganos: ${SOCIAL_CHANNELS.map((c) => `${c.name} ${c.href}`).join(" · ")}`,
    "—",
    opts.kind === "interno"
      ? "Aviso interno del CRM de AGRODEVEC."
      : `${opts.kind === "marketing" ? "Recibe este correo porque aceptó recibir recursos de AGRODEVEC." : "Recibe este correo porque lo solicitó en agtech.ec."}${prefUrl ? `\nElegir qué recibo o darse de baja: ${prefUrl}` : ""}\n${opts.companyLegalName} · Av. de los Shyris N35-174 y Suecia, Quito, Ecuador · +593 2 515 5524`,
  ].filter(Boolean);

  return { subject, html: doc, text: textParts.join("\n\n"), links };
}

/** Canales oficiales de Terra Link (mismos que el sitio: apps/marketing/src/lib/contact/social.ts). */
export const SOCIAL_CHANNELS = [
  { id: "youtube", name: "YouTube", href: "https://www.youtube.com/@terralinkec" },
  { id: "instagram", name: "Instagram", href: "https://www.instagram.com/terralinkec/" },
  { id: "linkedin", name: "LinkedIn", href: "https://www.linkedin.com/company/147030607/" },
] as const;
