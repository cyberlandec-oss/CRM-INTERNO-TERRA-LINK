import type { MetadataRoute } from "next";
import { site } from "@/content/marketing/site";
import { indexable } from "@/lib/seo";

/** Con dominio definitivo: todo indexable salvo APIs y páginas personales. Sin él (vista previa): nada indexable. */
export default function robots(): MetadataRoute.Robots {
  if (!indexable) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/confirmar", "/preferencias"] },
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
