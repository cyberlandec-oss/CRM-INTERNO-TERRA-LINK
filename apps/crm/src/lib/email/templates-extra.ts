import type { DefaultTemplate } from "./templates-plan";

/**
 * Plantillas que el plan exige pero no redactaba (aprobadas para la etapa local de pruebas el 2026-12-26; revisión posterior de Marketing):
 *  - WF-03 / BOFU para MQL (MKT-00 §7: "MQL → WF-03/BOFU").
 *  - Resultado del diagnóstico por correo (MKT-05 §8).
 *  - Confirmación del formulario de contacto.
 *  - Avisos internos al equipo (MKT-06 §3 notificación de handoff, SLA, MQL, ABM).
 * Tono y reglas: H01-COPY (usted, sin promesas de cumplimiento, sin "certifica").
 */
// Aprobadas por el propietario para la etapa local de pruebas (2026-12-26), sujetas a revisión posterior de Marketing.
const base = { cta2Label: null, cta2Url: null, needsReview: false, source: "CRM (nuevo)" } as const;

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
      "Le damos la bienvenida a AGRODEVEC. Gracias por confirmar su correo y completar el diagnóstico de trazabilidad. Este es el nivel de {{empresa}} en cada bloque:\n\n" +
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
  {
    ...base,
    key: "d1_diagnostico",
    workflow: "WF-04",
    name: "D1b · demo: complete el diagnóstico",
    kind: "auto",
    transactional: true,
    dayOffset: null,
    subject: "Un paso más para su demo de Terra Link",
    preheader: "Con el diagnóstico preparamos la demo para su tipo de operación.",
    body:
      "Para preparar su demo de Terra Link necesitamos conocer cómo trabaja hoy **{{empresa}}**. El diagnóstico toma unos 6 minutos y al terminar verá el nivel de cada bloque.\n\n" +
      "Con sus respuestas elegimos el tipo de espacio de demostración (exportador, acopio o comprador) y por dónde conviene empezar. Si todo está en orden, recibirá el acceso por correo.",
    ctaLabel: "Completar el diagnóstico",
    ctaUrl: "/diagnostico?objetivo=demo",
    utmCampaign: "in_demo_2026q4",
    utmContent: "email_d1b",
  },
  {
    ...base,
    key: "w0_bienvenida",
    workflow: "WF-01",
    name: "Bienvenida al confirmar el correo",
    kind: "auto",
    transactional: true,
    dayOffset: 0,
    subject: "{{nombre}}, le damos la bienvenida a Terra Link",
    preheader: "Confirmamos su correo. Esto es lo que sigue.",
    body:
      "Gracias por confirmar su correo, {{nombre}}. Desde ahora le escribimos a esta dirección, y solo a ella, sobre lo que pidió para **{{empresa}}**.\n\n" +
      "**Lo que sigue:** {{siguiente_paso}}\n\n" +
      "Terra Link es la plataforma de trazabilidad del cacao de AGRODEVEC: une productores, parcelas, entregas, lotes y evidencia para preparar la debida diligencia. Le ayuda a ver qué tiene y qué le falta; no certifica cumplimiento ni presenta declaraciones oficiales.\n\n" +
      "{{suscripcion}}",
    ctaLabel: "{{cta_label}}",
    ctaUrl: "{{cta_url}}",
    utmCampaign: null,
    utmContent: null,
    source: "Pedido del propietario 2026-12-25 · MKT-00 §7",
  },
  // ---------------------------------------------------------------- WF-04T · demo de autoservicio (MKT-16 §5)
  // El enlace de acceso es de un solo uso (72 h): T0 se envía sin seguimiento de clics y el enlace se borra del correo
  // guardado una vez enviado. Usuario = su correo; la contraseña la crea la persona. Sin promesas de cumplimiento.
  {
    ...base,
    key: "t0_demo_acceso",
    workflow: "WF-04T",
    name: "Demo · T0 acceso",
    kind: "auto",
    transactional: true,
    dayOffset: 0,
    subject: "{{nombre}}, su demo de Terra Link está lista ({{duracion}} días)",
    preheader: "Cree su contraseña con el enlace: vale 72 horas.",
    body:
      "Preparamos un espacio de demostración para **{{empresa}}** con datos de ejemplo de un **{{perfil}}**. Es solo suyo: nadie más lo ve.\n\n" +
      "**Usuario:** {{email}}\n\n**Contraseña:** la crea usted con el botón de abajo. El enlace es personal, de un solo uso y vence en 72 horas.\n\n" +
      "**Para volver a entrar:** {{url_ingreso}} con su correo y la contraseña que creó.\n\n" +
      "La demo está disponible hasta el **{{fecha_fin}}**. Le sugerimos empezar por: {{recorrido}}\n\n" +
      "Los datos son sintéticos y la demo no certifica nada ni presenta declaraciones oficiales. Condiciones: {{url_condiciones}}",
    ctaLabel: "Crear mi contraseña",
    ctaUrl: "{{enlace_acceso}}",
    utmCampaign: null,
    utmContent: null,
  },
  {
    ...base,
    key: "t1_demo_recorrido",
    workflow: "WF-04T",
    name: "Demo · T1 recorrido (ya entró)",
    kind: "auto",
    transactional: true,
    dayOffset: 1,
    subject: "Tres pasos para aprovechar su demo, {{nombre}}",
    preheader: "Empiece por {{bloque_enfoque}}.",
    body:
      "Gracias por entrar a su demo. Según su diagnóstico, el punto con más margen de mejora es **{{bloque_enfoque}}**.\n\n" +
      "Recorrido sugerido para un {{perfil}}: {{recorrido}}\n\n" +
      "Si quiere, {{responsable}} puede acompañarle 20 minutos con su propio caso.",
    ctaLabel: "Agendar 20 minutos",
    ctaUrl: "{{enlace_reservas}}",
    utmCampaign: null,
    utmContent: null,
  },
  {
    ...base,
    key: "t1_demo_recordatorio",
    workflow: "WF-04T",
    name: "Demo · T1 recordatorio (aún no entra)",
    kind: "auto",
    transactional: true,
    dayOffset: 1,
    subject: "{{nombre}}, su demo le espera hasta el {{fecha_fin}}",
    preheader: "Si el enlace venció, respóndanos y le enviamos otro.",
    body:
      "Aún no ha entrado a su demo de Terra Link. Está lista con datos de ejemplo de un {{perfil}}.\n\n" +
      "Use el enlace del correo anterior para crear su contraseña. Si venció o no lo encuentra, responda a este correo y le enviamos uno nuevo.",
    ctaLabel: "Hablar con {{responsable}}",
    ctaUrl: "{{enlace_reservas}}",
    utmCampaign: null,
    utmContent: null,
  },
  {
    ...base,
    key: "t2_demo_caso",
    workflow: "WF-04T",
    name: "Demo · T2 caso de uso (mitad)",
    kind: "auto",
    transactional: false,
    dayOffset: null,
    subject: "Cómo lo resuelve un {{perfil}} con Terra Link",
    preheader: "Un caso de su segmento y el asistente de IA conectado a sus datos.",
    body:
      "Va por la mitad de su demo. Hasta ahora: {{hitos}}.\n\n" +
      "Un {{perfil}} suele empezar por el lote: qué entregas lo componen, de qué parcelas vienen y qué evidencia falta. Pruebe además el conector con su asistente de IA: puede preguntarle qué le falta a un lote.\n\n" +
      "Si quiere verlo con su propio caso, agende con {{responsable}}.",
    ctaLabel: "Agendar una conversación",
    ctaUrl: "{{enlace_reservas}}",
    utmCampaign: "in_demo_2026q4",
    utmContent: "email_t2",
  },
  {
    ...base,
    key: "t3_demo_vence",
    workflow: "WF-04T",
    name: "Demo · T3 vence mañana",
    kind: "auto",
    transactional: true,
    dayOffset: null,
    subject: "Su demo vence mañana, {{nombre}}",
    preheader: "Puede pedir una extensión o agendar una reunión.",
    body:
      "Su demo de Terra Link vence el **{{fecha_fin}}**. Días con uso: {{dias_activos}}. Lo que hizo: {{hitos}}.\n\n" +
      "Si necesita más tiempo, puede pedir 2 días más con el botón (una vez). Si prefiere ver los siguientes pasos con su operación, agende con {{responsable}}.",
    ctaLabel: "Pedir 2 días más",
    ctaUrl: "{{url_extension}}",
    cta2Label: "Agendar una reunión",
    cta2Url: "{{enlace_reservas}}",
    utmCampaign: null,
    utmContent: null,
  },
  {
    ...base,
    key: "t4_demo_fin",
    workflow: "WF-04T",
    name: "Demo · T4 fin",
    kind: "auto",
    transactional: true,
    dayOffset: null,
    subject: "Terminó su demo de Terra Link",
    preheader: "Cómo seguir: piloto con su operación o propuesta.",
    body:
      "Su demo terminó. Durante 30 días puede volver a entrar en modo de solo lectura; después se cierra y borramos sus datos de contacto de ese espacio.\n\n" +
      "Para seguir, lo habitual es un piloto con una parte real de su operación. {{responsable}} puede preparar la propuesta. Si no alcanzó a probarla, puede pedir 2 días más.",
    ctaLabel: "Hablar de un piloto",
    ctaUrl: "{{enlace_reservas}}",
    cta2Label: "Pedir 2 días más",
    cta2Url: "{{url_extension}}",
    utmCampaign: null,
    utmContent: null,
  },
  {
    ...base,
    key: "int_demo",
    workflow: "INTERNO",
    name: "Aviso interno · demo de autoservicio",
    kind: "interno",
    transactional: true,
    dayOffset: null,
    subject: "Demo · {{empresa}} · {{novedad}}",
    preheader: "Perfil {{perfil}} · regla {{decision}} · vence {{vence}}.",
    body:
      "**{{nombre}} {{apellido}}** · {{empresa}} · perfil {{perfil}} · regla {{decision}} · estado {{estado}}\n\n" +
      "Vence: {{vence}} · días con uso: {{dias_activos}} · hitos: {{hitos}} · Lead Score {{lead_score}}\n\n**{{novedad}}**",
    ctaLabel: "Abrir la demo en el CRM",
    ctaUrl: "{{url_crm}}",
    utmCampaign: null,
    utmContent: null,
    needsReview: false,
    source: "MKT-16 §5",
  },
];
