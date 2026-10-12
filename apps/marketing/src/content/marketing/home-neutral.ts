import type { HomeContent } from "@/lib/marketing/types";

export const home: HomeContent = {
  meta: { title: "Marketing y ventas para empresas · AG TECH EC", description: "Conozca AG TECH EC y converse con nuestro equipo sobre sus objetivos comerciales.", ogTitle: "Marketing y ventas para empresas", ogDescription: "Un punto de contacto para conocer al equipo de AG TECH EC." },
  hero: {
    eyebrow: "AG TECH EC", title: "Conversemos sobre sus objetivos comerciales.", subtitle: "Estamos actualizando nuestra propuesta. Cuéntenos qué necesita y nuestro equipo se pondrá en contacto.",
    primary: { id: "hero_contact", label: "Contactar al equipo", href: "/contacto", variant: "primary", event: "CTA_CLICKED" },
    secondary: { id: "hero_services", label: "Conocer el enfoque", href: "/servicios", variant: "secondary", event: "CTA_CLICKED" },
    trustLine: "Atención del equipo AG TECH EC.", visualAlt: "Resumen del proceso de planificación y seguimiento comercial.",
  },
  problems: {
    title: "Un proceso comercial claro ayuda a tomar mejores decisiones.", intro: "Cada equipo tiene objetivos, canales y prioridades distintos. El primer paso es entender el contexto.", linkLabel: "Conocer el enfoque",
    items: [
      { id: "prioridades", title: "Prioridades claras", icon: "layers", href: "#enfoque", description: "Alinear objetivos, audiencia y acciones antes de iniciar una campaña." },
      { id: "seguimiento", title: "Seguimiento consistente", icon: "route", href: "#proceso", description: "Mantener el contexto de cada conversación y definir próximos pasos." },
      { id: "medicion", title: "Aprendizaje medible", icon: "file", href: "#capacidades", description: "Revisar resultados y ajustar el trabajo con información útil." },
    ],
  },
  solution: {
    eyebrow: "Un enfoque comercial", title: "Planificación, comunicación y seguimiento.", subtitle: "Conozcamos primero sus objetivos y la forma en que trabaja hoy.",
    flow: [
      { id: "objetivos", label: "Objetivos", hint: "Qué quiere lograr", icon: "clipboard" },
      { id: "audiencia", label: "Audiencia", hint: "A quién quiere llegar", icon: "user" },
      { id: "acciones", label: "Acciones", hint: "Qué conviene probar", icon: "route" },
      { id: "resultados", label: "Resultados", hint: "Qué aprender", icon: "file" },
    ],
  },
  howItWorks: {
    title: "Cómo empezar", subtitle: "Una conversación inicial permite definir el siguiente paso.",
    steps: [
      { step: "01", title: "Comparta el contexto", description: "Cuéntenos sobre su organización, sus objetivos y sus prioridades." },
      { step: "02", title: "Revisemos el reto", description: "Identificaremos preguntas y necesidades que conviene aclarar." },
      { step: "03", title: "Acordemos prioridades", description: "Definiremos qué información hace falta para proponer un alcance." },
      { step: "04", title: "Planifiquemos el seguimiento", description: "Acordaremos responsables y próximos pasos." },
    ],
    cta: { id: "how_contact", label: "Iniciar una conversación", href: "/contacto", variant: "link", event: "CTA_CLICKED" },
  },
  capabilities: {
    title: "Áreas de trabajo", subtitle: "El alcance se define en función de cada organización.",
    items: [
      { id: "cap-planificacion", title: "Planificación", icon: "clipboard", href: "/servicios", linkLabel: "Conocer más", description: "Aclarar objetivos, audiencias, mensajes y prioridades." },
      { id: "cap-campanas", title: "Campañas", icon: "route", href: "/servicios", linkLabel: "Conocer más", description: "Organizar acciones y comunicaciones según el contexto del equipo." },
      { id: "cap-seguimiento", title: "Gestión comercial", icon: "user", href: "/servicios", linkLabel: "Conocer más", description: "Dar seguimiento a contactos, conversaciones y oportunidades." },
      { id: "cap-medicion", title: "Medición", icon: "file", href: "/servicios", linkLabel: "Conocer más", description: "Revisar resultados y documentar aprendizajes." },
    ],
  },
  segments: {
    title: "Un proceso adecuado para cada equipo", subtitle: "El tamaño y la etapa de cada organización cambian sus prioridades.",
    items: [
      { id: "small-business", label: "Equipos pequeños", pitch: "Empiece por definir prioridades y próximos pasos.", bullets: ["Aclare objetivos inmediatos.", "Ordene las acciones pendientes.", "Establezca una forma simple de seguimiento."], cta: { id: "segment_small", label: "Conversar con el equipo", href: "/contacto", variant: "primary", event: "CTA_CLICKED" } },
      { id: "growing-teams", label: "Equipos en crecimiento", pitch: "Coordine campañas y seguimiento entre personas.", bullets: ["Comparta contexto y responsabilidades.", "Mantenga consistencia entre canales.", "Revise resultados de forma periódica."], cta: { id: "segment_growing", label: "Conversar con el equipo", href: "/contacto", variant: "primary", event: "CTA_CLICKED" } },
      { id: "enterprise", label: "Organizaciones grandes", pitch: "Alinee prioridades entre áreas y equipos.", bullets: ["Documente objetivos comunes.", "Coordine responsables y aprobaciones.", "Defina indicadores de seguimiento."], cta: { id: "segment_enterprise", label: "Conversar con el equipo", href: "/contacto", variant: "primary", event: "CTA_CLICKED" } },
      { id: "other", label: "Otros equipos", pitch: "Comparta su contexto para encontrar un punto de partida.", bullets: ["Describa su organización.", "Explique qué quiere mejorar.", "Acordemos una conversación inicial."], cta: { id: "segment_other", label: "Conversar con el equipo", href: "/contacto", variant: "primary", event: "CTA_CLICKED" } },
    ],
  },
  integrations: {
    title: "Conversemos sobre sus herramientas", intro: "Comparta qué sistemas usa su equipo y qué necesita resolver. El alcance se revisa caso por caso.",
    items: [
      { id: "herramientas", text: "Revisión de las herramientas actuales", icon: "layers" },
      { id: "procesos", text: "Identificación de necesidades de intercambio de información", icon: "route" },
      { id: "alcance", text: "Definición de próximos pasos", icon: "clipboard" },
    ], cta: { id: "integration_contact", label: "Consultar al equipo", href: "/contacto", variant: "link", event: "CTA_CLICKED" },
  },
  resources: { title: "Nuevos recursos en preparación", subtitle: "Estamos organizando materiales para compartir próximamente.", items: [], all: { id: "resources_all", label: "Consultar al equipo", href: "/contacto", variant: "link", event: "CTA_CLICKED" } },
  finalCta: {
    title: "¿Qué quiere mejorar en su proceso comercial?", subtitle: "Déjenos sus datos y coordinaremos una conversación inicial.",
    primary: { id: "final_contact", label: "Contactar al equipo", href: "/contacto", variant: "primary", event: "CTA_CLICKED" },
    secondary: { id: "final_services", label: "Ver el enfoque", href: "/servicios", variant: "secondary", event: "CTA_CLICKED" }, microcopy: "Sin compromiso.",
  },
};