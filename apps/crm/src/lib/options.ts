/**
 * Catálogos del CRM. Mantener sincronizados los campos públicos con apps/marketing/src/lib/leads/validation.ts.
 */
export const COMPANY_TYPES = [
  { value: "servicios", label: "Servicios" },
  { value: "tecnologia", label: "Tecnología" },
  { value: "manufactura", label: "Manufactura" },
  { value: "comercio", label: "Comercio" },
  { value: "profesional", label: "Servicios profesionales" },
  { value: "otro", label: "Otro" },
] as const;

export const MARKETS = [
  { value: "ecuador", label: "Ecuador" },
  { value: "latam", label: "América Latina" },
  { value: "norteamerica", label: "Norteamérica" },
  { value: "europa", label: "Europa" },
  { value: "global", label: "Mercado global" },
  { value: "otro", label: "Otro o varios" },
] as const;

export const BUSINESS_NEEDS = [
  { value: "generar_contactos", label: "Generar más oportunidades" },
  { value: "organizar_campanas", label: "Organizar campañas" },
  { value: "mejorar_seguimiento", label: "Mejorar el seguimiento comercial" },
  { value: "medir_resultados", label: "Medir resultados" },
] as const;

/** Segmentos de contenido y seguimiento. */
export const SEGMENTS = [
  { value: "small-business", label: "Equipo pequeño" },
  { value: "growing-teams", label: "Equipo en crecimiento" },
  { value: "enterprise", label: "Organización grande" },
  { value: "other", label: "Otro equipo" },
] as const;

/** Tipo de organización → segmento. */
export const SEGMENT_BY_COMPANY_TYPE: Record<string, string> = {
  servicios: "small-business",
  tecnologia: "growing-teams",
  manufactura: "enterprise",
  comercio: "growing-teams",
  profesional: "small-business",
  otro: "other",
};

/** Tipo de organización → página de enfoque del sitio. */
export const SOLUTION_SLUG: Record<string, string> = {
  servicios: "small-business",
  tecnologia: "growing-teams",
  manufactura: "enterprise",
  comercio: "growing-teams",
  profesional: "small-business",
  otro: "other",
};

export const RESOURCES: Record<string, { title: string; pdf: string; landing: string }> = {};

export const LIFECYCLE_LABEL: Record<string, string> = {
  LEAD: "Lead",
  MQL: "MQL",
  SQL: "SQL",
  OPPORTUNITY: "Oportunidad",
  CUSTOMER: "Cliente",
};

export const ENGAGEMENT_STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Activo",
  REENGAGEMENT: "En re-engagement",
  INACTIVE: "Inactivo",
};

export const WORKFLOW_LABEL: Record<string, string> = {
  "WF-01": "WF-01 · Captación",
  "WF-02": "WF-02 · Nurturing",
  "WF-03": "WF-03 · Diagnóstico / BOFU",
  "WF-04": "WF-04 · Conversión",
  "WF-05": "WF-05 · ABM",
  "WF-06": "WF-06 · Re-engagement",
  MENSUAL: "Contenido mensual",
  STOP: "Suprimido (sin marketing)",
};

export const HANDOFF_STATUS_LABEL: Record<string, string> = {
  SOLICITADA: "Solicitada",
  CONTACTADA: "Contactada",
  AGENDADA: "Agendada",
  REALIZADA: "Realizada",
  NO_ASISTIO: "No asistió",
  CERRADA_SIN_RESPUESTA: "Cerrada sin respuesta",
  DESCARTADA: "Descartada",
};

export const HANDOFF_TRIGGER_LABEL: Record<string, string> = {
  demo: "Formulario de demo",
  diagnostico_demo: "Diagnóstico: pidió demo",
  contacto: "Formulario de contacto",
  intencion_comercial: "Intención comercial",
  whatsapp: "WhatsApp",
  respuesta_correo: "Respuesta a un correo",
  sql: "Calificado SQL",
  manual: "Registro manual",
};

export const STAGE_LABEL: Record<string, string> = {
  DESCUBRIMIENTO: "Descubrimiento",
  PROPUESTA: "Propuesta",
  SESION_TECNICA: "Sesión técnica",
  PILOTO: "Piloto",
  NEGOCIACION: "Negociación",
  GANADA: "Ganada",
  PERDIDA: "Perdida",
};

export const LOSS_REASONS = [
  { value: "precio", label: "Precio" },
  { value: "momento", label: "Momento" },
  { value: "funcion_faltante", label: "Función faltante" },
  { value: "sin_respuesta", label: "Sin respuesta" },
  { value: "fuera_icp", label: "Fuera de ICP" },
  { value: "otro", label: "Otro" },
] as const;

