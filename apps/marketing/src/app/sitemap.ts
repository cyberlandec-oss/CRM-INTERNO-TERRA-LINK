import type { MetadataRoute } from "next";
import { resourcePages, segmentPages, site } from "@/content/marketing/site";
import { publishedPosts } from "@/content/marketing/blog";
import { PRICING_DRAFT } from "@/content/marketing/pricing";

/**
 * Sitemap para buscadores (auditoría SEO 2026-12-27).
 * Solo URLs canónicas que responden 200: sin redirecciones (/soluciones/exportadores → /soluciones), sin borradores
 * (precios en borrador, artículos con draft) ni páginas personales (/confirmar, /preferencias).
 * lastmod: fecha real de publicación o actualización del artículo; las páginas fijas no la declaran para no inventarla.
 */
const REDIRECTED_SEGMENTS = new Set(["exportadores"]);

export default function sitemap(): MetadataRoute.Sitemap {
  const fixed: { path: string; priority: number }[] = [
    { path: "/", priority: 1 },
    { path: "/plataforma", priority: 0.9 },
    { path: "/demo", priority: 0.9 },
    { path: "/diagnostico", priority: 0.8 },
    { path: "/eudr", priority: 0.8 },
    { path: "/soluciones", priority: 0.8 },
    ...Object.keys(segmentPages).filter((s) => !REDIRECTED_SEGMENTS.has(s)).map((s) => ({ path: `/soluciones/${s}`, priority: 0.8 })),
    { path: "/integraciones", priority: 0.7 },
    ...(PRICING_DRAFT ? [] : [{ path: "/precios", priority: 0.7 }]),
    { path: "/recursos", priority: 0.7 },
    ...Object.keys(resourcePages).map((r) => ({ path: `/recursos/${r}`, priority: 0.7 })),
    { path: "/blog", priority: 0.7 },
    { path: "/nosotros", priority: 0.5 },
    { path: "/contacto", priority: 0.5 },
    { path: "/condiciones-demo", priority: 0.3 },
    { path: "/privacidad", priority: 0.2 },
    { path: "/cookies", priority: 0.2 },
  ];
  const posts = publishedPosts().map((p) => ({
    url: `${site.url}/blog/${p.slug}`,
    lastModified: new Date(p.updated ?? p.date),
    changeFrequency: "yearly" as const,
    priority: 0.6,
  }));
  return [...fixed.map((f) => ({ url: `${site.url}${f.path}`, changeFrequency: "monthly" as const, priority: f.priority })), ...posts];
}
