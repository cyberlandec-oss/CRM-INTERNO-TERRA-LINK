/**
 * Regla de otorgamiento de la demo de autoservicio (MKT-16 §3 y §4). Función PURA: recibe los datos ya leídos y
 * devuelve la decisión con sus motivos, para que se pueda probar y auditar sin base de datos.
 *
 *  A   · automática 5 días  — ICP válido · (Lead Score ≥ MQL **o** f3 demo/piloto con Fit ≥ 20) · perfil definido
 *  B   · automática 3 días  — ICP válido · Lead Score 40–69 · f3 demo/piloto · perfil definido
 *  ABM · un clic del responsable ABM, 5 días — Account Score ≥ umbral ABM o cuenta Tier 1
 *  C   · revisión comercial — cualquier bloqueo, Lead Score < 40, tipo «otro», productor o perfil sin definir
 *
 * Los bloqueos nunca rechazan: mandan a revisión comercial (C). «Gap ≠ oportunidad»: las brechas del diagnóstico solo
 * eligen los bloques de enfoque del recorrido guiado, no suben de categoría.
 */
export type TrialProfile = "EXPORTER" | "COOP" | "BUYER";
export type TrialDecision = "A" | "B" | "ABM" | "C";

export type TrialRules = {
  mqlScore: number; // 70
  minAutoScore: number; // 40
  minFitForIntent: number; // 20
  abmScore: number; // 80
  cooldownDays: number; // 90
  dailyQuota: number; // 20
  competitorDomains: string[];
  autoEnabled: boolean; // interruptor general: sin él, todo va a revisión
};

export const DEFAULT_TRIAL_RULES: TrialRules = {
  mqlScore: 70,
  minAutoScore: 40,
  minFitForIntent: 20,
  abmScore: 80,
  cooldownDays: 90,
  dailyQuota: 20,
  competitorDomains: [],
  autoEnabled: true,
};

export type TrialInput = {
  email: string;
  emailVerified: boolean;
  freeEmail: boolean;
  companyType: string | null;
  icpValid: boolean;
  leadScore: number;
  scoreFit: number;
  /** Respuestas del diagnóstico (null = sin diagnóstico: la demo espera al diagnóstico). */
  answers: Record<string, string | string[]> | null;
  maturity: { blockId: string; ratio: number }[];
  accountScore: number | null;
  accountTier: string | null; // TIER_1 | TIER_2 | ... | NONE
  /** Demos del mismo dominio o cuenta, vivas o vencidas dentro de la ventana de enfriamiento. */
  recentTrialsSameDomainOrAccount: number;
  trialsLast24h: number;
  /** Aceptó las condiciones de la demo en el sitio (false = no las aceptó; undefined = no aplica). */
  demoTermsAccepted?: boolean;
};

export type TrialEvaluation = {
  decision: TrialDecision;
  durationDays: number | null;
  profile: TrialProfile | null;
  focusBlocks: string[];
  reasons: string[];
  /** true = se provisiona sola (A, B); false = espera una decisión humana (ABM, C). */
  automatic: boolean;
};

/** Perfil de la demo: el tipo de empresa del formulario, confirmado o corregido por b1 (gana b1; MKT-16 §3). */
export function profileOf(companyType: string | null, answers: Record<string, string | string[]> | null): { profile: TrialProfile | null; note: string | null } {
  const b1 = answers?.b1_etapas;
  const etapas = Array.isArray(b1) ? b1 : typeof b1 === "string" ? [b1] : [];
  const fromForm: TrialProfile | null =
    companyType === "exportador" || companyType === "procesador" ? "EXPORTER"
      : companyType === "acopiador" || companyType === "cooperativa" ? "COOP"
        : companyType === "importador" || companyType === "fabricante" ? "BUYER"
          : null;
  let fromB1: TrialProfile | null = null;
  if (etapas.includes("importacion")) fromB1 = "BUYER";
  else if (etapas.includes("exportacion") || etapas.includes("industria")) fromB1 = "EXPORTER";
  else if (etapas.includes("acopio") || etapas.includes("beneficio")) fromB1 = "COOP";
  if (companyType === "productor" || companyType === "otro" || !companyType) {
    return { profile: null, note: companyType === "productor" ? "productor: demo guiada" : "tipo de empresa sin perfil de demo" };
  }
  if (fromB1 && fromForm && fromB1 !== fromForm) return { profile: fromB1, note: `el diagnóstico (b1) corrige el perfil del formulario: ${fromForm} → ${fromB1}` };
  return { profile: fromB1 ?? fromForm, note: null };
}

