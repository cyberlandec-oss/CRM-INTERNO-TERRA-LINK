// COPIA SINCRONIZADA de apps/marketing/src/lib/diagnosis — no editar aquí; el test diagnosis.sync.test.ts verifica que sean idénticas.
/**
 * WF-03 — Camino y plan recomendados a partir del diagnóstico (MKT-05 §8 + MKT-13 precios).
 * Funciones puras: las usa el sitio (pantalla de resultados) y el CRM (correo de bienvenida con resultados).
 * Reglas de redacción: solo capacidades disponibles hoy (L02); nada de «garantiza» o «certifica» cumplimiento EUDR.
 * Precios: deben coincidir con src/content/marketing/pricing.ts (lo verifica tests/plan.test.ts del CRM).
 */
import type { Answers } from "./questions";
import { computeMaturity } from "./score";

export type PlanId = "starter" | "professional" | "business" | "enterprise";

export const PLAN_SUMMARY: Record<PlanId, { name: string; price: string; priceNote: string; capacity: string; implementation: string }> = {
  starter: { name: "Starter", price: "$299", priceNote: "USD / mes", capacity: "hasta 100 productores, 250 parcelas y 5 usuarios", implementation: "$1.500" },
  professional: { name: "Professional", price: "$699", priceNote: "USD / mes", capacity: "hasta 1.000 productores, 2.500 parcelas y 15 usuarios", implementation: "$3.500" },
  business: { name: "Business", price: "$1.499", priceNote: "USD / mes", capacity: "hasta 5.000 productores, 10.000 parcelas y usuarios ilimitados", implementation: "$7.500" },
  enterprise: { name: "Enterprise", price: "$30.000", priceNote: "USD / año, desde", capacity: "productores, parcelas e integraciones a medida", implementation: "desde $15.000" },
};

export const PILOT_SUMMARY = { name: "Piloto EUDR", price: "desde $2.500", detail: "3 a 6 meses, hasta 500 productores y 1.000 parcelas, con criterios de éxito acordados por escrito" };

export type PlanRecommendation = {
  planId: PlanId;
  planName: string;
  price: string;
  priceNote: string;
  reason: string;
  note?: string;
  pilot: boolean;
  path: string[];
  benefits: string[];
  demoHref: string;
};

const PRODUCERS_LABEL: Record<string, string> = { lt50: "menos de 50 productores o proveedores", "50_500": "entre 50 y 500 productores o proveedores", "500_2000": "entre 500 y 2.000 productores o proveedores", gt2000: "más de 2.000 productores o proveedores" };

/** Primer frente de trabajo según el bloque más débil. */
const FOCUS: Record<string, string> = {
  B: "vincular cada lote con sus entregas y parcelas",
  C: "completar la geolocalización de sus parcelas",
  D: "ordenar la evidencia y la evaluación de riesgo por lote",
  E: "pasar la trazabilidad de hojas sueltas a un solo sistema",
};

/** Beneficios por brecha. Solo capacidades disponibles hoy en Terra Link. */
const BENEFIT: Record<string, string> = {
  B: "Reconstruir un embarque hasta las parcelas de origen, y desde un productor saber en qué lotes terminó su cacao, con las pérdidas de cada etapa registradas.",
  C: "Productores y parcelas con punto o polígono validado, en un solo lugar y vinculados a cada entrega.",
  D: "Evaluación de riesgo con mitigación y verificación, y un expediente por lote en PDF, JSON y GeoJSON para responder a sus compradores.",
  E: "Información que ya no depende de archivos sueltos ni de una persona, con un registro de auditoría donde nada se borra ni se reescribe.",
};

function choosePlan(a: Answers, companyType?: string): { id: PlanId; note?: string } {
  const producers = String(a.a2_proveedores ?? "");
  const volume = String(a.a1_volumen ?? "");
  const integration = a.e2_integracion === "si";
  const buyer = companyType === "importador" || companyType === "fabricante" || companyType === "enterprise";

  if (buyer && (volume === "gt2000" || producers === "gt2000")) return { id: "enterprise" };
  let id: PlanId;
  let note: string | undefined;
  if (producers === "gt2000") {
    id = a.a3_instalaciones === "gt5" && integration ? "enterprise" : "business";
  } else if (producers === "500_2000") {
    id = "business";
    note = "Si trabaja con hasta 1.000 productores, Professional también cubre su operación.";
  } else if (producers === "50_500") {
    id = "professional";
    note = "Si trabaja con hasta 100 productores, Starter es suficiente para empezar.";
  } else {
    id = volume === "500_2000" || volume === "gt2000" ? "professional" : "starter";
  }
  if (integration && id === "starter") id = "professional"; // la API REST viene desde Professional
  if (integration && id === "professional") note = "La integración con su ERP se diseña por proyecto en el plan Business; Professional incluye la API REST básica.";
  return { id, note };
}

export function recommendPlan(answers: Answers, companyType?: string): PlanRecommendation {
  const maturity = computeMaturity(answers);
  const avg = maturity.length ? maturity.reduce((s, m) => s + m.ratio, 0) / maturity.length : 0;
  const weakest = [...maturity].sort((x, y) => x.ratio - y.ratio).filter((m) => m.level !== "avanzado");
  const { id, note } = choosePlan(answers, companyType);
  const plan = PLAN_SUMMARY[id];
  const pilot = id !== "enterprise" && (answers.f3_siguiente === "piloto" || (avg < 0.5 && id !== "starter"));

  const producers = PRODUCERS_LABEL[String(answers.a2_proveedores)] ?? "su volumen actual";
  const reason = id === "enterprise"
    ? `Por su escala y su papel en la cadena, conviene un acuerdo a medida: ${plan.capacity}, con SLA.`
    : `Trabaja con ${producers}. ${plan.name} incluye ${plan.capacity}.`;

  const wantsDemo = answers.f3_siguiente === "demo" || answers.f3_siguiente === "piloto";
  const path: string[] = [
    wantsDemo
      ? "Demostración de 30 minutos con un lote real de su operación (ya registramos su solicitud; le contactaremos para coordinarla)."
      : "Demostración de 30 minutos con un lote real de su operación, para ver cómo se resuelven sus brechas.",
  ];
  if (pilot) path.push(`${PILOT_SUMMARY.name} (${PILOT_SUMMARY.price}): ${PILOT_SUMMARY.detail}.`);
  else path.push(`Implementación del plan ${plan.name} (${plan.implementation}): configuración, carga de datos, usuarios y capacitación de su equipo.`);
  if (weakest[0]) path.push(`Primer frente de trabajo: ${FOCUS[weakest[0].blockId] ?? "ordenar la información de origen"}.`);
  path.push(pilot ? `Al terminar el piloto, continuar en el plan ${plan.name} según su volumen.` : `Operar en ${plan.name} y ampliar a más productores, centros o integraciones cuando lo necesite.`);

  const benefits = weakest.slice(0, 2).map((m) => BENEFIT[m.blockId]).filter(Boolean);
  if (benefits.length < 2) benefits.push(BENEFIT.D);
  if (answers.e2_integracion === "si" && id !== "starter") benefits.push("API REST documentada (OpenAPI) para conectar la trazabilidad con sus otros sistemas.");
  benefits.push("Precios publicados según productores, parcelas y usuarios: sabe desde el inicio cuánto invierte.");
  benefits.push("Equipo en Quito: implementación, capacitación y soporte en español.");

  return { planId: id, planName: plan.name, price: plan.price, priceNote: plan.priceNote, reason, note, pilot, path, benefits: Array.from(new Set(benefits)), demoHref: `/demo?plan=${id}` };
}
