// COPIA SINCRONIZADA de apps/marketing/src/lib/diagnosis — no editar aquí; el test diagnosis.sync.test.ts verifica que sean idénticas.
/**
 * WF-03 — Cuestionario de diagnóstico V1.0 (MKT-05).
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
  exposure?: number; // Account Score · exposición EUDR/internacional (≤25)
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
    title: "Su operación",
    intro: "Para dimensionar su caso. Use valores aproximados.",
    questions: [
      {
        id: "a1_volumen",
        label: "¿Cuánto cacao gestiona su organización al año?",
        type: "single",
        options: [
          { value: "lt50", label: "Menos de 50 toneladas", score: { scale: 3 } },
          { value: "50_500", label: "Entre 50 y 500 toneladas", score: { scale: 8, fit: 3 } },
          { value: "500_2000", label: "Entre 500 y 2 000 toneladas", score: { scale: 12, fit: 5 } },
          { value: "gt2000", label: "Más de 2 000 toneladas", score: { scale: 15, fit: 6 } },
          { value: "ns", label: "No lo sé" },
        ],
      },
      {
        id: "a2_proveedores",
        label: "¿Con cuántos productores o proveedores trabaja?",
        type: "single",
        options: [
          { value: "lt50", label: "Menos de 50", score: { scale: 2 } },
          { value: "50_500", label: "Entre 50 y 500", score: { scale: 5, fit: 2 } },
          { value: "500_2000", label: "Entre 500 y 2 000", score: { scale: 8, fit: 3 } },
          { value: "gt2000", label: "Más de 2 000", score: { scale: 10, fit: 4 } },
        ],
      },
      {
        id: "a3_instalaciones",
        label: "¿Cuántos centros de acopio o plantas opera?",
        type: "single",
        options: [
          { value: "0", label: "Ninguno (no recibo cacao directamente)" },
          { value: "1", label: "Uno", score: { strategic: 2 } },
          { value: "2_5", label: "Entre 2 y 5", score: { strategic: 5 } },
          { value: "gt5", label: "Más de 5", score: { strategic: 7 } },
        ],
      },
    ],
  },
  {
    id: "B",
    title: "Su cadena de suministro",
    intro: "Qué etapas maneja y hasta dónde puede reconstruir el recorrido.",
    maturityLabel: "Trazabilidad de la cadena",
    questions: [
      {
        id: "b1_etapas",
        label: "¿Qué etapas maneja directamente? (puede marcar varias)",
        type: "multi",
        options: [
          { value: "acopio", label: "Acopio o recepción", score: { relevance: 4 } },
          { value: "beneficio", label: "Fermentación y secado", score: { relevance: 4 } },
          { value: "industria", label: "Procesamiento industrial (pasta, manteca, polvo, chocolate)", score: { relevance: 4, strategic: 3 } },
          { value: "exportacion", label: "Exportación", score: { relevance: 8, fit: 4 } },
          { value: "importacion", label: "Importación o compra internacional", score: { relevance: 8, fit: 4 } },
        ],
      },
      {
        id: "b2_lotes",
        label: "¿Puede relacionar cada lote con las entregas que lo componen?",
        type: "single",
        options: [
          { value: "si", label: "Sí, en todos los lotes", maturity: 2 },
          { value: "parcial", label: "En algunos lotes", maturity: 1 },
          { value: "no", label: "No", maturity: 0 },
        ],
      },
      {
        id: "b3_atras",
        label: "Desde un embarque, ¿puede llegar hasta las parcelas de origen?",
        type: "single",
        options: [
          { value: "si", label: "Sí, en menos de un día", maturity: 2 },
          { value: "lento", label: "Sí, pero toma días o depende de una persona", maturity: 1 },
          { value: "no", label: "No", maturity: 0 },
        ],
      },
      {
        id: "b4_adelante",
        label: "Desde un productor, ¿puede saber en qué lotes y embarques terminó su cacao?",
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
    title: "Geolocalización",
    intro: "La ubicación de las parcelas es el dato que más piden los compradores.",
    maturityLabel: "Geolocalización de parcelas",
    questions: [
      {
        id: "c1_cobertura",
        label: "¿Qué parte de sus parcelas tiene geolocalización?",
        type: "single",
        options: [
          { value: "todas_poligono", label: "Todas, con polígono cuando la parcela lo requiere", maturity: 2 },
          { value: "todas_punto", label: "Todas, pero solo con un punto GPS", maturity: 1 },
          { value: "parte", label: "Solo una parte", maturity: 1 },
          { value: "ninguna", label: "Ninguna", maturity: 0 },
        ],
      },
      {
        id: "c2_almacen",
        label: "¿Dónde guarda esa información?",
        type: "single",
        options: [
          { value: "sistema", label: "En un sistema GIS o una plataforma", maturity: 2 },
          { value: "archivos", label: "En archivos sueltos (Excel, KML, fotos)", maturity: 1 },
          { value: "papel", label: "En papel o no la tenemos", maturity: 0 },
        ],
      },
      {
        id: "c3_deforestacion",
        label: "¿Verifica que las parcelas no tengan deforestación posterior a 2020?",
        type: "single",
        options: [
          { value: "sistematico", label: "Sí, de forma sistemática", maturity: 2 },
          { value: "ocasional", label: "Ocasionalmente o solo en algunas", maturity: 1 },
          { value: "no", label: "No", maturity: 0 },
        ],
      },
    ],
  },
  {
    id: "D",
    title: "Evidencia y EUDR",
    intro: "Qué tan expuesta está su operación y qué evidencia tiene lista.",
    maturityLabel: "Evidencia y preparación",
    questions: [
      {
        id: "d1_ue",
        label: "¿Qué parte de su cacao va a la Unión Europea?",
        type: "single",
        options: [
          { value: "gt50", label: "Más de la mitad", score: { exposure: 15, fit: 8 } },
          { value: "10_50", label: "Entre 10 % y 50 %", score: { exposure: 10, fit: 6 } },
          { value: "lt10", label: "Menos del 10 %", score: { exposure: 4, fit: 2 } },
          { value: "0", label: "Nada por ahora" },
        ],
      },
      {
        id: "d2_compradores",
        label: "¿Sus compradores ya le piden información para el EUDR?",
        type: "single",
        options: [
          { value: "si_plazo", label: "Sí, con formato y fechas", score: { exposure: 10, commercial: 6 } },
          { value: "mencion", label: "Lo han mencionado", score: { exposure: 5, commercial: 3 } },
          { value: "no", label: "No" },
        ],
      },
      {
        id: "d3_documentos",
        label: "¿Tiene los documentos de respaldo (tenencia, recepción, verificaciones) vinculados a cada lote?",
        type: "single",
        options: [
          { value: "si", label: "Sí", maturity: 2 },
          { value: "parcial", label: "Parcialmente", maturity: 1 },
          { value: "no", label: "No", maturity: 0 },
        ],
      },
      {
        id: "d4_riesgo",
        label: "¿Evalúa y documenta el riesgo de sus proveedores y parcelas?",
        type: "single",
        options: [
          { value: "si", label: "Sí, con criterios escritos", maturity: 2 },
          { value: "informal", label: "De manera informal", maturity: 1 },
          { value: "no", label: "No", maturity: 0 },
        ],
      },
    ],
  },
  {
    id: "E",
    title: "Tecnología",
    intro: "Con qué herramientas trabaja hoy.",
    maturityLabel: "Herramientas y datos",
    questions: [
      {
        id: "e1_herramienta",
        label: "¿Con qué registra hoy la trazabilidad?",
        type: "single",
        options: [
          { value: "papel", label: "Papel o cuadernos", maturity: 0 },
          { value: "excel", label: "Hojas de cálculo", maturity: 1 },
          { value: "erp", label: "Un ERP o sistema contable, sin módulo de trazabilidad", maturity: 1 },
          { value: "plataforma", label: "Una plataforma de trazabilidad", maturity: 2 },
        ],
      },
      {
        id: "e2_integracion",
        label: "¿Necesitaría conectar la trazabilidad con otros sistemas (ERP, compras, BI)?",
        type: "single",
        options: [
          { value: "si", label: "Sí", score: { strategic: 8 } },
          { value: "quiza", label: "Quizá más adelante", score: { strategic: 3 } },
          { value: "no", label: "No" },
        ],
      },
      {
        id: "e3_evaluando",
        label: "¿Está evaluando herramientas de trazabilidad?",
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
    title: "Su necesidad",
    intro: "Para proponerle el siguiente paso adecuado.",
    questions: [
      {
        id: "f1_problema",
        label: "¿Cuál es su problema principal hoy?",
        type: "single",
        options: [
          { value: "compradores", label: "Responder lo que piden los compradores" },
          { value: "geolocalizacion", label: "Geolocalizar parcelas" },
          { value: "lotes", label: "No perder el origen en lotes y procesamiento" },
          { value: "evidencia", label: "Ordenar la evidencia y los documentos" },
          { value: "riesgo", label: "Evaluar el riesgo de proveedores" },
          { value: "integracion", label: "Integrar datos con otros sistemas" },
        ],
      },
      {
        id: "f2_plazo",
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
        id: "f3_siguiente",
        label: "¿Qué le gustaría hacer después de este diagnóstico?",
        type: "single",
        options: [
          { value: "piloto", label: "Hablar de un piloto con mi operación", score: { commercial: 10 }, flags: ["critical_intent", "pilot"] },
          { value: "demo", label: "Ver una demostración", score: { commercial: 8 }, flags: ["critical_intent", "demo"] },
          { value: "conversacion", label: "Conversar con un especialista", score: { commercial: 5 }, flags: ["conversation"] },
          { value: "info", label: "Solo recibir información por ahora" },
        ],
      },
    ],
  },
];

export const ALL_QUESTIONS = BLOCKS.flatMap((block) => block.questions.map((question) => ({ ...question, blockId: block.id })));

export type Answers = Record<string, string | string[]>;
