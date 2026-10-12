/**
 * Reglas de puntuación. Fuente: MKT-00 §6 (topes y umbrales), MKT-04 §1 (comportamiento con topes anti-inflado),
 * MKT-05 §4 (deltas del diagnóstico). Los puntos del formulario (Fit inicial) y de las señales de conversión no estaban
 * cuantificados en el plan: son una PROPUESTA INICIAL editable por el superusuario en Configuración → Puntuación,
 * a calibrar con los primeros 30 leads reales. Principio: ningún punto sin una decisión que lo justifique.
 */
export type EventRule = {
  engagement?: number;
  commercial?: number;
  /** once = una vez por contacto · per_key = una vez por clave (recurso, correo) · cooldown = una vez cada N días */
  limit?: "once" | "per_key" | "cooldown" | "none";
  cooldownDays?: number;
  weeklyMax?: number;
  meaningful?: boolean; // cuenta como engagement significativo (WF-06)
  intent?: boolean; // marca intención comercial
  label: string;
  decision: string; // qué decisión habilita
};

export type ScoringConfig = {
  caps: { fit: number; engagement: number; commercial: number };
  thresholds: { mql: number; sqlMinScore: number; abmEligible: number; abmLight: number };
  icpCompanyTypes: string[];
  fitForm: {
    companyType: Record<string, number>;
    market: Record<string, number>;
    seniority: { senior: number; mid: number; other: number };
    corporateEmail: number;
    businessNeed: Record<string, number>;
  };
  diagnosisFitCap: number;
  events: Record<string, EventRule>;
};

export const DEFAULT_SCORING: ScoringConfig = {
  caps: { fit: 40, engagement: 40, commercial: 20 },
  thresholds: { mql: 70, sqlMinScore: 50, abmEligible: 80, abmLight: 60 },
  icpCompanyTypes: ["servicios", "tecnologia", "manufactura", "comercio", "profesional"],
  fitForm: {
    // máx. 16 · encaje con el perfil comercial
    companyType: { servicios: 16, tecnologia: 14, manufactura: 14, comercio: 12, profesional: 12, otro: 0 },
    // máx. 10 · alcance comercial
    market: { global: 10, norteamerica: 7, europa: 6, latam: 4, ecuador: 2, otro: 3 },
    // máx. 6 · capacidad de decisión del cargo
    seniority: { senior: 6, mid: 3, other: 1 },
    // máx. 4 · correo corporativo (no gratuito)
    corporateEmail: 4,
    // máx. 4 · necesidad declarada
    businessNeed: { generar_contactos: 4, organizar_campanas: 3, mejorar_seguimiento: 4, medir_resultados: 2 },
  },
  diagnosisFitCap: 25,
  events: {
    FORM_SUBMITTED: { meaningful: true, label: "Formulario enviado", decision: "Registra la conversión; los puntos van en el evento específico" },
    CONTENT_DOWNLOADED: { engagement: 5, limit: "per_key", meaningful: true, label: "Descarga de un recurso nuevo", decision: "Interés educativo (TOFU→MOFU), 1 vez por recurso (MKT-04)" },
    EMAIL_CLICKED: { engagement: 2, limit: "per_key", weeklyMax: 8, meaningful: true, label: "Clic en un correo", decision: "Interés en el tema del correo, 1 vez por correo y máx. +8 por semana (MKT-04)" },
    PRODUCT_VIEWED: { engagement: 3, limit: "cooldown", cooldownDays: 7, meaningful: true, label: "Visita a solución, plataforma o precios", decision: "Evalúa la solución, 1 vez cada 7 días (MKT-04)" },
    DIAGNOSIS_STARTED: { engagement: 5, limit: "once", meaningful: true, label: "Diagnóstico iniciado", decision: "Paso a MOFU (MKT-04)" },
    DIAGNOSIS_COMPLETED: { engagement: 15, limit: "once", meaningful: true, label: "Diagnóstico completado", decision: "Señal fuerte de interés (MKT-05 §4)" },
    DEMO_REQUESTED: { commercial: 12, limit: "once", meaningful: true, intent: true, label: "Demo solicitada (formulario)", decision: "Intención crítica → WF-04 sin importar el score (MKT-00 §7)" },
    COMMERCIAL_INTENT_DETECTED: { commercial: 6, limit: "cooldown", cooldownDays: 30, meaningful: true, intent: true, label: "Intención comercial (contacto, conversación)", decision: "Distinguir SQL de MQL (MKT-00 §6)" },
    EMAIL_REPLIED: { engagement: 3, commercial: 0, limit: "cooldown", cooldownDays: 7, meaningful: true, label: "Respondió un correo", decision: "Revisión manual: si expresa intención se registra como intención comercial (MKT-04)" },
    WHATSAPP_CLICKED: { meaningful: true, label: "Continuó por WhatsApp", decision: "Atributo para el comercial; no puntúa" },
    WEBINAR_ATTENDED: { engagement: 8, limit: "per_key", meaningful: true, label: "Asistió a un webinar", decision: "Interés MOFU; registro manual" },
  },
};

