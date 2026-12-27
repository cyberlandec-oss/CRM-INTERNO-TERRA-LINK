import type { Metadata } from "next";
import { site } from "@/content/marketing/site";

/**
 * Metadatos SEO comunes (auditoría 2026-12-27).
 * - <title>: «Título · AGRODEVEC» si cabe en 65 caracteres (Google corta hacia los 60); si no, solo el título.
 * - Canonical, Open Graph completo (sitio, idioma, imagen 1200×630) y tarjeta grande para X/LinkedIn/WhatsApp.
 *   En Next, el openGraph de una página reemplaza el del layout: por eso cada página lo arma completo aquí.
 */
export const BRAND_SUFFIX = " · AGRODEVEC";
export const OG_IMAGE = { url: "/marca/og-terra-link-1200x630.jpg", width: 1200, height: 630, alt: "Terra Link · trazabilidad del cacao de la finca a Europa · AGRODEVEC" };

export function pageTitle(title: string): string {
  return (title + BRAND_SUFFIX).length <= 65 ? title + BRAND_SUFFIX : title;
}

type PageMetaInput = {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  ogTitle?: string;
  ogDescription?: string;
  publishedTime?: string;
  keywords?: string[];
  noindex?: boolean;
};

export function pageMetadata(p: PageMetaInput): Metadata {
  const ogTitle = p.ogTitle ?? p.title;
  const ogDescription = p.ogDescription ?? p.description;
  return {
    title: { absolute: pageTitle(p.title) },
    description: p.description,
    keywords: p.keywords,
    alternates: { canonical: p.path },
    openGraph: {
      type: p.type ?? "website",
      siteName: site.name,
      locale: "es_EC",
      title: ogTitle,
      description: ogDescription,
      url: p.path,
      images: [OG_IMAGE],
      ...(p.publishedTime ? { publishedTime: p.publishedTime } : {}),
    },
    twitter: { card: "summary_large_image", title: ogTitle, description: ogDescription, images: [OG_IMAGE.url] },
    ...(p.noindex ? { robots: { index: false, follow: false } } : {}),
  };
}

/** El sitio solo se indexa con su dominio definitivo en https (NEXT_PUBLIC_SITE_URL). Vistas previas y local: noindex. */
export const indexable = site.url.startsWith("https://") && !/^(localhost|127\.0\.0\.1)$/.test(new URL(site.url).hostname);

/** Identidad de la organización para datos estructurados (Google: panel de conocimiento, logo en resultados). */
export const ORG_ID = `${site.url}/#organizacion`;
export const orgLogo = { "@type": "ImageObject", url: `${site.url}/android-chrome-512x512.png`, width: 512, height: 512 };

/** JSON-LD seguro dentro de <script>: escapa «<» para que ningún texto pueda cerrar la etiqueta. */
export const jsonLdHtml = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

export function breadcrumb(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${site.url}${it.path === "/" ? "" : it.path}` || site.url })),
  };
}
