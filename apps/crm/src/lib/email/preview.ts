import { renderEmail, type RenderInput } from "./render";
import { getSetting } from "@/lib/settings";
import { env } from "@/lib/util/env";

/** Datos ficticios para previsualizar plantillas sin usar datos personales reales. */
export const SAMPLE_VARS: Record<string, string> = {
  nombre: "Ana",
  apellido: "Ejemplo",
  empresa: "Exportadora Ejemplo S.A.",
  cargo: "Gerente de calidad",
  email: "ana@ejemplo.ec",
  tipo_empresa: "Exportador",
  mercado: "Unión Europea",
  estado_trazabilidad: "Parcial o manual",
  segmento: "exportador",
  solucion: "exportadores",
  recurso: "Checklist de preparación EUDR",
  el_recurso: "el Checklist de preparación EUDR",
  url_recurso: "/recursos/archivos/checklist-preparacion-eudr-agtech-ec.pdf",
  url_preferencias: `${env.publicUrl}/preferencias?t=EJEMPLO`,
  url_whatsapp: "https://wa.me/593987781303",
  responsable: "[Responsable]",
  fecha_demo: "martes 13 de octubre de 2026",
  hora_demo: "10:00",
  enlace_reunion: "https://meet.google.com/ejemplo",
  enlace_reservas: "https://agtech.ec",
  bloque_debil: "Geolocalización de parcelas",
  resumen_madurez: "- **Trazabilidad de la cadena:** En desarrollo\n- **Geolocalización de parcelas:** Inicial\n- **Evidencia y preparación:** En desarrollo\n- **Herramientas y datos:** Inicial",
  recomendacion: "Complete la geolocalización de sus parcelas. Levante puntos y polígonos en campo con un formato estándar.",
  recomendacion_cta: "Ver buenas prácticas de geolocalización",
  recomendacion_url: "/recursos/guia-trazabilidad",
  camino: "1. Demostración de 30 minutos con un lote real de su operación.\n2. Piloto EUDR (desde $2.500): 3 a 6 meses, hasta 500 productores y 1.000 parcelas.\n3. Primer frente de trabajo: completar la geolocalización de sus parcelas.\n4. Al terminar el piloto, continuar en el plan Professional según su volumen.",
  plan_nombre: "Professional",
  plan_precio: "$699 USD / mes",
  plan_motivo: "Trabaja con entre 50 y 500 productores o proveedores. Professional incluye hasta 1.000 productores, 2.500 parcelas y 15 usuarios. Le sugerimos empezar con un Piloto EUDR (desde $2.500 por proyecto) y continuar en Professional al terminarlo.",
  beneficios: "- Productores y parcelas con punto o polígono validado, en un solo lugar.\n- Evaluación de riesgo con mitigación y verificación, y un expediente por lote en PDF, JSON y GeoJSON.\n- Equipo en Quito: implementación, capacitación y soporte en español.",
  plan_demo_url: "/demo?plan=professional",
  accion: "ver el resultado de su diagnóstico de trazabilidad",
  accion_corta: "ver su diagnóstico",
  url_confirmacion: "https://agtech.ec/confirmar?t=ejemplo",
  lead_score: "72",
  disparador: "Formulario de demo",
  resumen_diagnostico: "Sin diagnóstico",
  utm_source: "linkedin",
  utm_campaign: "in_eudr_checklist_2026q4",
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