const SENIOR = /\b(gerente|director|directora|ceo|cfo|coo|cto|presidente|presidenta|propietari[oa]|dueñ[oa]|fundador|fundadora|socio|socia|jefe|jefa|head|manager|vp|vicepresidente|owner|administrador general|representante legal)\b/i;
const MID = /\b(coordinador|coordinadora|supervisor|supervisora|responsable|encargad[oa]|l[ií]der|analista|t[eé]cnic[oa]|especialista|ingenier[oa]|asesor|asesora|oficial|auditor|auditora)\b/i;

export function seniorityOf(jobTitle: string | null | undefined): "senior" | "mid" | "other" {
  const t = (jobTitle ?? "").normalize("NFC");
  if (SENIOR.test(t)) return "senior";
  if (MID.test(t)) return "mid";
  return "other";
}

/** Fit inicial del formulario (≤ 40). Devuelve también el desglose para la ficha del contacto. */
export function formFit(
  c: { companyType?: string | null; market?: string | null; jobTitle?: string | null; freeEmail?: boolean; businessNeed?: string | null },
  cfg: ScoringConfig = DEFAULT_SCORING,
) {
  const f = cfg.fitForm;
  const parts = {
    companyType: f.companyType[c.companyType ?? ""] ?? 0,
    market: f.market[c.market ?? ""] ?? 0,
    seniority: f.seniority[seniorityOf(c.jobTitle)],
    corporateEmail: c.freeEmail ? 0 : f.corporateEmail,
    businessNeed: f.businessNeed[c.businessNeed ?? ""] ?? 0,
  };
  const total = Math.min(cfg.caps.fit, Object.values(parts).reduce((a, b) => a + b, 0));
  return { total, parts };
}

export function isIcp(companyType: string | null | undefined, isEnterpriseAccount: boolean, cfg: ScoringConfig = DEFAULT_SCORING) {
  return isEnterpriseAccount || cfg.icpCompanyTypes.includes(companyType ?? "");
}

export function scoreBand(score: number, cfg: ScoringConfig = DEFAULT_SCORING): { label: string; tone: "cold" | "nurture" | "mql" | "high" } {
  if (score >= 85) return { label: "Alta", tone: "high" };
  if (score >= cfg.thresholds.mql) return { label: "Potencial MQL", tone: "mql" };
  if (score >= 40) return { label: "Nurturing", tone: "nurture" };
  return { label: "Frío", tone: "cold" };
}

/** Combina los componentes respetando topes (MKT-00 §6: Fit ≤40 + Engagement ≤40 + Comercial ≤20). */
export function combineLeadScore(
  parts: { fitForm: number; fitDiag: number; engagement: number; commercialEvents: number; commercialDiag: number },
  cfg: ScoringConfig = DEFAULT_SCORING,
) {
  const fit = Math.min(cfg.caps.fit, parts.fitForm + Math.min(cfg.diagnosisFitCap, parts.fitDiag));
  const engagement = Math.min(cfg.caps.engagement, parts.engagement);
  const commercial = Math.min(cfg.caps.commercial, parts.commercialEvents + parts.commercialDiag);
  return { fit, engagement, commercial, total: Math.min(100, fit + engagement + commercial) };
}

