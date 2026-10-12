import type { Answers } from "./questions";
import { recommendPlan, type PlanRecommendation } from "./plan";
import { computeDiagnosis, RECOMMENDATIONS, type BlockMaturity } from "./score";

/** Lo que ve el prospecto: madurez, recomendaciones, próximo paso y plan. Nunca los puntajes internos. */
export type PublicResult = {
  maturity: BlockMaturity[];
  recommendations: { blockId: string; title: string; text: string; href: string; linkLabel: string }[];
  nextStep: "project" | "contact" | "conversation" | "info";
  plan: PlanRecommendation;
};

export function publicResult(answers: Answers, companyType?: string): PublicResult {
  const result = computeDiagnosis(answers, companyType);
  const weakest = [...result.maturity].filter((b) => b.level !== "avanzado").sort((a, b) => a.ratio - b.ratio).slice(0, 2);
  const flags = result.intent.flags;
  return {
    maturity: result.maturity,
    recommendations: weakest.map((b) => ({ blockId: b.blockId, ...RECOMMENDATIONS[b.blockId] })),
    nextStep: flags.includes("project") ? "project" : flags.includes("contact") ? "contact" : flags.includes("conversation") ? "conversation" : "info",
    plan: recommendPlan(answers, companyType),
  };
}
