import type { DefaultTemplate } from "./templates-plan-neutral";

const base = { cta2Label: null, cta2Url: null, needsReview: true, source: "CRM (revisar)" } as const;

export const EXTRA_TEMPLATES: DefaultTemplate[] = [
  {
    ...base, key: "b1_diagnostico", workflow: "WF-03", name: "Invitación a conversar", kind: "auto", transactional: false, dayOffset: 0,
    subject: "{{nombre}}, revisemos sus prioridades", preheader: "Un resumen de sus respuestas y un siguiente paso posible.",
    body: "Gracias por compartir sus respuestas. Pueden servir como punto de partida para conversar sobre objetivos, audiencias y seguimiento.\n\nSi desea, nuestro equipo puede revisar sus prioridades con usted.",
    ctaLabel: "Contactar al equipo", ctaUrl: "/contacto", utmCampaign: "mkt_followup", utmContent: "b1_diagnostico",
  },
  {
    ...base, key: "b1_demo", workflow: "WF-03", name: "Invitación a conversar sobre resultados", kind: "auto", transactional: false, dayOffset: 0,
    subject: "Su resumen para {{empresa}}", preheader: "Conversemos sobre los temas que priorizó.",
    body: "Gracias por completar el cuestionario. El tema con mayor oportunidad de mejora en sus respuestas es **{{bloque_debil}}**.\n\nPodemos revisar ese tema y acordar próximos pasos según las necesidades de su equipo.",
    ctaLabel: "Contactar al equipo", ctaUrl: "/contacto", utmCampaign: "mkt_followup", utmContent: "b1_resultado",
  },
  {
    ...base, key: "b2", workflow: "WF-03", name: "Seguimiento de conversación", kind: "auto", transactional: false, dayOffset: 7,
    subject: "¿Le gustaría conversar sobre sus objetivos?", preheader: "Estamos disponibles cuando le convenga.",
    body: "Si sus prioridades comerciales siguen vigentes, podemos conversar sobre su contexto y responder sus preguntas.\n\nSi ahora no es el momento, puede actualizar sus preferencias de comunicación.",
    ctaLabel: "Contactar al equipo", ctaUrl: "/contacto", utmCampaign: "mkt_followup", utmContent: "b2",
  },
  {
    ...base, key: "dg1", workflow: "WF-03", name: "Resumen de respuestas", kind: "auto", transactional: true, dayOffset: 0,
    subject: "Su resumen de marketing y ventas", preheader: "Sus prioridades y posibles próximos pasos.",
    body: "Gracias por confirmar su correo y completar el cuestionario. Este es su resumen:\n\n{{resumen_madurez}}\n\n**Tema para conversar:** {{recomendacion}}\n\n**Posibles próximos pasos:**\n{{camino}}\n\n**Recomendación:** {{plan_nombre}}. {{plan_motivo}}\n\n{{beneficios}}\n\nEl alcance y las opciones se confirmarán directamente con el equipo.",
    ctaLabel: "Contactar al equipo", ctaUrl: "{{plan_demo_url}}", cta2Label: null, cta2Url: null, utmCampaign: "mkt_discovery", utmContent: "dg1",
  },
  {
    ...base, key: "vf1", workflow: "WF-01", name: "Confirmación de correo", kind: "auto", transactional: true, dayOffset: 0,
    subject: "Confirme su correo para {{accion_corta}}", preheader: "El enlace vence en 24 horas.",
    body: "Recibimos su solicitud en agtech.ec para {{accion}}. Para continuar, confirme que este correo es suyo con el botón.\n\nEl enlace vence en 24 horas. Si usted no hizo esta solicitud, ignore este mensaje.",
    ctaLabel: "Confirmar mi correo", ctaUrl: "{{url_confirmacion}}", utmCampaign: null, utmContent: null,
  },
  {
    ...base, key: "c1", workflow: "WF-04", name: "Confirmación de contacto", kind: "auto", transactional: true, dayOffset: 0,
    subject: "Recibimos su mensaje", preheader: "Nuestro equipo revisará su solicitud.",
    body: "Gracias por escribirnos. Recibimos su mensaje y una persona de nuestro equipo se pondrá en contacto para conocer sus necesidades.\n\nTambién puede responder a este correo para añadir contexto.",
    ctaLabel: "Continuar por WhatsApp", ctaUrl: "{{url_whatsapp}}", utmCampaign: null, utmContent: null,
  },
  {
    ...base, key: "d1", workflow: "WF-04", name: "Invitación a reunión", kind: "auto", transactional: true, dayOffset: null,
    subject: "Coordinemos una conversación", preheader: null,
    body: "Hola {{nombre}}. Gracias por conversar con nuestro equipo. Puede elegir un horario para revisar sus objetivos y próximos pasos.",
    ctaLabel: "Ver invitación", ctaUrl: "{{url_reunion}}", utmCampaign: null, utmContent: null,
  },
  {
    ...base, key: "d2", workflow: "WF-04", name: "Reunión agendada", kind: "auto", transactional: true, dayOffset: null,
    subject: "Reunión confirmada · {{fecha_demo}}, {{hora_demo}}", preheader: null,
    body: "Queda confirmada nuestra conversación:\n\n**Fecha:** {{fecha_demo}} · **Hora:** {{hora_demo}} · **Enlace:** {{enlace_reunion}}\n\nHablaremos de sus objetivos, prioridades y posibles próximos pasos.",
    ctaLabel: "Abrir reunión", ctaUrl: "{{enlace_reunion}}", utmCampaign: null, utmContent: null,
  },
  {
    ...base, key: "d3", workflow: "WF-04", name: "Recordatorio de reunión", kind: "auto", transactional: true, dayOffset: null,
    subject: "Recordatorio de nuestra conversación", preheader: null,
    body: "Le recordamos la reunión de {{fecha_demo}} a las {{hora_demo}}.\n\n**Enlace:** {{enlace_reunion}}",
    ctaLabel: "Abrir reunión", ctaUrl: "{{enlace_reunion}}", utmCampaign: null, utmContent: null,
  },
  {
    ...base, key: "int_handoff", workflow: "INTERNO", name: "Aviso interno · nuevo lead", kind: "interno", transactional: true, dayOffset: null,
    subject: "Nuevo lead · {{empresa}} ({{tipo_empresa}}, {{mercado}})", preheader: "Primer contacto antes de {{vencimiento_sla}}.",
    body: "**{{nombre}} {{apellido}}** · {{cargo}} · motivo: {{disparador}} · Lead Score {{lead_score}}\n\nPrioridad declarada: {{business_need}} · Diagnóstico: {{resumen_diagnostico}}\n\nOrigen: {{utm_source}} / {{utm_campaign}} · ref {{cta_id}}\n\n**Primer contacto antes de: {{vencimiento_sla}}**",
    ctaLabel: "Abrir la ficha en el CRM", ctaUrl: "{{url_crm}}", utmCampaign: null, utmContent: null, needsReview: false, source: "CRM",
  },
  {
    ...base, key: "int_alerta", workflow: "INTERNO", name: "Aviso interno · alerta", kind: "interno", transactional: true, dayOffset: null,
    subject: "{{titulo}}", preheader: null, body: "{{detalle}}", ctaLabel: "Abrir en el CRM", ctaUrl: "{{url_crm}}", utmCampaign: null, utmContent: null,
  },
  {
    ...base, key: "campana", workflow: "CAMPAÑA", name: "Base de campañas", kind: "manual", transactional: false, dayOffset: null,
    subject: "{{asunto}}", preheader: null, body: "{{cuerpo}}", ctaLabel: null, ctaUrl: null, utmCampaign: null, utmContent: null, needsReview: false,
  },
];