import { renderEmail, type RenderInput } from "./render";
import { getSetting } from "@/lib/settings";
import { env } from "@/lib/util/env";

/** Datos ficticios para previsualizar plantillas sin usar datos personales reales. */
export const SAMPLE_VARS: Record<string, string> = {
  nombre: "Ana",
  apellido: "Ejemplo",
  empresa: "Empresa Ejemplo S.A.",
  cargo: "Gerente comercial",
  email: "ana@ejemplo.ec",
  tipo_empresa: "Servicios",
  mercado: "América Latina",
  business_need: "Mejorar el seguimiento comercial",
  segmento: "small-business",
  solucion: "small-business",
  recurso: "Información de AG TECH EC",
  el_recurso: "la información solicitada",
  url_recurso: "/servicios",
  url_preferencias: `${env.publicUrl}/preferencias?t=EJEMPLO`,
  url_whatsapp: "https://wa.me/593987781303",
  responsable: "[Responsable]",
  fecha_demo: "martes 13 de octubre de 2026",
  hora_demo: "10:00",
  enlace_reunion: "https://meet.google.com/ejemplo",
  enlace_reservas: "https://agtech.ec",
  bloque_debil: "Medición y aprendizaje",
  resumen_madurez: "- **Proceso y seguimiento:** En desarrollo\n- **Planificación de marketing:** Inicial\n- **Medición y aprendizaje:** En desarrollo\n- **Herramientas y coordinación:** Inicial",
  recomendacion: "Defina objetivos, responsables e indicadores para las iniciativas prioritarias.",
  recomendacion_cta: "Conversar sobre objetivos",
  recomendacion_url: "/servicios",
  camino: "1. Conversación inicial sobre su contexto.\n2. Revisión de objetivos y prioridades.\n3. Identificación de alternativas y responsables.\n4. Acuerdo sobre alcance y próximos pasos.",
  plan_nombre: "Revisión comercial",
  plan_precio: "A convenir según alcance",
  plan_motivo: "El equipo confirmará las opciones después de conocer sus objetivos y necesidades.",
  beneficios: "- Resumen de sus prioridades comerciales.\n- Temas concretos para orientar la conversación.\n- Próximos pasos acordados con el equipo.",
  plan_demo_url: "/contacto",
  accion: "ver el resumen de sus respuestas",
  accion_corta: "ver su resumen",
  url_confirmacion: "https://agtech.ec/confirmar?t=ejemplo",
  lead_score: "72",
  disparador: "Formulario de demo",
  resumen_diagnostico: "Sin diagnóstico",
  utm_source: "linkedin",
  utm_campaign: "brand_awareness_2026q4",
  cta_id: "home_hero_demo",
  vencimiento_sla: "07 oct 2026, 14:30",
  url_crm: "/demos",
  titulo: "Aviso de ejemplo",
  detalle: "Detalle del aviso.",
  asunto: "Asunto de la campaña",
  cuerpo: "Texto de la campaña.",
};

export const VARIABLE_HELP = Object.keys(SAMPLE_VARS);

export async function previewHtml(tpl: RenderInput & { transactional: boolean; kind?: string }) {
  const general = await getSetting("general");
  return renderEmail(tpl, {
    vars: SAMPLE_VARS,
    token: "vista-previa",
    publicUrl: env.publicUrl,
    siteUrl: general.siteUrl,
    kind: tpl.kind === "interno" ? "interno" : tpl.transactional ? "transaccional" : "marketing",
    senderName: general.senderName,
    senderTitle: general.senderTitle,
    companyLegalName: general.companyLegalName,
    preferencesUrl: SAMPLE_VARS.url_preferencias,
    track: false,
  });
}
