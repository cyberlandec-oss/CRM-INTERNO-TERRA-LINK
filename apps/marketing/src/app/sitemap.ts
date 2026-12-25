import type { MetadataRoute } from "next";
import { resourcePages, segmentPages, site } from "@/content/marketing/site";
import { publishedPosts } from "@/content/marketing/blog";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/", "/demo", "/diagnostico", "/plataforma", "/eudr", "/integraciones", "/nosotros", "/contacto", "/recursos", "/soluciones",
    ...Object.keys(segmentPages).map((s) => `/soluciones/${s}`),
    ...Object.keys(resourcePages).map((r) => `/recursos/${r}`),
    "/blog", ...publishedPosts().map((p) => `/blog/${p.slug}`),
    "/precios", "/privacidad", "/cookies", "/condiciones-demo",
  ];
  return paths.map((path) => ({ url: `${site.url}${path}`, changeFrequency: "monthly", priority: path === "/" ? 1 : 0.6 }));
}
