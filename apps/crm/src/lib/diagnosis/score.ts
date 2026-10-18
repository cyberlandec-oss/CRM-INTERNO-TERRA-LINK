// COPIA SINCRONIZADA de apps/marketing/src/lib/diagnosis — no editar aquí; el test diagnosis.sync.test.ts verifica que sean idénticas.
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
const ICP_RELEVANCE: Record<string, number> = { exportador: 5, procesador: 5, importador: 5, fabricante: 4, acopiador: 3, cooperativa: 3, productor: 1, otro: 0 };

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
  const commercialIntent = critical || flags.includes("conversation") || answers.e3_evaluando === "activo" || (answers.f2_plazo === "lt3" && commercial >= 8);

  // Oportunidad = Gap + Fit + Intención (nunca solo gap).
  const opportunity = gaps >= 3 && fit >= 8 && commercialIntent;

  // Jerarquía MKT-00 §7: intención crítica → WF-04; cuenta estratégica → WF-05; si no, re-scoring en el CRM.
  const routing: DiagnosisResult["routing"] = critical ? "WF-04" : accountTotal >= 80 ? "WF-05" : "RESCORE";

  const crmEvents = ["DIAGNOSIS_COMPLETED"];
  if (commercialIntent) crmEvents.push("COMMERCIAL_INTENT_DETECTED");
  if (flags.includes("demo") || flags.includes("pilot")) crmEvents.push("DEMO_REQUESTED");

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

/** Recomendaciones para el prospecto según sus bloques más débiles. Sin lenguaje de certificación. */
export const RECOMMENDATIONS: Record<string, { title: string; text: string; href: string; linkLabel: string }> = {
  B: {
    title: "Vincule lotes con entregas y parcelas",
    text: "Registre de qué entregas se forma cada lote y las pérdidas por etapa. Es la base para reconstruir un embarque hasta su origen.",
    href: "/recursos/guia-trazabilidad",
    linkLabel: "Leer la guía práctica de trazabilidad",
  },
  C: {
    title: "Complete la geolocalización de sus parcelas",
    text: "Levante puntos y polígonos en campo con un formato estándar y guárdelos en un solo lugar, vinculados a cada productor.",
    href: "/recursos/guia-trazabilidad",
    linkLabel: "Ver buenas prácticas de geolocalización",
  },
  D: {
    title: "Ordene la evidencia y el riesgo",
    text: "Vincule cada documento a la entrega, parcela o lote que respalda, y escriba los criterios con los que evalúa a sus proveedores.",
    href: "/recursos/checklist-eudr",
    linkLabel: "Revisar el checklist de preparación EUDR",
  },
  E: {
    title: "Saque la trazabilidad de las hojas sueltas",
    text: "Cuando la información depende de archivos dispersos o de una persona, cada solicitud de un comprador se vuelve un proyecto.",
    href: "/soluciones",
    linkLabel: "Ver cómo se aplica Terra Link a su operación",
  },
};

export const LEVEL_LABEL: Record<MaturityLevel, string> = { inicial: "Inicial", en_desarrollo: "En desarrollo", avanzado: "Avanzado" };
