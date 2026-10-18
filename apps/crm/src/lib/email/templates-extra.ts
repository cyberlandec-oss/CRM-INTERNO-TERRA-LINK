import type { DefaultTemplate } from "./templates-plan";

/**
 * Plantillas que el plan exige pero no redactaba (needsReview: true hasta que Marketing las apruebe):
 *  - WF-03 / BOFU para MQL (MKT-00 §7: "MQL → WF-03/BOFU").
 *  - Resultado del diagnóstico por correo (MKT-05 §8).
 *  - Confirmación del formulario de contacto.
 *  - Avisos internos al equipo (MKT-06 §3 notificación de handoff, SLA, MQL, ABM).
 * Tono y reglas: H01-COPY (usted, sin promesas de cumplimiento, sin "certifica").
 */
const base = { cta2Label: null, cta2Url: null, needsReview: true, source: "CRM (nuevo)" } as const;

export const EXTRA_TEMPLATES: DefaultTemplate[] = [
  {
    ...base,
    key: "b1_diagnostico",
    workflow: "WF-03",
    name: "MQL · invitación al diagnóstico",
    kind: "auto",
    transactional: false,
    dayOffset: 0,
    subject: "{{nombre}}, ¿en qué punto está la trazabilidad de {{empresa}}?",
    preheader: "Un diagnóstico de 6 minutos con resultado por bloque.",
    body:
      "En las últimas semanas revisó varios de nuestros recursos sobre trazabilidad y EUDR. El siguiente paso útil es saber exactamente dónde está su operación.\n\n" +
      "El diagnóstico tiene 20 preguntas sobre su cadena, la geolocalización, la evidencia y sus herramientas. Al terminar verá el nivel de cada bloque y por dónde conviene empezar.\n\n" +
      "Es gratuito y no certifica nada: es una lectura para ordenar prioridades.",
    ctaLabel: "Evaluar mi trazabilidad",
    ctaUrl: "/diagnostico",
    utmCampaign: "in_bofu_2026q4",
    utmContent: "email_b1d",
  },
  {
    ...base,
    key: "b1_demo",
    workflow: "WF-03",
    name: "MQL · invitación a demo (con diagnóstico)",
    kind: "auto",
    transactional: false,
    dayOffset: 0,
    subject: "Su diagnóstico, aplicado a un lote de {{empresa}}",
    preheader: "30 minutos para recorrer el bloque que más le conviene mejorar.",
    body:
      "Gracias por completar el diagnóstico de trazabilidad. El bloque con más margen de mejora en su operación es **{{bloque_debil}}**.\n\n" +
      "En una demostración de 30 minutos tomamos un lote o embarque como el suyo y le mostramos cómo se resuelve ese punto en Terra Link, qué información ya tiene y cuál falta.\n\n" +
      "Si lo prefiere, también podemos conversar primero con un especialista.",
    ctaLabel: "Solicitar una demostración",
    ctaUrl: "/demo",
    utmCampaign: "in_bofu_2026q4",
    utmContent: "email_b1m",
  },
  {
    ...base,
    key: "b2",
    workflow: "WF-03",
    name: "MQL · segunda invitación a demo",
    kind: "auto",
    transactional: false,
    dayOffset: 7,
    subject: "Del embarque a la parcela, con su propio caso",
    preheader: "Una conversación de 30 minutos sobre su operación.",
    body:
      "Le escribo una última vez sobre esto. Si la trazabilidad es una prioridad para {{empresa}} en los próximos meses, podemos revisar su caso con calma: seguimos uno de sus lotes hasta las parcelas de origen y le mostramos qué incluye hoy la plataforma y qué no.\n\n" +
      "Si ahora no es el momento, seguirá recibiendo solo recursos nuevos.",
    ctaLabel: "Solicitar una demostración",
    ctaUrl: "/demo",
    utmCampaign: "in_bofu_2026q4",
    utmContent: "email_b2",
  },
  {
    ...base,
    key: "dg1",
    workflow: "WF-03",
    name: "Bienvenida y resultado del diagnóstico",
    kind: "auto",
    transactional: true,
    dayOffset: 0,
    subject: "Le damos la bienvenida: el resultado de su diagnóstico de trazabilidad",
    preheader: "Su nivel por bloque, el camino que le proponemos y el plan que mejor se ajusta a {{empresa}}.",
    body:
      "Le damos la bienvenida a AG TECH EC. Gracias por confirmar su correo y completar el diagnóstico de trazabilidad. Este es el nivel de {{empresa}} en cada bloque:\n\n" +
      "{{resumen_madurez}}\n\n" +
      "**Por dónde empezar:** {{recomendacion}}\n\n" +
      "**El camino que le proponemos para incorporar Terra Link:**\n" +
      "{{camino}}\n\n" +
      "**Plan recomendado: {{plan_nombre}} ({{plan_precio}}).** {{plan_motivo}}\n\n" +
      "**Lo que gana al trabajar con Terra Link:**\n" +
      "{{beneficios}}\n\n" +
      "Es una lectura orientativa para ordenar prioridades; no certifica el cumplimiento del EUDR. Si tiene preguntas, responda a este correo o escríbanos por WhatsApp.",
    ctaLabel: "Solicitar una demostración",
    ctaUrl: "{{plan_demo_url}}",
    cta2Label: "Ver planes y precios",
    cta2Url: "/precios",
    utmCampaign: "in_diagnostico_2026q4",
    utmContent: "email_dg1",
  },
  {
    ...base,
    key: "vf1",
    workflow: "WF-01",
    name: "Confirmación de correo (formularios del sitio)",
    kind: "auto",
    transactional: true,
    dayOffset: 0,
    subject: "Confirme su correo para {{accion_corta}}",
    preheader: "Un clic y listo. El enlace vence en 24 horas.",
    body:
      "Recibimos su solicitud en agtech.ec para {{accion}}. Para continuar, confirme que este correo es suyo con el botón de abajo.\n\n" +
      "El enlace vence en 24 horas. Si usted no hizo esta solicitud, ignore este mensaje: no guardaremos sus datos.",
    ctaLabel: "Confirmar mi correo",
    ctaUrl: "{{url_confirmacion}}",
    utmCampaign: null,
    utmContent: null,
  },
  {
    ...base,
    key: "c1",
    workflow: "WF-04",
    name: "Confirmación de contacto",
    kind: "auto",
    transactional: true,
    dayOffset: 0,
    subject: "Recibimos su mensaje",
    preheader: "Le responderemos en menos de 4 horas hábiles.",
    body:
      "Gracias por escribirnos. Recibimos su mensaje y una persona de nuestro equipo le responderá en menos de 4 horas hábiles (lunes a viernes, 08:30–17:30, hora de Ecuador).\n\n" +
      "Si prefiere adelantar la conversación, puede escribirnos por WhatsApp al +593 98 778 1303 o llamar a nuestra oficina en Quito al +593 2 515 5524.",
    ctaLabel: "Continuar por WhatsApp",
    ctaUrl: "{{url_whatsapp}}",
    utmCampaign: null,
    utmContent: null,
  },
  {
    ...base,
    key: "int_handoff",
    workflow: "INTERNO",
    name: "Aviso interno · nuevo lead WF-04",
    kind: "interno",
    transactional: true,
    dayOffset: null,
    subject: "Nuevo lead WF-04 · {{empresa}} ({{tipo_empresa}}, {{mercado}})",
    preheader: "Primer contacto antes de {{vencimiento_sla}}.",
    body:
      "**{{nombre}} {{apellido}}** · {{cargo}} · disparador: {{disparador}} · Lead Score {{lead_score}}\n\n" +
      "Trazabilidad declarada: {{estado_trazabilidad}} · Diagnóstico: {{resumen_diagnostico}}\n\n" +
      "Origen: {{utm_source}} / {{utm_campaign}} · ref {{cta_id}}\n\n" +
      "**Primer contacto antes de: {{vencimiento_sla}}**",
    ctaLabel: "Abrir la ficha en el CRM",
    ctaUrl: "{{url_crm}}",
    utmCampaign: null,
    utmContent: null,
    needsReview: false,
    source: "MKT-06 §3",
  },
  {
    ...base,
    key: "int_alerta",
    workflow: "INTERNO",
    name: "Aviso interno · alerta",
    kind: "interno",
    transactional: true,
    dayOffset: null,
    subject: "{{titulo}}",
    preheader: null,
    body: "{{detalle}}",
    ctaLabel: "Abrir en el CRM",
    ctaUrl: "{{url_crm}}",
    utmCampaign: null,
    utmContent: null,
  },
  {
    ...base,
    key: "campana",
    workflow: "CAMPAÑA",
    name: "Base de campañas (contenido mensual)",
    kind: "manual",
    transactional: false,
    dayOffset: null,
    subject: "{{asunto}}",
    preheader: null,
    body: "{{cuerpo}}",
    ctaLabel: null,
    ctaUrl: null,
    utmCampaign: null,
    utmContent: null,
    needsReview: false,
  },
];