/** Account Score (MKT-07): 12 criterios → 4 dimensiones de 25. */
export const ACCOUNT_CRITERIA: { dim: "D1" | "D2" | "D3" | "D4"; dimLabel: string; code: string; label: string; points: Record<string, number>; help: string }[] = [
  { dim: "D1", dimLabel: "Relevancia comercial", code: "D1.1", label: "Encaje con el perfil de cliente", points: { Alto: 10, Medio: 6, Bajo: 2 }, help: "Alto: sus objetivos y necesidades coinciden con las áreas de trabajo. Medio: coincidencia parcial. Bajo: relación indirecta." },
  { dim: "D1", dimLabel: "Relevancia comercial", code: "D1.2", label: "Necesidad comercial identificada", points: { Alto: 8, Medio: 5, Bajo: 1 }, help: "Alto: prioridad explícita. Medio: necesidad por confirmar. Bajo: sin necesidad identificada." },
  { dim: "D1", dimLabel: "Relevancia comercial", code: "D1.3", label: "Actividad comercial reciente", points: { Alto: 7, Medio: 4, Bajo: 1 }, help: "Alto: campañas o iniciativas activas. Medio: actividad ocasional. Bajo: sin señales recientes." },
  { dim: "D2", dimLabel: "Escala", code: "D2.1", label: "Tamaño de la organización", points: { Alto: 12, Medio: 7, Bajo: 2 }, help: "Valore el tamaño relativo de la organización y del alcance potencial del trabajo." },
  { dim: "D2", dimLabel: "Escala", code: "D2.2", label: "Tamaño del equipo involucrado", points: { Alto: 8, Medio: 5, Bajo: 1 }, help: "Considere cuántas personas participan en las decisiones y en la operación." },
  { dim: "D2", dimLabel: "Escala", code: "D2.3", label: "Alcance geográfico", points: { Alto: 5, Medio: 3, Bajo: 1 }, help: "Considere las regiones o mercados en los que trabaja la organización." },
  { dim: "D3", dimLabel: "Oportunidad y momento", code: "D3.1", label: "Objetivos definidos", points: { Alto: 12, Medio: 7, Bajo: 2 }, help: "Alto: objetivos y prioridades acordados. Medio: objetivos por validar. Bajo: sin objetivos definidos." },
  { dim: "D3", dimLabel: "Oportunidad y momento", code: "D3.2", label: "Plazo para actuar", points: { Alto: 8, Medio: 5, Bajo: 1 }, help: "Alto: prioridad inmediata. Medio: próximos meses. Bajo: sin plazo definido." },
  { dim: "D3", dimLabel: "Oportunidad y momento", code: "D3.3", label: "Acceso a quienes deciden", points: { Alto: 5, Medio: 3, Bajo: 1 }, help: "Alto: decisores identificados. Medio: contacto indirecto. Bajo: sin acceso conocido." },
  { dim: "D4", dimLabel: "Potencial estratégico", code: "D4.1", label: "Oportunidad de colaboración", points: { Alto: 10, Medio: 6, Bajo: 2 }, help: "Alto: varias áreas o equipos podrían participar. Medio: un área. Bajo: oportunidad aislada." },
  { dim: "D4", dimLabel: "Potencial estratégico", code: "D4.2", label: "Valor de referencia", points: { Alto: 8, Medio: 5, Bajo: 1 }, help: "Considere el valor de la organización como referencia comercial o de aprendizaje." },
  { dim: "D4", dimLabel: "Potencial estratégico", code: "D4.3", label: "Accesibilidad", points: { Alto: 7, Medio: 4, Bajo: 1 }, help: "Alto: relación o contacto existente. Medio: contacto indirecto. Bajo: sin vía de acceso." },
];
export const CRITERIA_LEVELS = ["Alto", "Medio", "Bajo", "Sin dato"] as const;

export function accountScoreFromCriteria(
  criteria: Record<string, string> | null | undefined,
  diag: { relevance: number; scale: number; exposure: number; strategic: number } = { relevance: 0, scale: 0, exposure: 0, strategic: 0 },
) {
  const dims = { D1: 0, D2: 0, D3: 0, D4: 0 };
  let missing = 0;
  for (const c of ACCOUNT_CRITERIA) {
    const level = criteria?.[c.code];
    if (!level || level === "Sin dato") missing += 1;
    dims[c.dim] += c.points[level ?? ""] ?? 0;
  }
  // Por dimensión se toma el mayor entre la investigación (criterios) y lo declarado en el diagnóstico (MKT-05 §4).
  const relevance = Math.min(25, Math.max(dims.D1, diag.relevance));
  const scale = Math.min(25, Math.max(dims.D2, diag.scale));
  const exposure = Math.min(25, Math.max(dims.D3, diag.exposure));
  const strategic = Math.min(25, Math.max(dims.D4, diag.strategic));
  return { relevance, scale, exposure, strategic, total: Math.min(100, relevance + scale + exposure + strategic), missing };
}

export function accountBand(score: number, cfg: ScoringConfig = DEFAULT_SCORING) {
  if (score >= cfg.thresholds.abmEligible) return "ABM eligible";
  if (score >= cfg.thresholds.abmLight) return "ABM ligero";
  return "No ABM";
}
