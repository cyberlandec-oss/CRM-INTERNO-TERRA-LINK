import type { BlogPost } from "./blog";

/**
 * Guía para solicitar la demo y nuevas capacidades de Terra Link (2026-12-27).
 * Fuente: repositorio y documentación de Terra Link (docs/23: importación multiformato, traspasos D3/D4, documentos de
 * exportación, escáner y analizadores aislados, demo de autoservicio D-57) y del CRM (MKT-00 §6, MKT-05, MKT-16).
 * Reglas: describir lo que hace la plataforma hoy; nunca «certifica» ni «garantiza cumplimiento»; READY/exportado ≠ DDS;
 * las comparaciones con otras plataformas se basan en el benchmark de MKT-13 y se revisan antes del lanzamiento.
 */
const EURLEX = { label: "Reglamento (UE) 2023/1115 (EUR-Lex)", href: "https://eur-lex.europa.eu/eli/reg/2023/1115/oj" };

export const novedadesPosts: BlogPost[] = [
  {
    slug: "como-solicitar-demo-terra-link",
    title: "Cómo solicitar su demo de Terra Link: los pasos y qué revisamos",
    seoDescription: "Cómo pedir la prueba de 5 días o la demostración guiada de Terra Link: el diagnóstico, la confirmación del correo y qué revisamos para aprobarla.",
    description: "Guía paso a paso para pedir la prueba de 5 días o la demostración guiada de Terra Link: el diagnóstico, la confirmación del correo, cómo evaluamos la solicitud y qué hacer para que se apruebe.",
    date: "2026-12-27",
    minutes: 7,
    category: "Cómo empezar",
    keywords: ["demo Terra Link", "prueba gratuita trazabilidad cacao", "software EUDR demo", "solicitar demostración"],
    intro: "Hay dos formas de conocer Terra Link: probarla usted mismo durante 5 días con datos de ejemplo de su tipo de empresa, o recorrerla con un especialista en una reunión de 30 minutos. Esta guía explica cada paso, qué revisamos antes de aprobar una prueba y cómo llegar sin tropiezos a su espacio de demostración.",
    sections: [
      {
        heading: "Elija el camino",
        paragraphs: ["Las dos opciones son gratuitas y no le piden datos de pago:"],
        bullets: [
          "Prueba de autoservicio (5 días): botón «Probar Terra Link 5 días» de la página de inicio. Usted entra a una organización de demostración propia, con datos de ejemplo de exportador, acopio o comprador, y explora a su ritmo.",
          "Demostración guiada (30 minutos): formulario «Solicitar una demostración». Un especialista le muestra la plataforma con un lote como los suyos y responde sus preguntas.",
        ],
      },
      {
        heading: "Paso a paso de la prueba de 5 días",
        paragraphs: ["Todo el recorrido toma unos 10 minutos:"],
        bullets: [
          "Pulse «Probar Terra Link 5 días». Se abre la evaluación de trazabilidad: preguntas cortas sobre su operación, su cadena, la geolocalización, la evidencia y sus herramientas (unos 6 minutos). La opción «Ver una demostración» ya viene marcada.",
          "Complete sus datos: nombre, empresa, cargo, correo de la empresa, tipo de empresa, mercado y cómo registra hoy la trazabilidad.",
          "Lea y acepte las condiciones de la demo. Indican la duración, que los datos son de ejemplo y qué pasa al terminar.",
          "Confirme su correo. Le enviamos un mensaje con un botón «Confirmar mi correo». Hasta que lo pulse, la solicitud no avanza: así sabemos que el correo es suyo.",
          "Vea su resultado: el nivel de madurez de cada bloque, el plan sugerido y el estado de su demo.",
          "Reciba su acceso. Si la prueba se aprueba (5 días, o 3 cuando el perfil es intermedio), llega un correo con su usuario (su correo) y el botón «Crear mi contraseña». El enlace es personal, de un solo uso y vale 72 horas. Por seguridad, nunca le enviaremos una contraseña escrita.",
          "Entre a Terra Link con su correo y la contraseña que creó. Verá su organización «DEMO · su empresa» y un recorrido sugerido según su resultado.",
        ],
        numbered: true,
      },
      {
        heading: "Cómo evaluamos su solicitud",
        paragraphs: [
          "Cada solicitud recibe una calificación con tres partes: el perfil de su empresa (tipo, mercado, cargo, correo corporativo y lo que contestó en la evaluación), su interés (por ejemplo, completar la evaluación o descargar una guía) y su intención (pedir una demo o un piloto, el plazo en que necesita resolverlo). La calificación nos dice qué conviene ofrecerle: una prueba inmediata, una demostración guiada o contenido para empezar.",
          "Con esa información, la prueba se aprueba al instante —5 días, o 3 cuando la calificación es intermedia— cuando su empresa forma parte de la cadena del cacao (exportador, procesador, acopio o cooperativa, comprador o fabricante) y su perfil y su interés son claros. Cuando falta información, la solicitud pasa a una persona de nuestro equipo, que la revisa en horario laboral y le escribe. Nunca se rechaza una solicitud de forma automática.",
        ],
      },
      {
        heading: "Para que su prueba se apruebe sin demoras",
        paragraphs: ["Estos son los motivos más comunes de revisión manual y cómo evitarlos:"],
        bullets: [
          "Use el correo de su empresa. Con un correo gratuito (Gmail, Hotmail, Outlook…) la solicitud pasa a revisión.",
          "Confirme el correo desde el mensaje que recibe. Revise la carpeta de spam si no lo ve en unos minutos.",
          "Complete la evaluación con datos reales de su operación: elegimos sus datos de ejemplo y su recorrido según sus respuestas.",
          "Acepte las condiciones de la demo antes de enviar.",
          "Una prueba por empresa: si alguien de su empresa ya tuvo una en los últimos 90 días, le ofreceremos continuar con una demostración guiada.",
          "Productores individuales: les ofrecemos una demostración guiada o la prueba de su cooperativa.",
        ],
      },
      {
        heading: "Durante la prueba",
        paragraphs: [
          "Su organización de demostración está separada de cualquier organización real y sus datos de ejemplo están rotulados «DEMO». Usted entra como administrador de su demo. Recibirá correos breves con un recorrido de tres pasos para su rol y, un día antes de vencer, un resumen de lo que hizo.",
          "Si necesita más tiempo, puede pedir 2 días más una vez desde el correo de aviso de vencimiento. Al terminar, la demo queda en solo lectura y después se cierra; los datos de contacto se borran según nuestra política de privacidad.",
        ],
      },
      {
        heading: "Si prefiere la demostración guiada",
        paragraphs: [
          "Complete el formulario «Solicitar una demostración» y confirme su correo. Un especialista le escribe en horario laboral para agendar la reunión y le envía la invitación con recordatorio. Si quiere aprovechar mejor esos 30 minutos, complete antes la evaluación de trazabilidad: el especialista llegará con su resultado.",
        ],
      },
      {
        heading: "Lo que la demo es y no es",
        paragraphs: [
          "La demo muestra cómo Terra Link organiza el origen, la evidencia, el riesgo y el expediente de debida diligencia. No certifica cumplimiento del EUDR ni presenta declaraciones oficiales: un expediente «listo» en Terra Link es preparación interna, y la declaración de debida diligencia corresponde al operador.",
        ],
      },
    ],
    midCta: "diagnostico",
    endCta: "prueba",
    related: [
      { label: "Condiciones de la demo", href: "/condiciones-demo" },
      { label: "La plataforma Terra Link", href: "/plataforma" },
      { label: "Por qué Terra Link es diferente", href: "/blog/terra-link-plataforma-pionera-ecuador-latam" },
    ],
    sources: [],
  },

  {
    slug: "terra-link-plataforma-pionera-ecuador-latam",
    title: "Terra Link: trazabilidad del cacao de nueva generación, hecha en Ecuador para Latinoamérica",
    seoTitle: "Terra Link: trazabilidad del cacao hecha en Ecuador",
    seoDescription: "Las tecnologías que distinguen a Terra Link: offline-first, asistentes de IA, doble lectura satelital, origen con consentimiento y expediente inmutable.",
    description: "Las tecnologías que distinguen a Terra Link: aplicaciones offline-first, asistentes de IA conectados, doble lectura satelital, origen con consentimiento entre organizaciones, evidencia protegida y expediente inmutable.",
    date: "2026-12-27",
    minutes: 6,
    category: "Capacidades",
    keywords: ["plataforma de trazabilidad Ecuador", "software trazabilidad cacao Latinoamérica", "tecnología EUDR", "trazabilidad con inteligencia artificial"],
    intro: "La mayoría de los sistemas de trazabilidad nacieron como un registro: tablas que alguien llena y un informe al final. Terra Link nació en Ecuador con otra pregunta: ¿qué necesita la cadena del cacao para responder a un comprador europeo con datos que se sostengan? La respuesta reúne tecnologías que rara vez se encuentran juntas en una sola plataforma de la región.",
    sections: [
      {
        heading: "1. Funciona donde está el cacao",
        paragraphs: ["Las aplicaciones web de Terra Link son offline-first: se abren en el navegador de cualquier teléfono o computadora, sin instalar nada, y siguen funcionando sin señal. Cada registro lleva un identificador único; al reconectar se sincroniza sin duplicar pesos ni stock, y los conflictos se muestran para resolverlos, nunca se sobrescriben en silencio."],
      },
      {
        heading: "2. Su trazabilidad, en su asistente de IA",
        paragraphs: ["Terra Link se conecta con Claude y ChatGPT mediante el protocolo abierto MCP. Puede preguntar en lenguaje natural qué le falta a un lote, qué bloquea un embarque o qué pendientes tiene su equipo. El acceso es de solo lectura, con los mismos permisos de su usuario y revocable en cualquier momento. La IA ayuda a encontrar; las decisiones siguen siendo de personas autorizadas."],
      },
      {
        heading: "3. Dos lecturas satelitales y ningún «cubierto» inventado",
        paragraphs: ["Cada parcela se analiza con el proveedor principal (Whisp) y con un análisis propio sobre datos abiertos de bosque (Hansen y el mapa JRC de bosque 2020). Si no coinciden, la parcela pasa a revisión humana. La cobertura se calcula con un criterio versionado: si los datos no alcanzan la fecha del análisis, Terra Link dice «parcial»."],
      },
      {
        heading: "4. El origen viaja con consentimiento",
        paragraphs: ["Cuando un lote pasa de una cooperativa a una exportadora, el origen completo solo se transfiere si quien entrega lo consiente y quien recibe lo reconoce, sobre una huella del traspaso. Si se revoca, el lote vuelve a origen incompleto. Nada se hereda por atajo."],
      },
      {
        heading: "5. Evidencia protegida y expediente inmutable",
        bullets: [
          "Cada documento pasa por un escáner antimalware antes de guardarse, y quien lo aporta no puede revisarlo.",
          "Los archivos de parcelas (KML, Shapefile, GeoPackage, GeoJSON, Excel) se leen en un servicio aislado, sin acceso a la red.",
          "El expediente de debida diligencia sale de una foto inmutable del lote, con manifiesto y huellas SHA-256.",
          "Cada consulta se filtra por organización; compartir con un comprador exige una concesión explícita, con vencimiento y revocable.",
        ],
        paragraphs: ["La seguridad no es una capa al final: está en cada paso."],
      },
      {
        heading: "6. Riesgo que se explica",
        paragraphs: ["Diez categorías de riesgo, cada una con causa, evidencia faltante, acción y responsable. Un origen desconocido sigue siendo desconocido, un riesgo bajo no se presenta como cumplimiento y lo que falta se convierte en tarea."],
      },
      {
        heading: "Pionera desde Ecuador",
        paragraphs: [
          "Terra Link está pensada para el recorrido real de la finca, el acopio, la planta y el puerto ecuatorianos, con español primero e intercambio con GUIA/Agrocalidad, y lista para crecer a otras cadenas y países de Latinoamérica. Puede comprobarlo usted mismo: la prueba de 5 días le da una organización de demostración con datos de su tipo de empresa.",
        ],
      },
    ],
    midCta: "demo",
    endCta: "prueba",
    related: [
      { label: "La plataforma Terra Link", href: "/plataforma" },
      { label: "Asistentes de IA conectados", href: "/blog/asistentes-de-ia-claude-chatgpt-trazabilidad" },
      { label: "Doble lectura satelital", href: "/blog/doble-lectura-satelital-parcelas" },
    ],
    sources: [EURLEX, { label: "Protocolo abierto MCP", href: "https://modelcontextprotocol.io/" }],
  },

  {
    slug: "importar-parcelas-kml-shapefile-excel",
    title: "Importe sus parcelas desde KML, Shapefile, GeoPackage, GeoJSON o Excel",
    seoTitle: "Importar parcelas desde KML, Shapefile, GeoJSON o Excel",
    description: "Cómo Terra Link lee los archivos de coordenadas que ya tiene su equipo, revisa cada geometría antes de guardarla y explica los errores fila por fila.",
    date: "2026-12-27",
    minutes: 5,
    category: "Capacidades",
    keywords: ["importar KML parcelas", "Shapefile cacao", "coordenadas Excel EUDR", "georreferenciación masiva"],
    intro: "Casi todas las organizaciones ya tienen parcelas levantadas: un KML de Google Earth, un Shapefile del técnico, una hoja de Excel con coordenadas. Terra Link las importa sin obligarle a rehacer el trabajo, y le dice con claridad qué está bien y qué hay que corregir.",
    sections: [
      {
        heading: "Formatos que acepta",
        bullets: [
          "GeoJSON.",
          "KML y KMZ (Google Earth y aplicaciones de campo).",
          "Shapefile (archivo comprimido con sus componentes) y GeoPackage.",
          "Excel o CSV con columnas X/Y: un punto por fila, con separador «;» o «,» detectado y la codificación habitual de Excel en Windows.",
        ],
        paragraphs: ["Los formatos de campo más usados en Ecuador entran tal como los tiene:"],
      },
      {
        heading: "Vista previa antes de guardar",
        paragraphs: ["Nada se guarda hasta que usted lo confirma. La vista previa muestra cada geometría en el mapa con su estado:"],
        bullets: [
          "Válida, con advertencia, inválida o con revisión requerida.",
          "Polígonos abiertos, superposiciones y coordenadas imposibles, detectados.",
          "Columnas X/Y invertidas señaladas, con un botón para intercambiarlas.",
          "Decimales perdidos por Excel: se corrigen solo si el resultado es inequívoco dentro de Ecuador, con aviso en la fila.",
          "Celdas con errores de fórmula (#¡VALOR!) explicadas, no ignoradas.",
        ],
      },
      {
        heading: "Punto o polígono, con su regla",
        paragraphs: ["Una parcela registrada como punto se acepta hasta 4 hectáreas, como prevé el EUDR; las más grandes necesitan polígono. Cada geometría queda versionada: una corrección crea una versión nueva y la anterior se conserva para la auditoría."],
      },
      {
        heading: "Un lector aislado",
        paragraphs: ["Los archivos se leen en un servicio separado, con sistema de archivos de solo lectura y sin acceso a la red. Un archivo malicioso no alcanza los datos de su organización."],
      },
    ],
    midCta: "guia",
    endCta: "prueba",
    related: [{ label: "Punto o polígono: qué exige el EUDR", href: "/blog/georreferenciacion-fincas-cacao-punto-o-poligono" }, { label: "Geolocalización y parcelas", href: "/blog/geolocalizacion-y-parcelas" }],
    sources: [EURLEX],
  },

  {
    slug: "traspasos-de-lotes-entre-organizaciones",
    title: "Traspasos de lotes entre organizaciones: el origen solo viaja con consentimiento",
    seoTitle: "Traspasos de lotes de cacao entre organizaciones",
    description: "Cómo una cooperativa entrega un lote a una exportadora en Terra Link, por qué el origen no se hereda automáticamente y qué controles hay antes de la salida.",
    date: "2026-12-27",
    minutes: 5,
    category: "Capacidades",
    keywords: ["transferencia de custodia cacao", "traspaso de lotes", "cadena de custodia EUDR", "origen del lote"],
    intro: "El cacao cambia de manos varias veces antes del embarque. Cada traspaso es un punto donde el origen puede perderse o, peor, inventarse. Terra Link registra el traspaso entre dos organizaciones y deja que el origen viaje solo cuando las dos partes lo respaldan.",
    sections: [
      {
        heading: "El recorrido de un traspaso",
        bullets: [
          "La organización que entrega ofrece una cantidad de un lote suyo.",
          "La que recibe acepta la oferta.",
          "Antes de la salida, el control previo comprueba que el lote sea de quien entrega, que la cantidad sea positiva y que la calidad haya sido liberada por una persona.",
          "Se registra la salida (en tránsito) y luego la recepción con el peso real.",
          "El ledger de ambas organizaciones cuadra: lo que sale de una entra en la otra.",
        ],
        numbered: true,
        paragraphs: [],
      },
      {
        heading: "Consentimiento y reconocimiento del origen",
        paragraphs: [
          "El lote que recibe la exportadora nace con origen incompleto. Pasa a origen completo solo si la cooperativa consiente compartir el origen y la exportadora lo reconoce, ambos sobre la misma huella del traspaso. Si la cooperativa revoca su consentimiento, el reconocimiento se retira y el lote vuelve a incompleto.",
          "Un origen incompleto en quien entrega nunca se vuelve completo en quien recibe.",
        ],
      },
      {
        heading: "Lo que no se hereda",
        paragraphs: ["Un traspaso no transfiere el expediente de debida diligencia, la conclusión de riesgo ni la calidad de quien entrega. La exportadora hace su propia evaluación. Un traspaso tampoco es una compraventa, una exportación ni una declaración oficial."],
      },
    ],
    midCta: "guia",
    endCta: "demo",
    related: [{ label: "Recepción, lotes y balance de masa", href: "/blog/gestion-de-lotes" }, { label: "Trazabilidad de extremo a extremo", href: "/blog/trazabilidad-de-extremo-a-extremo" }],
    sources: [EURLEX],
  },

  {
    slug: "documentos-de-exportacion-y-lista-de-verificacion",
    title: "Documentos de exportación y de la organización, con lista de verificación",
    seoTitle: "Documentos de exportación de cacao con lista de verificación",
    seoDescription: "Factura, certificados, RUC y permisos ordenados por embarque, revisados por una segunda persona y compartidos con el comprador solo si usted decide.",
    description: "Factura, certificados, RUC, registros y permisos ordenados por embarque y por organización, revisados por una segunda persona y compartidos con el comprador solo si usted lo decide.",
    date: "2026-12-27",
    minutes: 5,
    category: "Capacidades",
    keywords: ["documentos de exportación cacao", "requisitos exportar cacao Ecuador", "lista de verificación exportación", "documentos EUDR comprador"],
    intro: "El comprador europeo no solo pregunta por las parcelas: también por los papeles de la empresa y del embarque. Terra Link los ordena donde corresponden y le muestra qué falta, sin confundir una lista de verificación con el cumplimiento.",
    sections: [
      {
        heading: "Documentos del embarque",
        paragraphs: ["Cada embarque tiene su sección de documentos con tipos orientativos (factura comercial, certificados, guías y otros). Los aporta el responsable de exportación o el administrador y los revisa otra persona: quien sube un documento no puede aprobarlo. El control previo al despacho los informa, sin bloquear."],
      },
      {
        heading: "Documentos de la organización",
        paragraphs: ["Los documentos de la empresa exportadora (RUC, registros ante la autoridad agropecuaria, IESS, cumplimiento tributario, BPA u orgánico y permiso ambiental) se guardan una vez, con versión, vigencia y revisión, y acompañan a los expedientes como información de contexto."],
      },
      {
        heading: "Lista de verificación de exportación",
        paragraphs: ["Una lista indica qué documentos tiene, cuáles faltan o vencieron y quién debe aportarlos según su rol. Es informativa: ayuda a preparar el embarque, pero no acredita cumplimiento ni sustituye los requisitos de la autoridad."],
      },
      {
        heading: "Compartir con el comprador, a su manera",
        paragraphs: ["El comprador ve estos documentos solo si usted lo incluye en la concesión del embarque, con términos separados para los documentos de exportación, la factura y los documentos de la organización. La concesión tiene vencimiento, deja huella y se revoca cuando quiera."],
      },
    ],
    midCta: "checklist",
    endCta: "demo",
    related: [{ label: "El portal del comprador", href: "/blog/expediente-para-el-comprador-europeo" }, { label: "Centro de evidencia", href: "/blog/documentos-y-evidencia" }],
    sources: [EURLEX],
  },

  {
    slug: "seguridad-de-datos-y-evidencia",
    title: "Seguridad en Terra Link: sus datos aislados, su evidencia protegida",
    seoTitle: "Seguridad en Terra Link: datos aislados, evidencia protegida",
    seoDescription: "Aislamiento por organización, antimalware, separación de funciones, auditoría inmutable y accesos que vencen: así protege Terra Link su información.",
    description: "Aislamiento por organización, escáner antimalware, analizadores sin red, separación de funciones, auditoría inmutable y accesos que vencen: cómo Terra Link protege la información de su cadena.",
    date: "2026-12-27",
    minutes: 5,
    category: "Capacidades",
    keywords: ["seguridad plataforma trazabilidad", "protección de datos productores", "LOPDP trazabilidad", "auditoría trazabilidad"],
    intro: "Una plataforma de trazabilidad guarda datos delicados: productores, ubicaciones de fincas, precios, documentos de la empresa. Terra Link los trata como lo que son, con controles en cada capa y no solo en la pantalla.",
    sections: [
      {
        heading: "Cada organización, aislada",
        paragraphs: ["Los permisos se comprueban en el servidor por usuario, organización, acción y recurso; ocultar un botón no da seguridad. Cada consulta se filtra por la organización del usuario. El acceso entre organizaciones solo existe con una concesión explícita, con vencimiento y revocable."],
      },
      {
        heading: "Archivos revisados antes de guardarse",
        bullets: [
          "Cada documento pasa por un escáner antimalware; un análisis incompleto se trata como fallido, nunca como limpio.",
          "Los archivos comprimidos escondidos dentro de un PDF se rechazan antes de analizarse.",
          "Los archivos de parcelas y los análisis satelitales corren en servicios aislados, sin salida a internet y con solo lectura.",
        ],
        paragraphs: [],
      },
      {
        heading: "Cuatro ojos y una auditoría que no se borra",
        paragraphs: ["Quien aporta un documento no lo revisa, y quien encarga un análisis no evalúa su suficiencia. Cada evento queda en una auditoría inmutable: quién, qué, cuándo y desde dónde. Las correcciones son registros nuevos enlazados al original."],
      },
      {
        heading: "Accesos que se pueden revocar",
        paragraphs: ["Las cuentas nuevas confirman su correo, las invitaciones son de un solo uso y vencen, nunca se envían contraseñas por correo, y los tokens de los asistentes de IA son de solo lectura y se revocan desde Mi cuenta."],
      },
    ],
    midCta: "guia",
    endCta: "demo",
    related: [{ label: "Doce roles en la cadena del cacao", href: "/blog/roles-y-permisos-cadena-cacao" }, { label: "Política de privacidad", href: "/privacidad" }],
    sources: [{ label: "Ley Orgánica de Protección de Datos Personales (Ecuador)", href: "https://www.telecomunicaciones.gob.ec/wp-content/uploads/2021/06/Ley-Organica-de-Datos-Personales.pdf" }],
  },
];
