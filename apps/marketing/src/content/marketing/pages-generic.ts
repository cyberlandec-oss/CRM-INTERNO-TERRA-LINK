import type { IconName } from "@/components/ui/Icon";
import type { AnalyticsEventName } from "@/lib/analytics/events";

export type Cta = { label: string; href: string; ctaId: string; event: AnalyticsEventName; variant?: "primary" | "secondary" | "inverse" | "outline-inverse" };
export type Block =
  | { kind: "cards"; id: string; title: string; subtitle?: string; tone?: "blanco" | "marfil"; items: { id?: string; icon: IconName; title: string; text: string; detail?: string }[] }
  | { kind: "steps"; id: string; title: string; subtitle?: string; tone?: "blanco" | "marfil"; steps: { label: string; hint: string }[] }
  | { kind: "facts"; id: string; title: string; subtitle?: string; tone?: "blanco" | "marfil"; rows: { label: string; value: string }[]; note?: string }
  | { kind: "detail"; id: string; title: string; eyebrow?: string; tone?: "blanco" | "marfil"; icon: IconName; paragraphs: string[]; bullets?: string[]; callout?: string }
  | { kind: "scope"; id: string; title: string; included: string[]; notIncluded: string[]; note?: string }
  | { kind: "faq"; id: string; title: string; items: { q: string; a: string }[] }
  | { kind: "links"; id: string; title: string; items: { label: string; text: string; href: string }[] }
  | { kind: "sources"; id: string; title: string; items: { label: string; href: string }[]; note?: string }
  | { kind: "office"; id: string; title: string; text: string };
export type InfoPage = {
  id: string; path: string; label: string; meta: { title: string; description: string };
  hero: { eyebrow: string; title: string; subtitle: string; note?: string; ctas: Cta[] };
  blocks: Block[]; finalCta: { title: string; subtitle: string; ctas: Cta[] };
};

const contact = (id: string, label = "Contactar al equipo", variant: Cta["variant"] = "primary"): Cta => ({ label, href: "/contacto", ctaId: `${id}_contact`, event: "CTA_CLICKED", variant });

export const infoPages: Record<"servicios" | "integraciones" | "nosotros", InfoPage> = {
  servicios: {
    id: "servicios", path: "/servicios", label: "Enfoque",
    meta: { title: "Enfoque comercial · AG TECH EC", description: "Conozca cómo iniciamos conversaciones sobre objetivos de marketing y ventas." },
    hero: { eyebrow: "Enfoque", title: "Primero entendemos sus objetivos.", subtitle: "Estamos actualizando nuestra propuesta. Podemos conversar sobre prioridades, comunicación y seguimiento.", ctas: [contact("servicios_hero"), { label: "Ver equipos", href: "/soluciones", ctaId: "servicios_equipos", event: "CTA_CLICKED", variant: "secondary" }] },
    blocks: [
      { kind: "cards", id: "areas", title: "Áreas para conversar", tone: "blanco", items: [
        { icon: "clipboard", title: "Planificación", text: "Aclarar objetivos, audiencias y prioridades." },
        { icon: "route", title: "Comunicación", text: "Revisar mensajes, canales y calendario." },
        { icon: "user", title: "Seguimiento", text: "Organizar responsables, contactos y próximos pasos." },
      ] },
      { kind: "steps", id: "proceso", title: "Cómo empezar", tone: "marfil", steps: [
        { label: "Contexto", hint: "Conocer su situación" }, { label: "Objetivos", hint: "Aclarar prioridades" },
        { label: "Opciones", hint: "Revisar alternativas" }, { label: "Seguimiento", hint: "Acordar próximos pasos" },
      ] },
      { kind: "faq", id: "preguntas", title: "Preguntas frecuentes", items: [
        { q: "¿Qué servicios están disponibles?", a: "Estamos actualizando la información. Contacte al equipo para conversar sobre sus necesidades." },
        { q: "¿Cómo se define el alcance?", a: "Revisamos los objetivos y el contexto antes de acordar un alcance, responsables o plazos." },
      ] },
    ],
    finalCta: { title: "Hablemos de sus prioridades", subtitle: "Comparta el contexto de su organización.", ctas: [contact("servicios_final", "Iniciar una conversación", "inverse")] },
  },
  integraciones: {
    id: "integraciones", path: "/integraciones", label: "Herramientas",
    meta: { title: "Herramientas y procesos · AG TECH EC", description: "Conversemos sobre las herramientas de su equipo y sus necesidades de trabajo." },
    hero: { eyebrow: "Herramientas", title: "Revisemos cómo trabaja su equipo.", subtitle: "Comparta qué sistemas utiliza y qué procesos quiere mejorar. Las alternativas se evalúan según cada caso.", ctas: [contact("herramientas_hero")] },
    blocks: [
      { kind: "cards", id: "revision", title: "Qué podemos revisar", tone: "blanco", items: [
        { icon: "layers", title: "Herramientas actuales", text: "Qué sistemas utiliza cada equipo y para qué." },
        { icon: "route", title: "Procesos", text: "Dónde se repiten tareas o se pierde contexto." },
        { icon: "clipboard", title: "Necesidades", text: "Qué conviene aclarar antes de elegir una alternativa." },
      ] },
      { kind: "steps", id: "proceso", title: "Una revisión inicial", tone: "marfil", steps: [
        { label: "Objetivos", hint: "Qué necesita lograr" }, { label: "Sistemas", hint: "Qué utiliza hoy" },
        { label: "Opciones", hint: "Qué alternativas existen" },
      ] },
    ],
    finalCta: { title: "Conversemos sobre sus herramientas", subtitle: "El equipo confirmará las opciones según sus necesidades.", ctas: [contact("herramientas_final", "Consultar al equipo", "inverse")] },
  },
  nosotros: {
    id: "nosotros", path: "/nosotros", label: "Nosotros",
    meta: { title: "AG TECH EC · Marketing y ventas", description: "Conozca al equipo de AG TECH EC y póngase en contacto." },
    hero: { eyebrow: "AG TECH EC", title: "Conozcamos su organización.", subtitle: "Estamos actualizando nuestra presentación institucional. Puede contactarnos para conversar directamente con el equipo.", ctas: [contact("nosotros_hero", "Hablar con el equipo")] },
    blocks: [
      { kind: "cards", id: "principios", title: "Cómo trabajamos", tone: "blanco", items: [
        { icon: "user", title: "Escuchamos", text: "Partimos de las necesidades y objetivos de cada organización." },
        { icon: "clipboard", title: "Acordamos el alcance", text: "Definimos los próximos pasos en conjunto." },
        { icon: "route", title: "Damos seguimiento", text: "Mantenemos claridad sobre responsables y acuerdos." },
      ] },
      { kind: "office", id: "contacto", title: "Póngase en contacto", text: "Nuestro equipo puede coordinar una conversación inicial." },
    ],
    finalCta: { title: "¿Tiene una pregunta?", subtitle: "Escríbanos y le responderemos.", ctas: [contact("nosotros_final", "Contactar al equipo", "inverse")] },
  },
};