/** Los 1–2 bloques más débiles entre B y E (MKT-05 §6): orientan las primeras tareas del recorrido guiado. */
export function focusBlocksOf(maturity: { blockId: string; ratio: number }[]): string[] {
  return [...maturity].filter((m) => ["B", "C", "D", "E"].includes(m.blockId)).sort((a, b) => a.ratio - b.ratio).slice(0, 2).map((m) => m.blockId);
}

export function evaluateTrial(input: TrialInput, rules: TrialRules = DEFAULT_TRIAL_RULES): TrialEvaluation {
  const { profile, note } = profileOf(input.companyType, input.answers);
  const focusBlocks = focusBlocksOf(input.maturity);
  const reasons: string[] = [];
  if (note) reasons.push(note);

  // Bloqueos: siempre primero; mandan a revisión, nunca rechazan.
  const domain = input.email.split("@")[1]?.toLowerCase() ?? "";
  const blocks: string[] = [];
  if (!input.answers) blocks.push("sin diagnóstico completado");
  if (!input.emailVerified) blocks.push("correo no confirmado");
  if (input.freeEmail) blocks.push("correo gratuito");
  if (input.demoTermsAccepted === false) blocks.push("sin aceptar las condiciones de la demo (confirmarlas por teléfono o correo antes de aprobar)");
  if (domain && rules.competitorDomains.map((d) => d.toLowerCase().trim()).filter(Boolean).some((d) => domain === d || domain.endsWith(`.${d}`))) blocks.push("dominio de competidor");
  if (input.recentTrialsSameDomainOrAccount > 0) blocks.push(`demo del mismo dominio o cuenta en los últimos ${rules.cooldownDays} días`);
  if (input.trialsLast24h >= rules.dailyQuota) blocks.push("cupo diario de demos alcanzado");
  if (!rules.autoEnabled) blocks.push("otorgamiento automático desactivado en Configuración");

  const review = (extra: string[]): TrialEvaluation => ({ decision: "C", durationDays: null, profile, focusBlocks, reasons: [...reasons, ...extra], automatic: false });

  if (blocks.length) return review(blocks.map((b) => `bloqueo: ${b}`));
  if (!profile) return review(["perfil sin demo de autoservicio"]);

  const abm = (input.accountScore ?? 0) >= rules.abmScore || input.accountTier === "TIER_1";
  if (abm) {
    return { decision: "ABM", durationDays: 5, profile, focusBlocks, reasons: [...reasons, input.accountTier === "TIER_1" ? "cuenta Tier 1" : `Account Score ${input.accountScore} ≥ ${rules.abmScore}`], automatic: false };
  }
  if (!input.icpValid) return review(["ICP no válido"]);

  const f3 = input.answers?.f3_siguiente;
  const wantsDemo = f3 === "demo" || f3 === "piloto";
  if (input.leadScore >= rules.mqlScore) {
    return { decision: "A", durationDays: 5, profile, focusBlocks, reasons: [...reasons, `Lead Score ${input.leadScore} ≥ ${rules.mqlScore} (MQL)`], automatic: true };
  }
  if (wantsDemo && input.scoreFit >= rules.minFitForIntent) {
    return { decision: "A", durationDays: 5, profile, focusBlocks, reasons: [...reasons, `pidió ${f3} en el diagnóstico con Fit ${input.scoreFit} ≥ ${rules.minFitForIntent}`], automatic: true };
  }
  if (wantsDemo && input.leadScore >= rules.minAutoScore) {
    return { decision: "B", durationDays: 3, profile, focusBlocks, reasons: [...reasons, `Lead Score ${input.leadScore} entre ${rules.minAutoScore} y ${rules.mqlScore - 1} y pidió ${f3}`], automatic: true };
  }
  return review([input.leadScore < rules.minAutoScore ? `Lead Score ${input.leadScore} < ${rules.minAutoScore}` : "no pidió demo ni piloto en el diagnóstico"]);
}
