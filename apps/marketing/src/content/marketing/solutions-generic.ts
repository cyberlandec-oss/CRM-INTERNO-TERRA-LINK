import type { SegmentId } from "@/lib/marketing/types";
import type { IconName } from "@/components/ui/Icon";

export type SolutionPage = {
  id: SegmentId; label: string; navLabel: string; meta: { title: string; description: string };
  hero: { eyebrow: string; title: string; subtitle: string; proof: string };
  challenges: { title: string; items: { title: string; text: string; icon: IconName }[] };
  capabilities: { title: string; subtitle: string; items: { title: string; text: string; icon: IconName; detail?: string }[] };
  flow: { title: string; steps: { label: string; hint: string }[] };
  demo: { title: string; intro: string; steps: string[] };
  scope: { title: string; included: string[]; notIncluded: string[]; note?: string };
  faq: { q: string; a: string }[]; finalCta: { title: string; subtitle: string };
};

export const solutionsIndex = {
  meta: { title: "Enfoque por tipo de equipo", description: "Conversemos sobre las prioridades de su equipo y definamos un punto de partida." },
  eyebrow: "Enfoque", title: "Cada equipo tiene prioridades distintas",
  subtitle: "Comparta su contexto para conversar sobre objetivos y próximos pasos.",
};

const labels: Record<SegmentId, string> = {
  "small-business": "Equipos pequeños", "growing-teams": "Equipos en crecimiento",
  enterprise: "Organizaciones grandes", other: "Otros equipos",
};

function createPage(id: SegmentId): SolutionPage {
  const label = labels[id];
  return {
    id, label, navLabel: label,
    meta: { title: `${label} · AG TECH EC`, description: `Conversemos sobre los objetivos y prioridades de ${label.toLowerCase()}.` },
    hero: { eyebrow: label, title: "Un punto de partida para sus objetivos comerciales.", subtitle: "Revisemos el contexto de su organización antes de definir acciones y alcance.", proof: "Objetivos · prioridades · próximos pasos" },
    challenges: { title: "Preguntas para iniciar", items: [
      { title: "Objetivos", text: "¿Qué resultado quiere alcanzar y en qué plazo?", icon: "layers" },
      { title: "Audiencia", text: "¿Con quién necesita comunicarse?", icon: "user" },
      { title: "Seguimiento", text: "¿Cómo organiza hoy las conversaciones y tareas?", icon: "route" },
    ] },
    capabilities: { title: "Áreas para revisar", subtitle: "El alcance se acuerda después de entender sus necesidades.", items: [
      { title: "Planificación", text: "Objetivos, audiencias y prioridades.", icon: "clipboard" },
      { title: "Comunicación", text: "Mensajes, canales y calendario.", icon: "route" },
      { title: "Seguimiento", text: "Responsables, contactos y próximos pasos.", icon: "user" },
    ] },
    flow: { title: "Una conversación inicial", steps: [
      { label: "Contexto", hint: "Conocer su situación" }, { label: "Prioridades", hint: "Aclarar objetivos" },
      { label: "Opciones", hint: "Revisar alternativas" }, { label: "Siguiente paso", hint: "Acordar seguimiento" },
    ] },
    demo: { title: "Conversemos sobre su equipo", intro: "La primera conversación sirve para entender sus necesidades, sin asumir un alcance por adelantado.", steps: ["Comparta sus objetivos.", "Describa cómo trabaja hoy.", "Aclare sus prioridades.", "Acordemos los próximos pasos."] },
    scope: { title: "Alcance", included: ["Conversación inicial sobre sus objetivos.", "Revisión de prioridades y contexto.", "Definición de posibles próximos pasos."], notIncluded: ["No se publica una oferta, precio o plazo estándar.", "Cualquier alcance se confirma con el equipo antes de iniciar."] },
    faq: [
      { q: "¿Cómo empiezo?", a: "Envíe el formulario de contacto y coordinaremos una conversación inicial." },
      { q: "¿Hay una propuesta estándar?", a: "Estamos actualizando la información comercial. El equipo confirmará opciones y alcance según su necesidad." },
    ],
    finalCta: { title: "Comparta sus prioridades", subtitle: "Nuestro equipo se pondrá en contacto para conocer su contexto." },
  };
}

export const solutions: Record<SegmentId, SolutionPage> = {
  "small-business": createPage("small-business"), "growing-teams": createPage("growing-teams"),
  enterprise: createPage("enterprise"), other: createPage("other"),
};