/**
 * Cuestionario de descubrimiento comercial.
 * 6 bloques (A–F). Cada opción declara:
 *  - `maturity` (0–2): madurez que se muestra al prospecto. Solo en preguntas de práctica.
 *  - `score`: aportes internos al scoring. Nunca se muestran al prospecto.
 * Principio: ningún punto sin una decisión que lo justifique (columna `decision` en MKT-05).
 */
export type ScoreDelta = {
  fit?: number; // Lead Score · Fit/Profile (≤40 en total)
  commercial?: number; // Lead Score · señales comerciales (≤20)
  relevance?: number; // Account Score · relevancia comercial (≤25)
  scale?: number; // Account Score · escala (≤25)
  exposure?: number; // Account Score · alcance comercial (≤25)
  strategic?: number; // Account Score · potencial estratégico (≤25)
};

export type Option = { value: string; label: string; maturity?: 0 | 1 | 2; score?: ScoreDelta; flags?: string[] };

export type Question = {
  id: string;
  label: string;
  help?: string;
  type: "single" | "multi";
  options: Option[];
};

export type Block = { id: "A" | "B" | "C" | "D" | "E" | "F"; title: string; intro: string; questions: Question[]; maturityLabel?: string };

export const BLOCKS: Block[] = [
  {
    id: "A",
    title: "Su organización",
    intro: "Para entender el tamaño y el contexto de su equipo.",
    questions: [
      {
        id: "a1_customers",
        label: "¿Cuántos clientes activos atiende su organización?",
        type: "single",
        options: [
          { value: "lt50", label: "Menos de 50 clientes", score: { scale: 3 } },
          { value: "50_500", label: "Entre 50 y 500 clientes", score: { scale: 8, fit: 3 } },
          { value: "500_2000", label: "Entre 500 y 2 000 clientes", score: { scale: 12, fit: 5 } },
          { value: "gt2000", label: "Más de 2 000 clientes", score: { scale: 15, fit: 6 } },
          { value: "ns", label: "No lo sé" },
        ],
      },
      {
        id: "a2_leads",
        label: "¿Cuántos contactos nuevos recibe al mes?",
        type: "single",
        options: [
          { value: "lt50", label: "Menos de 50", score: { scale: 2 } },
          { value: "50_500", label: "Entre 50 y 500", score: { scale: 5, fit: 2 } },
          { value: "500_2000", label: "Entre 500 y 2 000", score: { scale: 8, fit: 3 } },
          { value: "gt2000", label: "Más de 2 000", score: { scale: 10, fit: 4 } },
        ],
      },
      {
        id: "a3_team_size",
        label: "¿Cuántas personas participan en marketing y ventas?",
        type: "single",
        options: [
          { value: "0", label: "Solo una persona" },
          { value: "1", label: "Dos a cinco personas", score: { strategic: 2 } },
          { value: "2_5", label: "Seis a diez personas", score: { strategic: 5 } },
          { value: "gt5", label: "Más de diez personas", score: { strategic: 7 } },
        ],
      },
    ],
  },
  {
    id: "B",
    title: "Su proceso comercial",
    intro: "Cómo coordina actividades y da seguimiento a las oportunidades.",
    maturityLabel: "Proceso y seguimiento",
    questions: [
      {
        id: "b1_activities",
        label: "¿Qué actividades gestiona su equipo? (puede marcar varias)",
        type: "multi",
        options: [
          { value: "lead_generation", label: "Generación de demanda", score: { relevance: 4 } },
          { value: "content", label: "Contenido y comunicación", score: { relevance: 4 } },
          { value: "campaigns", label: "Publicidad y campañas", score: { relevance: 4, strategic: 3 } },
          { value: "opportunities", label: "Gestión de oportunidades", score: { relevance: 8, fit: 4 } },
          { value: "retention", label: "Atención y retención de clientes", score: { relevance: 8, fit: 4 } },
        ],
      },
      {
        id: "b2_shared_system",
        label: "¿Su equipo registra las actividades en un lugar compartido?",
        type: "single",
        options: [
          { value: "si", label: "Sí, de forma consistente", maturity: 2 },
          { value: "parcial", label: "Solo en algunos casos", maturity: 1 },
          { value: "no", label: "No", maturity: 0 },
        ],
      },
      {
        id: "b3_history",
        label: "¿Puede consultar el historial antes de contactar a un cliente?",
        type: "single",
        options: [
          { value: "si", label: "Sí, en el mismo sistema", maturity: 2 },
          { value: "lento", label: "A veces; la información está dispersa", maturity: 1 },
          { value: "no", label: "No", maturity: 0 },
        ],
      },
      {
        id: "b4_ownership",
        label: "¿Cada oportunidad tiene un responsable y un siguiente paso?",
        type: "single",
        options: [
          { value: "si", label: "Sí", maturity: 2 },
          { value: "parcial", label: "Parcialmente", maturity: 1 },
          { value: "no", label: "No", maturity: 0 },
        ],
      },
    ],
  },
  {
    id: "C",
    title: "Audiencias y contenido",
    intro: "Cómo define a quién quiere llegar y qué comunicar.",
    maturityLabel: "Planificación de marketing",
    questions: [
      {
        id: "c1_audience",
        label: "¿Qué tan definidos están sus públicos prioritarios?",
        type: "single",
        options: [
          { value: "documented", label: "Definidos y documentados", maturity: 2 },
          { value: "informal", label: "Definidos, pero no documentados", maturity: 1 },
          { value: "some", label: "Solo una parte", maturity: 1 },
          { value: "none", label: "Ninguno por ahora", maturity: 0 },
        ],
      },
      {
        id: "c2_calendar",
        label: "¿Tiene un calendario de contenidos o campañas?",
        type: "single",
        options: [
          { value: "sistema", label: "Sí, compartido con el equipo", maturity: 2 },
          { value: "archivos", label: "Existe, pero no está actualizado", maturity: 1 },
          { value: "papel", label: "No tenemos uno actualmente", maturity: 0 },
        ],
      },
      {
        id: "c3_messaging",
        label: "¿Adapta sus mensajes a los distintos públicos?",
        type: "single",
        options: [
          { value: "sistematico", label: "Sí, con mensajes definidos por público", maturity: 2 },
          { value: "ocasional", label: "A veces, según la campaña", maturity: 1 },
          { value: "no", label: "No", maturity: 0 },
        ],
      },
    ],
  },
  {
    id: "D",
    title: "Medición de resultados",
    intro: "Qué indicadores revisa y cómo mejora sus acciones.",
    maturityLabel: "Medición y aprendizaje",
    questions: [
      {
        id: "d1_attribution",
        label: "¿Qué parte de sus nuevos contactos proviene de acciones medibles?",
        type: "single",
        options: [
          { value: "most", label: "La mayoría", score: { exposure: 15, fit: 8 } },
          { value: "some", label: "Una parte", score: { exposure: 10, fit: 6 } },
          { value: "few", label: "Una parte pequeña", score: { exposure: 4, fit: 2 } },
          { value: "none", label: "Todavía no lo medimos" },
        ],
      },
      {
        id: "d2_reporting",
        label: "¿Su equipo revisa resultados de campañas con regularidad?",
        type: "single",
        options: [
          { value: "regular", label: "Sí, con indicadores y responsables", score: { exposure: 10, commercial: 6 } },
          { value: "sometimes", label: "A veces, sin una rutina fija", score: { exposure: 5, commercial: 3 } },
          { value: "no", label: "No" },
        ],
      },
      {
        id: "d3_channels",
        label: "¿Puede identificar qué canales generan más oportunidades?",
        type: "single",
        options: [
          { value: "si", label: "Sí", maturity: 2 },
          { value: "parcial", label: "Parcialmente", maturity: 1 },
          { value: "no", label: "No", maturity: 0 },
        ],
      },
      {
        id: "d4_alignment",
        label: "¿Comparte los resultados con quienes toman decisiones?",
        type: "single",
        options: [
          { value: "si", label: "Sí, de forma periódica", maturity: 2 },
          { value: "informal", label: "De manera ocasional", maturity: 1 },
          { value: "no", label: "No", maturity: 0 },
        ],
      },
    ],
  },
  {
    id: "E",
    title: "Tecnología",
    intro: "Qué herramientas utiliza el equipo.",
    maturityLabel: "Herramientas y coordinación",
    questions: [
      {
        id: "e1_tools",
        label: "¿Qué herramientas utiliza para organizar contactos y campañas?",
        type: "single",
        options: [
          { value: "papel", label: "Archivos o herramientas sin compartir", maturity: 0 },
          { value: "excel", label: "Hojas de cálculo compartidas", maturity: 1 },
          { value: "erp", label: "CRM u otras herramientas generales", maturity: 1 },
          { value: "plataforma", label: "Herramientas conectadas a un proceso común", maturity: 2 },
        ],
      },
      {
        id: "e2_connected_tools",
        label: "¿Necesita conectar sus herramientas actuales?",
        type: "single",
        options: [
          { value: "si", label: "Sí", score: { strategic: 8 } },
          { value: "quiza", label: "Quizá más adelante", score: { strategic: 3 } },
          { value: "no", label: "No" },
        ],
      },
      {
        id: "e3_evaluation",
        label: "¿Está evaluando nuevas formas de mejorar marketing o ventas?",
        type: "single",
        options: [
          { value: "activo", label: "Sí, comparamos alternativas ahora", score: { commercial: 5, strategic: 5 } },
          { value: "considerando", label: "Lo estamos considerando", score: { commercial: 2, strategic: 2 } },
          { value: "no", label: "No por ahora" },
        ],
      },
    ],
  },
  {
    id: "F",
    title: "Sus prioridades",
    intro: "Para acordar un siguiente paso útil.",
    questions: [
      {
        id: "f1_priority",
        label: "¿Cuál es su problema principal hoy?",
        type: "single",
        options: [
          { value: "leads", label: "Generar más oportunidades" },
          { value: "audiences", label: "Aclarar el mensaje y la audiencia" },
          { value: "followup", label: "Organizar el seguimiento comercial" },
          { value: "measurement", label: "Medir resultados de campañas" },
          { value: "coordination", label: "Coordinar marketing y ventas" },
          { value: "tools", label: "Conectar las herramientas del equipo" },
        ],
      },
      {
        id: "f2_timeline",
        label: "¿Para cuándo necesita tenerlo resuelto?",
        type: "single",
        options: [
          { value: "lt3", label: "En menos de 3 meses", score: { commercial: 5 } },
          { value: "3_6", label: "En 3 a 6 meses", score: { commercial: 3 } },
          { value: "gt6", label: "En más de 6 meses", score: { commercial: 1 } },
          { value: "sin", label: "Sin plazo definido" },
        ],
      },
      {
        id: "f3_next_step",
        label: "¿Qué le gustaría hacer después de esta revisión?",
        type: "single",
        options: [
          { value: "proyecto", label: "Conversar sobre un proyecto", score: { commercial: 10 }, flags: ["critical_intent", "project"] },
          { value: "contacto", label: "Contactar al equipo", score: { commercial: 8 }, flags: ["critical_intent", "contact"] },
          { value: "conversacion", label: "Conversar con un especialista", score: { commercial: 5 }, flags: ["conversation"] },
          { value: "info", label: "Solo recibir información por ahora" },
        ],
      },
    ],
  },
];

export const ALL_QUESTIONS = BLOCKS.flatMap((block) => block.questions.map((question) => ({ ...question, blockId: block.id })));

export type Answers = Record<string, string | string[]>;
