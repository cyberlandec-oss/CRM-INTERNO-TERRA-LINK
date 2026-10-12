import type { AnalyticsEventName } from "@/lib/analytics/events";

export type BlogSection = { heading: string; paragraphs: string[]; bullets?: string[]; numbered?: boolean };
export type BlogCta = "resource" | "contact";
export type BlogPost = {
  slug: string; title: string; description: string; date: string; updated?: string; minutes: number;
  category: string; keywords: string[]; intro: string; sections: BlogSection[];
  midCta: BlogCta; endCta: BlogCta; related: { label: string; href: string }[];
  sources: { label: string; href: string }[];
};

export const BLOG_CTAS: Record<BlogCta, { title: string; text: string; label: string; href: string; event: AnalyticsEventName }> = {
  resource: { title: "Recursos en preparación", text: "Consulte al equipo para conocer los materiales disponibles.", label: "Contactar al equipo", href: "/contacto", event: "CTA_CLICKED" },
  contact: { title: "Conversemos", text: "Comparta sus objetivos con nuestro equipo.", label: "Contactar al equipo", href: "/contacto", event: "CTA_CLICKED" },
};

export function publishedPosts(): BlogPost[] {
  return [];
}