export const MISSING_FEATURES = [
  { value: "integracion", label: "Integración con otras herramientas" },
  { value: "analitica", label: "Informes y analítica" },
  { value: "automatizacion", label: "Automatización de tareas" },
  { value: "segmentacion", label: "Segmentación de audiencias" },
  { value: "contenido", label: "Gestión de contenidos" },
  { value: "reportes", label: "Reportes personalizados" },
  { value: "permisos", label: "Administración de permisos" },
  { value: "capacitacion", label: "Capacitación del equipo" },
  { value: "otra", label: "Otra" },
] as const;

export const PLANS = [
  { value: "consulta", label: "Consulta inicial" },
  { value: "servicios", label: "Servicios" },
  { value: "proyecto", label: "Proyecto" },
  { value: "otro", label: "Otro" },
] as const;

export const BUYING_ROLE_LABEL: Record<string, string> = {
  DECISOR: "Decisor",
  USUARIO_PRINCIPAL: "Usuario principal",
  INFLUENCIADOR_TECNICO: "Influenciador técnico",
  FINANZAS: "Finanzas",
  SOSTENIBILIDAD_CALIDAD: "Sostenibilidad o calidad",
  CAMPEON: "Campeón",
  BLOQUEADOR: "Bloqueador",
};
export const KEY_ROLES = ["DECISOR", "USUARIO_PRINCIPAL", "INFLUENCIADOR_TECNICO", "FINANZAS", "SOSTENIBILIDAD_CALIDAD"] as const;

export const TIER_LABEL: Record<string, string> = { TIER_1: "Tier 1", TIER_2: "Tier 2", TIER_3: "Tier 3", NONE: "Sin tier" };

export const ABM_STATUS_LABEL: Record<string, string> = {
  POR_INVESTIGAR: "Por investigar",
  INVESTIGADA: "Investigada",
  CONTACTOS_IDENTIFICADOS: "Contactos identificados",
  CONTACTADA: "Contactada",
  ENGAGED: "Engaged",
  CONVERSACION: "Conversación",
  REUNION: "Reunión",
  OPORTUNIDAD: "Oportunidad",
  PILOTO: "Piloto",
  DESCARTADA: "Descartada",
};

export const ACCOUNT_SEGMENTS = [
  { value: "servicios", label: "Servicios" },
  { value: "tecnologia", label: "Tecnología" },
  { value: "manufactura", label: "Manufactura" },
  { value: "comercio", label: "Comercio" },
  { value: "profesional", label: "Servicios profesionales" },
  { value: "enterprise", label: "Enterprise" },
  { value: "otro", label: "Otro" },
] as const;

export const EVENT_LABEL: Record<string, string> = {
  FORM_SUBMITTED: "Formulario enviado",
  CONTACT_CREATED: "Contacto creado",
  EMAIL_VERIFIED: "Confirmó su correo",
  ACCOUNT_ASSOCIATED: "Cuenta asociada",
  EMAIL_SENT: "Correo enviado",
  EMAIL_CLICKED: "Clic en correo",
  EMAIL_REPLIED: "Respondió un correo",
  CONTENT_DOWNLOADED: "Descargó un recurso",
  PRODUCT_VIEWED: "Visitó solución o plataforma",
  DIAGNOSIS_STARTED: "Diagnóstico iniciado",
  DIAGNOSIS_COMPLETED: "Diagnóstico completado",
  MQL_REACHED: "Alcanzó MQL",
  SQL_REACHED: "Calificado SQL",
  COMMERCIAL_INTENT_DETECTED: "Intención comercial",
  DEMO_REQUESTED: "Demo solicitada",
  DEMO_SCHEDULED: "Demo agendada",
  DEMO_COMPLETED: "Demo realizada",
  DEMO_NO_SHOW: "No asistió a la demo",
  FIRST_CONTACT: "Primer contacto humano",
  OPPORTUNITY_CREATED: "Oportunidad creada",
  OPPORTUNITY_STAGE_CHANGED: "Cambio de etapa",
  ABM_ACCOUNT_ACTIVATED: "Cuenta ABM activada",
  ABM_CONTACT_ENGAGED: "Contacto ABM con engagement",
  ABM_MEETING_CREATED: "Reunión ABM",
  REENGAGEMENT_STARTED: "Inicio de re-engagement",
  CONTACT_REACTIVATED: "Contacto reactivado",
  CONTACT_INACTIVE: "Contacto inactivo",
  MARKETING_UNSUBSCRIBED: "Baja de marketing",
  MARKETING_SUPPRESSED: "Suprimido",
  PREFERENCES_UPDATED: "Preferencias actualizadas",
  WHATSAPP_CLICKED: "Continuó por WhatsApp",
  WORKFLOW_ENTERED: "Entró a workflow",
  WORKFLOW_EXITED: "Salió de workflow",
  SCORE_ADJUSTED: "Ajuste manual de puntaje",
};

export const labelOf = (list: readonly { value: string; label: string }[], value: string | null | undefined) =>
  value ? list.find((o) => o.value === value)?.label ?? value : "—";
