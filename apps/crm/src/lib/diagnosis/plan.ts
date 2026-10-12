/** Recomendación neutral de siguiente paso, compartida por el sitio y el CRM. */
import type { Answers } from "./questions";
import { computeMaturity } from "./score";

export type PlanId = "consultation";

export const PLAN_SUMMARY: Record<PlanId, { name: string; price: string; priceNote: string; capacity: string; implementation: string }> = {
  consultation: { name: "Revisión comercial", price: "A convenir", priceNote: "Según el alcance", capacity: "Por definir con el equipo", implementation: "Por acordar" },
};

export type PlanRecommendation = {
  planId: PlanId;
  planName: string;
  price: string;
  priceNote: string;
  reason: string;
  note?: string;
  path: string[];
  benefits: string[];
  demoHref: string;
};

export function recommendPlan(answers: Answers, _companyType?: string): PlanRecommendation {
  const maturity = computeMaturity(answers);
  const weakest = [...maturity].sort((a, b) => a.ratio - b.ratio).filter((item) => item.level !== "avanzado").slice(0, 2);
  const plan = PLAN_SUMMARY.consultation;
  const wantsConversation = answers.f3_next_step === "proyecto" || answers.f3_next_step === "contacto" || answers.f3_next_step === "conversacion";
  const path = [
    wantsConversation ? "El equipo revisará sus respuestas antes de contactarle." : "Coordine una conversación inicial con el equipo.",
    "Aclare sus objetivos, prioridades y público principal.",
    "Revise opciones y acuerde alcance, responsables y próximos pasos.",
  ];
  if (weakest[0]) path.splice(1, 0, `Primer tema para conversar: ${weakest[0].label.toLowerCase()}.`);
  const benefits = [
    "Un resumen de sus prioridades comerciales.",
    "Preguntas concretas para orientar la conversación inicial.",
    "Alcance y siguientes pasos acordados directamente con el equipo.",
  ];
  return {
    planId: "consultation", planName: plan.name, price: plan.price, priceNote: plan.priceNote,
    reason: "La recomendación es conversar con el equipo antes de definir servicios, alcance o tarifas.",
    path, benefits, demoHref: "/contacto",
  };
}
