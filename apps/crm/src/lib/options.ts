/**
 * Catálogos del CRM. Los valores del formulario son los mismos de apps/marketing/src/lib/leads/validation.ts (MKT-00 §5).
 */
export const COMPANY_TYPES = [
  { value: "exportador", label: "Exportador" },
  { value: "procesador", label: "Procesador" },
  { value: "acopiador", label: "Acopiador" },
  { value: "cooperativa", label: "Cooperativa o asociación" },
  { value: "productor", label: "Productor" },
  { value: "importador", label: "Importador o comprador" },
  { value: "fabricante", label: "Fabricante" },
  { value: "otro", label: "Otro" },
] as const;

export const MARKETS = [
  { value: "ue", label: "Unión Europea" },
  { value: "norteamerica", label: "Estados Unidos o Canadá" },
  { value: "asia", label: "Asia" },
  { value: "latam", label: "América Latina" },
  { value: "nacional", label: "Mercado nacional (Ecuador)" },
  { value: "otro", label: "Otro o varios" },
] as const;

export const TRACEABILITY_STATUS = [
  { value: "sin_sistema", label: "Sin sistema" },
  { value: "parcial_manual", label: "Parcial o manual" },
  { value: "sistema_implementado", label: "Sistema implementado" },
  { value: "mejorar_reemplazar", label: "Buscando mejorar o reemplazar" },
] as const;

/** Segmentos de contenido de nurturing (MKT-04 §4). */
export const SEGMENTS = [
  { value: "exportador", label: "Exportador" },
  { value: "procesador", label: "Procesador" },
  { value: "acopiador", label: "Acopiador" },
  { value: "cooperativa", label: "Cooperativa o asociación" },
  { value: "comprador", label: "Comprador o importador europeo" },
  { value: "enterprise", label: "Enterprise" },
] as const;

/** Tipo de empresa → módulo de segmento (MKT-04 §4: productor recibe cooperativa; otro recibe exportador). */
export const SEGMENT_BY_COMPANY_TYPE: Record<string, string> = {
  exportador: "exportador",
  procesador: "procesador",
  acopiador: "acopiador",
  cooperativa: "cooperativa",
  productor: "cooperativa",
  importador: "comprador",
  fabricante: "comprador",
  otro: "exportador",
};

/** Tipo de empresa → landing de solución del sitio (MKT-02 §1). */
export const SOLUTION_SLUG: Record<string, string> = {
  exportador: "exportadores",
  procesador: "exportadores",
  acopiador: "cooperativas",
  cooperativa: "cooperativas",
  comprador: "compradores",
  enterprise: "enterprise",
};

export const RESOURCES: Record<string, { title: string; pdf: string; landing: string }> = {
  "checklist-eudr": {
    title: "Checklist de preparación EUDR",
    pdf: "/recursos/archivos/checklist-preparacion-eudr-agrodevec.pdf",
    landing: "/recursos/checklist-eudr",
  },
  "guia-trazabilidad": {
    title: "Guía práctica de trazabilidad",
    pdf: "/recursos/archivos/guia-practica-trazabilidad-agrodevec.pdf",
    landing: "/recursos/guia-trazabilidad",
  },
};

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
  diagnostico_piloto: "Diagnóstico: pidió piloto",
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
  { value: "captura_sin_conexion", label: "Captura móvil sin conexión" },
  { value: "deforestacion", label: "Análisis de deforestación" },
  { value: "riesgo_legal", label: "Riesgo legal y de tenencia" },
  { value: "portal_proveedores", label: "Portal de proveedores" },
  { value: "monitoreo_satelital", label: "Monitoreo satelital" },
  { value: "sso", label: "Inicio de sesión único (SSO)" },
  { value: "envio_traces", label: "Envío de la declaración a TRACES (fuera del alcance: la presenta el importador)" },
  { value: "importacion_excel", label: "Importación desde Excel" },
  { value: "integracion_erp", label: "Integración con ERP" },
  { value: "otra", label: "Otra" },
] as const;

export const PLANS = [
  { value: "piloto", label: "Piloto EUDR" },
  { value: "starter", label: "Starter" },
  { value: "professional", label: "Professional" },
  { value: "business", label: "Business" },
  { value: "enterprise", label: "Enterprise" },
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
  { value: "exportador", label: "Exportador" },
  { value: "procesador", label: "Procesador" },
  { value: "acopiador", label: "Acopiador" },
  { value: "cooperativa", label: "Cooperativa" },
  { value: "comprador_ue", label: "Comprador UE" },
  { value: "fabricante", label: "Fabricante" },
  { value: "enterprise", label: "Enterprise" },
  { value: "otro", label: "Otro" },
] as const;

export const EVENT_LABEL: Record<string, string> = {
  FORM_SUBMITTED: "Formulario enviado",
  CONTACT_CREATED: "Contacto creado",
  EMAIL_VERIFIED: "Confirmó su correo",
  SITE_VISIT: "Volvió al sitio",
  CONTENT_READ: "Leyó contenido del sitio",
  HIGH_INTENT_PAGES: "Interés alto en el sitio",
  WEB_HISTORY_LINKED: "Recorrido previo en el sitio unido",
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
