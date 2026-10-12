/** Navegación, footer, consentimiento y textos compartidos del sitio. */
import type { SegmentId } from "@/lib/marketing/types";

export const site = {
  name: "AG TECH EC",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://agtech.ec",
  nav: [
    { id: "servicios", label: "Enfoque", href: "/servicios" },
    { id: "soluciones", label: "Equipos", href: "/soluciones" },
    { id: "recursos", label: "Recursos", href: "/recursos" },
    { id: "blog", label: "Blog", href: "/blog" },
    { id: "nosotros", label: "Nosotros", href: "/nosotros" },
    { id: "contacto", label: "Contacto", href: "/contacto" },
  ] as NavItem[],

  header: {
    demo: "Contactar al equipo",
    demoShort: "Contacto",
    diagnosisMobile: "Contactar al equipo",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    skipLink: "Saltar al contenido",
    logoLabel: "AG TECH EC — Inicio",
  },

  footer: {
    tagline: "AG TECH EC · Marketing y ventas.",
    platformLine: "Conversemos sobre los objetivos de su equipo.",
    contact: "WhatsApp +593 98 778 1303",
    location: "Quito, Ecuador",
    columns: [
      { title: "Enfoque", links: [
        { label: "Cómo empezamos", href: "/#como-funciona" }, { label: "Áreas de trabajo", href: "/#capacidades" },
        { label: "Servicios", href: "/servicios" }, { label: "Equipos", href: "/soluciones" } ] },
      { title: "Recursos", links: [
        { label: "Blog", href: "/blog" }, { label: "Recursos", href: "/recursos" } ] },
      { title: "Empresa", links: [ { label: "Nosotros", href: "/nosotros" }, { label: "Contacto", href: "/contacto" } ] },
    ],
    legal: [ { label: "Privacidad", href: "/privacidad" }, { label: "Cookies", href: "/cookies" } ],
    preferences: "Preferencias de cookies",
  },

  consent: {
    text: "Usamos cookies necesarias para que el sitio funcione y, con su permiso, cookies de analítica para entender cómo se utiliza.",
    link: "Más información",
    configure: "Configurar",
    reject: "Rechazar",
    accept: "Aceptar",
    save: "Guardar preferencias",
    title: "Preferencias de cookies",
    categories: {
      necessary: { title: "Necesarias", text: "Permiten el funcionamiento básico del sitio. Siempre activas." },
      analytics: { title: "Analítica", text: "Nos ayudan a medir visitas y mejorar el contenido." },
      marketing: { title: "Marketing", text: "Permiten medir campañas y personalizar comunicaciones." },
    },
  },

  placeholder: {
    body: "Estamos actualizando esta sección. Mientras tanto, puede conversar con nuestro equipo.",
    resourceBody: "Estamos preparando nuevos recursos. Consulte al equipo para conocer las novedades.",
    primary: "Contactar al equipo",
    secondary: "Conocer el enfoque",
  },
};

export type NavItem = { id: string; label: string; href: string; children?: { id: string; label: string; href: string }[] };

export const segmentPages: Record<SegmentId, string> = {
  "small-business": "Equipos pequeños",
  "growing-teams": "Equipos en crecimiento",
  other: "Otros equipos",
  enterprise: "Organizaciones grandes",
};

export const resourceFiles: Record<string, { href: string; size: string }> = {};

export const resourcePages: Record<string, string> = {};
