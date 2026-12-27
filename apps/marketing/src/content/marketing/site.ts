/** Navegación, footer, consentimiento y páginas provisionales (H01-COPY §3, §15–17). */
import type { SegmentId } from "@/lib/marketing/types";

export const site = {
  name: "AGRODEVEC",
  // Dominio definitivo en NEXT_PUBLIC_SITE_URL (https). Sin él, el sitio se publica como vista previa sin indexar
  // (robots.txt bloquea todo y cada página lleva noindex), para que Google no registre una dirección equivocada.
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001").replace(/\/$/, ""),
  platformName: "Terra Link",

  nav: [
    { id: "plataforma", label: "Plataforma", href: "/plataforma" },
    {
      id: "soluciones",
      label: "Soluciones",
      href: "/soluciones",
      children: [
        { id: "cooperativas", label: "Acopio y cooperativas", href: "/soluciones/cooperativas" },
        { id: "compradores", label: "Compradores internacionales", href: "/soluciones/compradores" },
        { id: "enterprise", label: "Empresas multinacionales", href: "/soluciones/enterprise" },
      ],
    },
    { id: "eudr", label: "EUDR", href: "/eudr" },
    {
      id: "recursos",
      label: "Recursos",
      href: "/recursos",
      children: [
        { id: "checklist-eudr", label: "Checklist de preparación EUDR", href: "/recursos/checklist-eudr" },
        { id: "guia-trazabilidad", label: "Guía práctica de trazabilidad", href: "/recursos/guia-trazabilidad" },
        { id: "blog", label: "Blog: EUDR y trazabilidad", href: "/blog" },
        { id: "guia-demo", label: "Cómo solicitar su demo", href: "/blog/como-solicitar-demo-terra-link" },
        { id: "todos", label: "Ver todos los recursos", href: "/recursos" },
      ],
    },
    { id: "precios", label: "Precios", href: "/precios" },
    { id: "nosotros", label: "Nosotros", href: "/nosotros" },
    { id: "contacto", label: "Contacto", href: "/contacto" },
  ] as NavItem[],

  header: {
    demo: "Solicitar demo",
    demoShort: "Demo",
    diagnosisMobile: "Evaluar mi trazabilidad",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    skipLink: "Saltar al contenido",
    logoLabel: "Terra Link — Inicio",
  },

  footer: {
    tagline: "AGRODEVEC · Agro fintech: tecnología de vanguardia para el sector agrícola.",
    platformLine: "Terra Link es la plataforma de trazabilidad, riesgo y debida diligencia de AGRODEVEC.",
    contact: "WhatsApp +593 98 778 1303",
    location: "Quito, Ecuador",
    columns: [
      { title: "Plataforma", links: [
        { label: "Cómo funciona", href: "/#como-funciona" }, { label: "Módulos", href: "/plataforma#modulos" }, { label: "Roles", href: "/#roles" },
        { label: "Integraciones", href: "/integraciones" }, { label: "EUDR", href: "/eudr" }, { label: "Precios", href: "/precios" } ] },
      { title: "Soluciones", links: [
        { label: "Todas las soluciones", href: "/soluciones" }, { label: "Acopio y cooperativas", href: "/soluciones/cooperativas" },
        { label: "Compradores internacionales", href: "/soluciones/compradores" }, { label: "Empresas multinacionales", href: "/soluciones/enterprise" } ] },
      { title: "Recursos", links: [
        { label: "Checklist de preparación EUDR", href: "/recursos/checklist-eudr" }, { label: "Guía práctica de trazabilidad", href: "/recursos/guia-trazabilidad" },
        { label: "Blog", href: "/blog" }, { label: "Cómo solicitar su demo", href: "/blog/como-solicitar-demo-terra-link" }, { label: "Todos los recursos", href: "/recursos" } ] },
      { title: "Empresa", links: [ { label: "Nosotros", href: "/nosotros" }, { label: "Contacto", href: "/contacto" } ] },
    ],
    legal: [ { label: "Privacidad", href: "/privacidad" }, { label: "Cookies", href: "/cookies" } ],
    preferences: "Preferencias de cookies",
  },

  consent: {
    text: "Usamos cookies necesarias para que el sitio funcione y, con su permiso, cookies de analítica para entender cómo se utiliza y cookies de marketing de LinkedIn y Meta para medir nuestras campañas.",
    link: "Más información",
    configure: "Configurar",
    reject: "Rechazar",
    accept: "Aceptar",
    save: "Guardar preferencias",
    title: "Preferencias de cookies",
    categories: {
      necessary: { title: "Necesarias", text: "Permiten el funcionamiento básico del sitio. Siempre activas." },
      analytics: { title: "Analítica", text: "Nos ayudan a medir visitas y mejorar el contenido. Si completa un formulario, también relacionan las páginas que visitó con su solicitud para atenderle mejor." },
      marketing: { title: "Marketing", text: "Píxeles de LinkedIn y Meta: miden qué anuncio le trajo aquí, si solicitó una demostración o nos escribió por WhatsApp, y permiten mostrarle anuncios relacionados. No les enviamos su nombre ni su correo." },
    },
  },

  placeholder: {
    body: "Estamos preparando esta sección. Mientras tanto, podemos mostrarle cómo Terra Link se aplica a su operación.",
    resourceBody: "Este recurso estará disponible muy pronto. Déjenos su correo y se lo enviaremos en cuanto esté listo.",
    primary: "Solicitar una demostración",
    secondary: "Evaluar mi trazabilidad",
  },
};

export type NavItem = { id: string; label: string; href: string; children?: { id: string; label: string; href: string }[] };

export const segmentPages: Record<SegmentId, string> = {
  exportadores: "Exportadores y procesadores",
  cooperativas: "Acopiadores, cooperativas y asociaciones",
  compradores: "Compradores internacionales",
  enterprise: "Empresas multinacionales",
};

/** PDF de cada recurso, servidos desde /public/recursos/archivos. */
export const resourceFiles: Record<string, { href: string; size: string }> = {
  "checklist-eudr": { href: "/recursos/archivos/checklist-preparacion-eudr-agrodevec.pdf", size: "5 páginas · 340 KB" },
  "guia-trazabilidad": { href: "/recursos/archivos/guia-practica-trazabilidad-agrodevec.pdf", size: "6 páginas · 320 KB" },
};

export const resourcePages: Record<string, string> = {
  "checklist-eudr": "Checklist de preparación EUDR",
  "guia-trazabilidad": "Guía práctica de trazabilidad",
};
