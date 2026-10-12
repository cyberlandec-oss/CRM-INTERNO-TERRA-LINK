import type { MetadataRoute } from "next";
import { site } from "@/content/marketing/site";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/confirmar"] }, sitemap: `${site.url}/sitemap.xml` };
}
