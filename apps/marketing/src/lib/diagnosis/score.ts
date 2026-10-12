/**
 * WF-03 — Cálculo del diagnóstico (MKT-05). Funciones puras: se ejecutan en el servidor
 * (autoridad) y, solo para la madurez, en el cliente.
 * Regla: el diagnóstico mide la situación; el scoring decide la prioridad. Gap ≠ oportunidad.
 */
import { ALL_QUESTIONS, BLOCKS, type Answers, type Block, type ScoreDelta } from "./questions";

export type MaturityLevel = "inicial" | "en_desarrollo" | "avanzado";

export type BlockMaturity = { blockId: Block["id"]; label: string; ratio: number; level: MaturityLevel };

export type DiagnosisResult = {
  maturity: BlockMaturity[];
  gaps: number;
  leadScoreDelta: { fit: number; engagement: number; commercial: number; total: number };
  accountScore: { relevance: number; scale: number; exposure: number; strategic: number; total: number };
  intent: { critical: boolean; commercial: boolean; flags: string[] };
  opportunity: boolean;
  routing: "WF-04" | "WF-05" | "RESCORE";
  crmEvents: string[];
};

const cap = (value: number, max: number) => Math.max(0, Math.min(value, max));

/** Validación estricta: toda pregunta respondida con valores existentes. */
export function validateAnswers(answers: unknown): { ok: true; answers: Answers } | { ok: false; missing: string[] } {
  if (!answers || typeof answers !== "object") return { ok: false, missing: ALL_QUESTIONS.map((q) => q.id) };
  const input = answers as Record<string, unknown>;
  const clean: Answers = {};
  const missing: string[] = [];
  for (const question of ALL_QUESTIONS) {
    const raw = input[question.id];
    const allowed = new Set(question.options.map((o) => o.value));
    if (question.type === "multi") {
      const values = Array.isArray(raw) ? raw.filter((v): v is string => typeof v === "string" && allowed.has(v)) : [];
      if (values.length === 0) missing.push(question.id);
      else clean[question.id] = Array.from(new Set(values));
    } else if (typeof raw === "string" && allowed.has(raw)) {
      clean[question.id] = raw;
    } else {
      missing.push(question.id);
    }
  }
  return missing.length ? { ok: false, missing } : { ok: true, answers: clean };
}

function selectedOptions(answers: Answers) {
  return ALL_QUESTIONS.flatMap((question) => {
    const value = answers[question.id];
    const values = Array.isArray(value) ? value : value ? [value] : [];
    return question.options.filter((o) => values.includes(o.value)).map((option) => ({ question, option }));
  });
}

export function levelOf(ratio: number): MaturityLevel {
  if (ratio < 0.34) return "inicial";
  if (ratio < 0.67) return "en_desarrollo";
  return "avanzado";
}

/** Madurez por bloque (lo único que ve el prospecto). */
export function computeMaturity(answers: Answers): BlockMaturity[] {
  return BLOCKS.filter((block) => block.maturityLabel).map((block) => {
    const scored = block.questions.flatMap((question) => {
      const option = question.options.find((o) => o.value === answers[question.id]);
      return option?.maturity !== undefined ? [option.maturity as number] : [];
    });
    const ratio = scored.length ? scored.reduce((a: number, b: number) => a + b, 0) / (scored.length * 2) : 0;
    return { blockId: block.id, label: block.maturityLabel!, ratio, level: levelOf(ratio) };
  });
}

/** Tipos de empresa con mayor relevancia comercial para el ICP (MKT-00 §3). */
const ICP_RELEVANCE: Record<string, number> = { servicios: 5, tecnologia: 5, manufactura: 5, comercio: 4, profesional: 4, otro: 0 };

export function computeDiagnosis(answers: Answers, companyType?: string): DiagnosisResult {
  const picks = selectedOptions(answers);
  const sum = (key: keyof ScoreDelta) => picks.reduce((total, { option }) => total + (option.score?.[key] ?? 0), 0);
  const flags = Array.from(new Set(picks.flatMap(({ option }) => option.flags ?? [])));

  const maturity = computeMaturity(answers);
  const gaps = picks.filter(({ option }) => option.maturity === 0).length;

  // Lead Score: el diagnóstico aporta un delta; el CRM lo suma al Fit del formulario respetando los topes (40/40/20).
  const fit = cap(sum("fit"), 25);
  const engagement = 15; // DIAGNOSIS_COMPLETED
  const commercial = cap(sum("commercial"), 20);

  const relevance = cap(sum("relevance") + (companyType ? ICP_RELEVANCE[companyType] ?? 0 : 0), 25);
  const scale = cap(sum("scale"), 25);
  const exposure = cap(sum("exposure"), 25);
  const strategic = cap(sum("strategic"), 25);
  const accountTotal = cap(relevance + scale + exposure + strategic, 100);

  const critical = flags.includes("critical_intent");
  const commercialIntent = critical || flags.includes("conversation") || answers.e3_evaluation === "activo" || (answers.f2_timeline === "lt3" && commercial >= 8);

  // Oportunidad = Gap + Fit + Intención (nunca solo gap).
  const opportunity = gaps >= 3 && fit >= 8 && commercialIntent;

  // Jerarquía MKT-00 §7: intención crítica → WF-04; cuenta estratégica → WF-05; si no, re-scoring en el CRM.
  const routing: DiagnosisResult["routing"] = critical ? "WF-04" : accountTotal >= 80 ? "WF-05" : "RESCORE";

  const crmEvents = ["DIAGNOSIS_COMPLETED"];
  if (commercialIntent) crmEvents.push("COMMERCIAL_INTENT_DETECTED");
  if (flags.includes("contact")) crmEvents.push("DEMO_REQUESTED");

  return {
    maturity,
    gaps,
    leadScoreDelta: { fit, engagement, commercial, total: cap(fit + engagement + commercial, 100) },
    accountScore: { relevance, scale, exposure, strategic, total: accountTotal },
    intent: { critical, commercial: commercialIntent, flags },
    opportunity,
    routing,
    crmEvents,
  };
}

/** Temas para conversar según las respuestas del prospecto. */
export const RECOMMENDATIONS: Record<string, { title: string; text: string; href: string; linkLabel: string }> = {
  B: {
    title: "Organice el seguimiento comercial",
    text: "Centralice el historial, los responsables y los siguientes pasos de cada oportunidad.",
    href: "/servicios",
    linkLabel: "Conocer el enfoque",
  },
  C: {
    title: "Defina públicos y mensajes prioritarios",
    text: "Documente a quién quiere llegar y adapte la comunicación a cada audiencia.",
    href: "/servicios",
    linkLabel: "Revisar áreas de trabajo",
  },
  D: {
    title: "Mida resultados con regularidad",
    text: "Elija indicadores útiles y comparta los aprendizajes con las personas responsables de decidir.",
    href: "/servicios",
    linkLabel: "Conversar sobre objetivos",
  },
  E: {
    title: "Revise sus herramientas actuales",
    text: "Identifique dónde se repiten tareas y qué información necesita compartir el equipo.",
    href: "/soluciones",
    linkLabel: "Ver enfoques por equipo",
  },
};

export const LEVEL_LABEL: Record<MaturityLevel, string> = { inicial: "Inicial", en_desarrollo: "En desarrollo", avanzado: "Avanzado" };
