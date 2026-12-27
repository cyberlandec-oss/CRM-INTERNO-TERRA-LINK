import { capabilityPosts } from "./blog-capacidades";
import { novedadesPosts } from "./blog-novedades";

/**
 * Blog de AGRODEVEC. Artículos educativos (TOFU/MOFU) del calendario MKT-10.
 * Reglas: citar fuentes oficiales para fechas y clasificaciones; sin lenguaje de certificación;
 * revisar las fechas del EUDR antes de cada actualización.
 */

export type BlogSection = { heading: string; paragraphs: string[]; bullets?: string[]; numbered?: boolean };
export type BlogCta = "checklist" | "guia" | "diagnostico" | "demo" | "prueba";

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  /** Título para Google (≤ 60 caracteres) cuando el del artículo es más largo. Borrador SEO 27-12-2026, pendiente de revisión. */
  seoTitle?: string;
  /** Descripción para Google (≤ 160 caracteres) cuando la del artículo es más larga. */
  seoDescription?: string;
  date: string; // ISO, fecha de publicación
  promoDate?: string; // fecha de difusión en el calendario MKT-10
  draft?: boolean; // no se publica hasta quitar la marca
  updated?: string;
  minutes: number;
  category: "EUDR" | "Trazabilidad práctica" | "Cooperativas" | "Capacidades" | "Cómo empezar";
  keywords: string[];
  intro: string;
  sections: BlogSection[];
  midCta: BlogCta;
  endCta: BlogCta;
  related: { label: string; href: string }[];
  sources: { label: string; href: string }[];
};

const guidePosts: BlogPost[] = [
  {
    slug: "eudr-fechas-vigentes",
    title: "EUDR: fechas vigentes 30/12/2026 y 30/06/2027, explicadas",
    seoDescription: "Qué fechas del reglamento europeo de deforestación valen hoy, qué cambió en 2025 y 2026 y qué debe tener listo un exportador de cacao en Ecuador.",
    description: "Qué fechas del reglamento europeo de productos libres de deforestación valen hoy, qué cambió en 2025 y 2026, y qué debe tener listo un exportador de cacao en Ecuador.",
    date: "2026-10-05",
    promoDate: "2026-10-19",
    minutes: 6,
    category: "EUDR",
    keywords: ["EUDR fecha de aplicación 2026", "prórroga EUDR", "EUDR cacao"],
    intro: "Todavía circulan notas y presentaciones que hablan del 30 de diciembre de 2025 como fecha límite del EUDR. Esa fecha ya no es la vigente. Este artículo resume, con fuentes oficiales, qué fechas valen hoy y qué significan para un exportador o una cooperativa de cacao en Ecuador.",
    sections: [
      {
        heading: "Las fechas que valen hoy",
        paragraphs: ["El Reglamento (UE) 2023/1115, conocido como EUDR, fue modificado por el Reglamento (UE) 2025/2650, adoptado en diciembre de 2025. Con esa modificación, las fechas de aplicación quedaron así:"],
        bullets: [
          "30 de diciembre de 2026: operadores y comerciantes grandes y medianos.",
          "30 de junio de 2027: micro y pequeñas empresas.",
        ],
      },
      {
        heading: "¿Habrá otra prórroga?",
        paragraphs: [
          "El reglamento modificado pedía a la Comisión Europea una revisión de simplificación. La Comisión la publicó el 4 de mayo de 2026 (documento COM(2026) 191) y no propuso cambiar el texto base ni aplazar de nuevo las fechas, con el argumento de dar seguridad jurídica a las empresas.",
          "Planificar la temporada pensando en una prórroga que nadie ha anunciado es un riesgo comercial: los lotes que se cosechan y procesan este trimestre se venderán con el reglamento ya en aplicación.",
        ],
      },
      {
        heading: "Quién declara y qué le toca al exportador",
        paragraphs: [
          "La declaración de debida diligencia la presenta el operador que coloca el producto en el mercado europeo; en el cacao, normalmente el importador o el fabricante en la Unión Europea. Un exportador ecuatoriano no suele presentar esa declaración, pero sin su información el operador no puede hacerlo.",
          "Lo que el comprador le pedirá, en términos prácticos:",
        ],
        bullets: [
          "La geolocalización de las parcelas de donde viene el cacao.",
          "Evidencia de que esas parcelas no fueron deforestadas después del 31 de diciembre de 2020.",
          "Evidencia de que la producción cumplió la legislación del país de origen.",
          "La relación verificable entre esas parcelas y el lote que usted exporta.",
        ],
      },
      {
        heading: "Ecuador: país de riesgo estándar",
        paragraphs: [
          "La Comisión Europea clasifica a los países en riesgo bajo, estándar o alto. Ecuador figura como riesgo estándar en la lista publicada por la Comisión, lo que implica una debida diligencia completa: reunir la información, evaluar el riesgo y, si no es despreciable, mitigarlo. La lista puede revisarse, así que conviene verificarla antes de cada temporada.",
        ],
      },
      {
        heading: "Qué conviene tener listo antes del 30 de diciembre",
        paragraphs: ["Si solo puede avanzar en tres frentes este trimestre, estos son los que más preguntan los compradores:"],
        bullets: [
          "Las parcelas de los productores que entregan más volumen, con coordenadas o polígono según su superficie.",
          "Cada entrega de la temporada vinculada a su productor y a su parcela.",
          "Los lotes que se exportarán desde enero con sus entregas identificadas y las pérdidas registradas por etapa.",
        ],
        numbered: true,
      },
      {
        heading: "Un aviso sobre la información desactualizada",
        paragraphs: [
          "Varias notas de prensa de 2025 siguen citando el 30 de diciembre de 2025 y el 30 de junio de 2026. Esas fechas correspondían al calendario anterior. Ante cualquier duda, consulte las fuentes oficiales que enlazamos al final.",
        ],
      },
    ],
    midCta: "checklist",
    endCta: "diagnostico",
    related: [{ label: "EUDR: qué pide el reglamento y cómo prepararse", href: "/eudr" }, { label: "Checklist de preparación EUDR", href: "/recursos/checklist-eudr" }],
    sources: [
      { label: "Reglamento (UE) 2025/2650 (EUR-Lex)", href: "https://eur-lex.europa.eu/eli/reg/2025/2650/oj" },
      { label: "Consejo de la UE, 18-12-2025", href: "https://www.consilium.europa.eu/en/press/press-releases/2025/12/18/deforestation-council-signs-off-targeted-revision-to-simplify-and-postpone-the-regulation/" },
      { label: "Comisión Europea, COM(2026) 191 (EUR-Lex)", href: "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A52026DC0191" },
      { label: "Comisión Europea: clasificación de países", href: "https://green-forum.ec.europa.eu/nature-and-biodiversity/deforestation-regulation-implementation/eudr-cooperation-and-partnerships/country-classification-list_en" },
    ],
  },
  {
    slug: "georreferenciacion-fincas-cacao-punto-o-poligono",
    title: "Georreferenciación de fincas de cacao: punto o polígono",
    description: "Cuándo basta un punto y cuándo hace falta un polígono, cuántos decimales usar y los errores de geolocalización que más piden corregir los compradores europeos.",
    date: "2026-10-05",
    promoDate: "2026-11-02",
    minutes: 6,
    category: "Trazabilidad práctica",
    keywords: ["georreferenciación de fincas cacao", "geolocalización EUDR polígonos 4 hectáreas", "GeoJSON EUDR"],
    intro: "La geolocalización de las parcelas es el dato que más piden los compradores y el que más errores tiene. La buena noticia: se levanta una vez y sirve para todas las temporadas. Esta guía resume qué exige el reglamento y cómo evitar los errores más frecuentes.",
    sections: [
      {
        heading: "La regla: punto o polígono según la superficie",
        paragraphs: [
          "El EUDR pide la geolocalización de todas las parcelas donde se produjo el cacao. Para las parcelas de más de 4 hectáreas exige un polígono, es decir, el contorno de la parcela con suficientes puntos para describirla. Para las parcelas más pequeñas basta un punto.",
          "En Terra Link la regla de superficie es configurable y versionada, de modo que el caso límite queda definido por escrito y revisado por su responsable regulatorio. El sistema valida la geometría al registrar la parcela, detecta superposiciones y polígonos abiertos, y guarda la precisión real del GPS.",
        ],
      },
      {
        heading: "Los tres errores más frecuentes",
        paragraphs: [],
        bullets: [
          "Pocos decimales. Con 2 o 3 decimales, el punto puede caer a cientos de metros de la parcela. Las guías técnicas del sistema europeo trabajan con al menos 6 decimales en coordenadas geográficas.",
          "El mismo punto para muchas parcelas. Suele ser la ubicación del centro de acopio o de la casa del productor, no de la finca.",
          "Parcelas grandes con un solo punto. Si la parcela supera 4 hectáreas, un punto no es suficiente.",
        ],
        numbered: true,
      },
      {
        heading: "Cómo organizar el levantamiento",
        paragraphs: ["Levantar cientos de parcelas parece una montaña. Lo que mejor funciona en cooperativas y centros de acopio:"],
        bullets: [
          "Empiece por los productores que más volumen entregan: cubren la mayor parte de lo que exporta.",
          "Registre siempre la superficie: decide si basta un punto o hace falta un polígono.",
          "Use un solo sistema de coordenadas (WGS 84, el de los GPS y los teléfonos) y un formato estándar.",
          "Verifique cada punto en un mapa antes de darlo por bueno: debe caer dentro de la finca.",
          "Vincule cada parcela a un productor con un código único.",
        ],
      },
      {
        heading: "Qué es GeoJSON y por qué se lo van a pedir",
        paragraphs: [
          "GeoJSON es un formato abierto para describir puntos y polígonos. Lo leen la mayoría de herramientas de mapas y es el que usan muchos compradores para revisar las parcelas de sus proveedores. Enviar coordenadas en una imagen o en una tabla sin formato obliga al comprador a copiarlas a mano, con el riesgo de errores.",
          "Terra Link guarda la geometría de cada parcela y la exporta en GeoJSON dentro del expediente del lote, junto con su versión en PDF y JSON.",
        ],
      },
      {
        heading: "La geolocalización no basta sola",
        paragraphs: [
          "Tener las parcelas bien ubicadas es el primer paso. Para que sirva al comprador, cada entrega tiene que quedar ligada a su parcela en el momento de la recepción, y cada lote a sus entregas. Si ese vínculo no existe, las coordenadas no responden a la pregunta clave: ¿de qué parcelas viene este embarque?",
        ],
      },
    ],
    midCta: "guia",
    endCta: "diagnostico",
    related: [{ label: "Guía práctica de trazabilidad", href: "/recursos/guia-trazabilidad" }, { label: "Solución para cooperativas", href: "/soluciones/cooperativas" }],
    sources: [
      { label: "Reglamento (UE) 2023/1115 consolidado (EUR-Lex)", href: "https://eur-lex.europa.eu/eli/reg/2023/1115/oj" },
      { label: "Comisión Europea: implementación de la EUDR", href: "https://green-forum.ec.europa.eu/nature-and-biodiversity/deforestation-regulation-implementation_en" },
    ],
  },
  {
    slug: "declaracion-diligencia-debida-datos-comprador",
    title: "Declaración de diligencia debida: qué datos necesita su comprador europeo",
    seoTitle: "Diligencia debida EUDR: qué datos pide su comprador europeo",
    description: "Quién presenta la declaración de diligencia debida del EUDR, qué información le pedirá al exportador ecuatoriano y cuánto tiempo debe conservarse.",
    date: "2026-10-05",
    promoDate: "2026-11-16",
    minutes: 6,
    category: "EUDR",
    keywords: ["declaración de diligencia debida EUDR", "debida diligencia EUDR", "número de referencia EUDR"],
    intro: "La declaración de diligencia debida es el documento con el que el operador europeo afirma, ante las autoridades, que el producto que coloca en el mercado cumple el EUDR. No la presenta usted, pero se construye con su información. Saber qué contiene le ayuda a entregar lo que el comprador realmente necesita.",
    sections: [
      {
        heading: "Quién la presenta",
        paragraphs: [
          "El operador: la empresa que coloca el cacao o sus derivados por primera vez en el mercado de la Unión Europea, o lo exporta desde ella. Normalmente es el importador o el fabricante. La declaración se registra en el sistema de información de la Unión Europea y genera un número de referencia que acompaña al producto.",
        ],
      },
      {
        heading: "Los tres pasos de la debida diligencia",
        paragraphs: ["Antes de declarar, el operador debe:"],
        bullets: [
          "Reunir la información: qué producto, cuánto, de qué país, de qué parcelas (geolocalización), de qué proveedor y a quién se vende, y evidencia de que no hay deforestación posterior a 2020 y de que la producción fue legal.",
          "Evaluar el riesgo de que el producto no cumpla, con criterios como la clasificación del país, la complejidad de la cadena o la calidad de la información.",
          "Mitigar el riesgo si no es despreciable: pedir información adicional, verificaciones independientes o auditorías.",
        ],
        numbered: true,
      },
      {
        heading: "Lo que le pedirá a usted",
        paragraphs: ["En la práctica, el comprador le pedirá un paquete de información por lote o por embarque:"],
        bullets: [
          "Las parcelas de origen con su geolocalización, idealmente en GeoJSON.",
          "La relación entre esas parcelas, las entregas y el lote exportado, con cantidades.",
          "Evidencia de no deforestación: por ejemplo, análisis de cobertura con su fecha.",
          "Evidencia de legalidad: tenencia de la tierra y otros requisitos del país de origen.",
          "Su propia evaluación de riesgo y las mitigaciones aplicadas, si las tiene.",
        ],
      },
      {
        heading: "Conservación: al menos cinco años",
        paragraphs: [
          "La información de la debida diligencia debe conservarse al menos cinco años. Para el exportador, esto significa que el vínculo entre parcelas, entregas y lotes de cada temporada debe poder recuperarse años después, no solo el día del embarque.",
        ],
      },
      {
        heading: "Qué cambió con la revisión de 2026",
        paragraphs: [
          "La revisión publicada por la Comisión en mayo de 2026 busca simplificar la carga: los micro y pequeños operadores primarios presentan una declaración simplificada y los operadores y comerciantes que actúan después en la cadena pueden apoyarse en los números de referencia de las declaraciones anteriores. Para el exportador ecuatoriano, la información que debe entregar sobre el origen no cambia.",
        ],
      },
      {
        heading: "Un expediente por lote",
        paragraphs: [
          "La forma más simple de responder es preparar un expediente por lote con toda esa información. Terra Link lo arma a partir de lo que su equipo registra en la operación diaria y lo exporta en PDF, JSON y GeoJSON. La evaluación final y la declaración siguen siendo responsabilidad del operador.",
        ],
      },
    ],
    midCta: "checklist",
    endCta: "demo",
    related: [{ label: "Todas las soluciones", href: "/soluciones" }, { label: "EUDR: lo esencial", href: "/eudr" }],
    sources: [
      { label: "Reglamento (UE) 2023/1115 (EUR-Lex)", href: "https://eur-lex.europa.eu/eli/reg/2023/1115/oj" },
      { label: "Comisión Europea, COM(2026) 191", href: "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A52026DC0191" },
      { label: "Comisión Europea: implementación de la EUDR", href: "https://green-forum.ec.europa.eu/nature-and-biodiversity/deforestation-regulation-implementation_en" },
    ],
  },
  {
    slug: "sistema-guia-agrocalidad-eudr",
    title: "Sistema GUIA de Agrocalidad y EUDR: qué cubre y qué falta al exportador",
    seoTitle: "Sistema GUIA de Agrocalidad y EUDR: qué cubre y qué falta",
    seoDescription: "La campaña «Mi finca, mi huella» registra fincas en el sistema GUIA. Qué aporta para el EUDR y qué sigue dependiendo del exportador y la cooperativa.",
    description: "La campaña «Mi finca, mi huella» registra productores y fincas en el sistema GUIA. Qué aporta para el EUDR y qué información sigue dependiendo del exportador y la cooperativa.",
    date: "2026-10-05",
    promoDate: "2026-11-30",
    minutes: 5,
    category: "Cooperativas",
    keywords: ["sistema GUIA Agrocalidad registro cacao", "Mi finca, mi huella", "trazabilidad cadena productiva cacao Ecuador"],
    intro: "En 2025, el Ministerio de Agricultura y Agrocalidad lanzaron la campaña «Mi finca, mi huella» para registrar a más de 100 000 productores de cacao y café en el sistema GUIA. Es un paso importante para el país. Pero conviene tener claro qué resuelve y qué sigue en manos de cada exportador y cooperativa.",
    sections: [
      {
        heading: "Qué es el registro en el sistema GUIA",
        paragraphs: [
          "Según la información publicada por la prensa nacional en septiembre y octubre de 2025, el registro es gratuito y se hace en las oficinas distritales del Ministerio y de Agrocalidad en las 24 provincias. Recoge datos del productor y de su finca:",
        ],
        bullets: [
          "Nombres y número de cédula.",
          "Rubro (cacao o café).",
          "Dirección y linderos del terreno.",
          "Mapeo georreferenciado de las áreas productivas e información sobre deforestación y uso del suelo.",
        ],
      },
      {
        heading: "Qué aporta para el EUDR",
        paragraphs: [
          "El registro ayuda en el punto de partida de la cadena: identificar a los productores y ubicar sus fincas. Es una base útil para la geolocalización que pedirá el comprador europeo y puede servir como evidencia en la evaluación de riesgo.",
        ],
      },
      {
        heading: "Qué sigue dependiendo del exportador y la cooperativa",
        paragraphs: ["El comprador no pregunta solo «¿dónde está la finca?». Pregunta «¿de qué fincas viene este lote?». Para responder hace falta lo que ocurre después de la cosecha:"],
        bullets: [
          "Vincular cada entrega a su productor y a su parcela en el momento de la recepción.",
          "Registrar de qué entregas se forma cada lote y las pérdidas en fermentación, secado y almacenamiento.",
          "Relacionar los lotes con los embarques.",
          "Ordenar la evidencia de cada eslabón y conservarla al menos cinco años.",
          "Preparar la información por lote en un formato que el comprador pueda revisar.",
        ],
      },
      {
        heading: "Atención a las fechas que circulan",
        paragraphs: [
          "Algunas notas de 2025 sobre la campaña citan el 30 de diciembre de 2025 y el 30 de junio de 2026 como fechas del EUDR. Tras la modificación de diciembre de 2025, las fechas vigentes son el 30 de diciembre de 2026 para empresas grandes y medianas y el 30 de junio de 2027 para micro y pequeñas.",
        ],
      },
      {
        heading: "Cómo combinarlo con su propio registro",
        paragraphs: [
          "Si sus productores ya están registrados en el sistema GUIA, use ese registro como referencia al levantar sus parcelas y asigne a cada productor un código único en su propio sistema. Terra Link permite registrar productores, parcelas con su geometría y entregas, y conformar lotes que conservan el vínculo con el origen.",
        ],
      },
    ],
    midCta: "guia",
    endCta: "diagnostico",
    related: [{ label: "Solución para cooperativas", href: "/soluciones/cooperativas" }, { label: "Georreferenciación: punto o polígono", href: "/blog/georreferenciacion-fincas-cacao-punto-o-poligono" }],
    sources: [
      { label: "El Diario, 9-09-2025: registro de productores de cacao y café", href: "https://www.eldiario.ec/ecuador/ecuador-registrara-a-mas-de-100-000-productores-de-cacao-y-cafe-para-cumplir-normas-de-la-union-europea-09092025/" },
      { label: "Expreso, 16-10-2025: campaña en el sistema GUIA", href: "https://www.expreso.ec/actualidad/economia/campana-para-registrar-mas-de-100-000-productores-de-cacao-y-cafe-en-el-sistema-guia-261023.html" },
      { label: "Consejo de la UE, 18-12-2025: nuevas fechas", href: "https://www.consilium.europa.eu/en/press/press-releases/2025/12/18/deforestation-council-signs-off-targeted-revision-to-simplify-and-postpone-the-regulation/" },
    ],
  },
  {
    slug: "cacao-libre-de-deforestacion-ecuador",
    title: "Cacao libre de deforestación en Ecuador: qué significa para el exportador",
    seoTitle: "Cacao libre de deforestación en Ecuador: guía al exportador",
    description: "La fecha de corte del 31 de diciembre de 2020, la evidencia de no deforestación, el riesgo estándar de Ecuador y por qué no existe un certificado EUDR oficial.",
    date: "2026-10-05",
    promoDate: "2026-12-14",
    minutes: 5,
    category: "EUDR",
    keywords: ["cacao libre de deforestación", "fecha de corte 31 diciembre 2020 deforestación", "evaluación de riesgo deforestación cacao"],
    intro: "«Libre de deforestación» se ha convertido en una exigencia de los compradores europeos. Pero ¿qué significa exactamente para un exportador ecuatoriano y cómo se demuestra? Estas son las claves.",
    sections: [
      {
        heading: "La fecha de corte: 31 de diciembre de 2020",
        paragraphs: [
          "Para el EUDR, un producto es libre de deforestación si proviene de tierras que no fueron deforestadas después del 31 de diciembre de 2020. No importa lo que pasó antes de esa fecha: importa que la parcela ya era de uso agrícola en esa fecha y que no se taló bosque después.",
        ],
      },
      {
        heading: "Cómo se demuestra",
        paragraphs: ["La evidencia más habitual combina:"],
        bullets: [
          "La geolocalización exacta de la parcela (punto o polígono según su superficie).",
          "Un análisis de cobertura que compare la parcela con imágenes o mapas de bosque de la fecha de corte.",
          "El registro de cuándo se hizo el análisis y con qué fuente.",
          "La relación entre esas parcelas y los lotes exportados.",
        ],
      },
      {
        heading: "Ecuador es riesgo estándar",
        paragraphs: [
          "La Comisión Europea clasifica a Ecuador como país de riesgo estándar. Eso no significa que el cacao ecuatoriano sea sospechoso: significa que el operador debe hacer la debida diligencia completa, sin la versión simplificada que aplica a los países de riesgo bajo.",
        ],
      },
      {
        heading: "No existe un «certificado EUDR» oficial",
        paragraphs: [
          "Es una de las búsquedas más frecuentes y una de las confusiones más caras. El reglamento no crea un certificado: el operador presenta su declaración de diligencia debida y responde por ella. Las certificaciones privadas (orgánico, comercio justo u otras) pueden aportar información útil para la evaluación de riesgo, pero no sustituyen la debida diligencia.",
          "Desconfíe de cualquier servicio que prometa «certificar» el cumplimiento del EUDR. Terra Link tampoco lo hace: organiza la información que la debida diligencia necesita.",
        ],
      },
      {
        heading: "Qué puede hacer hoy",
        paragraphs: [],
        bullets: [
          "Identificar las parcelas con riesgo: las cercanas a bosque o con cambios de uso recientes.",
          "Registrar la evidencia de cobertura de cada parcela con su fecha.",
          "Escribir los criterios con los que evalúa a sus proveedores y documentar las mitigaciones.",
          "Preparar un expediente por lote que su comprador pueda revisar.",
        ],
      },
    ],
    midCta: "checklist",
    endCta: "demo",
    related: [{ label: "EUDR: lo esencial", href: "/eudr" }, { label: "Declaración de diligencia debida", href: "/blog/declaracion-diligencia-debida-datos-comprador" }],
    sources: [
      { label: "Reglamento (UE) 2023/1115 (EUR-Lex)", href: "https://eur-lex.europa.eu/eli/reg/2023/1115/oj" },
      { label: "Comisión Europea: clasificación de países", href: "https://green-forum.ec.europa.eu/nature-and-biodiversity/deforestation-regulation-implementation/eudr-cooperation-and-partnerships/country-classification-list_en" },
    ],
  },
  {
    slug: "primer-mes-eudr-preguntas-frecuentes",
    title: "Primer mes con la EUDR: 5 preguntas de exportadores y cooperativas",
    description: "GeoJSON, lotes con varias entregas, productores sin coordenadas, certificaciones y cooperativas pequeñas: respuestas prácticas al primer mes de aplicación del EUDR.",
    date: "2027-01-06",
    draft: true,
    minutes: 5,
    category: "EUDR",
    keywords: ["EUDR cacao", "trazabilidad del cacao", "EUDR para productores de cacao"],
    intro: "El 30 de diciembre de 2026 empezó a aplicarse el EUDR para operadores grandes y medianos. Estas son las preguntas que más recibimos de exportadores y cooperativas en las primeras semanas, con respuestas prácticas.",
    sections: [
      {
        heading: "1. «Mi comprador me pidió el GeoJSON de las parcelas, ¿qué es?»",
        paragraphs: ["Es un archivo con la ubicación de sus parcelas en un formato abierto que leen las herramientas de mapas: un punto para cada parcela pequeña y un polígono para las de más de 4 hectáreas. Si sus coordenadas están en una hoja de cálculo, pueden convertirse; lo importante es que tengan suficientes decimales y que cada parcela corresponda a un productor identificado."],
      },
      {
        heading: "2. «¿Cómo demuestro qué entregas forman este lote?»",
        paragraphs: ["Registrando, al conformar el lote, qué entregas entran y con cuántos kilos, y en cada etapa de planta la cantidad antes, la cantidad después y la pérdida. Con eso el lote se puede reconstruir hasta sus parcelas. Si esa información no se registró en su momento, reconstruirla después es lento y menos confiable: conviene empezar con los lotes de esta temporada."],
      },
      {
        heading: "3. «¿Qué hago con los productores pequeños que no tienen coordenadas?»",
        paragraphs: ["Levantarlas, empezando por quienes más volumen entregan. Para parcelas de menos de 4 hectáreas basta un punto bien tomado dentro de la finca. El registro público del sistema GUIA puede servir de referencia. Mientras tanto, separe en sus lotes las entregas con parcela ubicada de las que aún no la tienen."],
      },
      {
        heading: "4. «Tengo certificación orgánica o de comercio justo, ¿ya cumplo?»",
        paragraphs: ["La certificación puede aportar información útil, pero no sustituye la debida diligencia del operador. Lo que su comprador necesita sigue siendo la geolocalización, la evidencia y la relación entre parcelas y lotes."],
      },
      {
        heading: "5. «Somos una cooperativa pequeña, ¿esto aplica a nosotros?»",
        paragraphs: ["Si vende a un exportador o directamente a un comprador europeo, le pedirán la información de origen aunque usted no presente la declaración. Para las micro y pequeñas empresas que son operadores en la Unión Europea, la fecha de aplicación es el 30 de junio de 2027, y la revisión de 2026 prevé una declaración simplificada para los micro y pequeños operadores primarios."],
      },
      {
        heading: "¿Y ahora?",
        paragraphs: ["Si quiere saber en qué punto está su operación, el diagnóstico gratuito revisa en 6 minutos su cadena, la geolocalización, la evidencia y sus herramientas, y le dice por dónde empezar."],
      },
    ],
    midCta: "guia",
    endCta: "diagnostico",
    related: [{ label: "Fechas vigentes del EUDR", href: "/blog/eudr-fechas-vigentes" }, { label: "Diagnóstico de trazabilidad", href: "/diagnostico" }],
    sources: [
      { label: "Consejo de la UE, 18-12-2025", href: "https://www.consilium.europa.eu/en/press/press-releases/2025/12/18/deforestation-council-signs-off-targeted-revision-to-simplify-and-postpone-the-regulation/" },
      { label: "Comisión Europea, COM(2026) 191", href: "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A52026DC0191" },
    ],
  },
];

/** Guías (EUDR y trazabilidad) primero; luego la serie de capacidades enlazada desde la Home y las novedades. */
export const blogPosts: BlogPost[] = [...guidePosts, ...capabilityPosts, ...novedadesPosts];

export const BLOG_CTAS: Record<BlogCta, { title: string; text: string; label: string; href: string; event: "RESOURCE_SELECTED" | "DIAGNOSIS_CTA_CLICKED" | "DEMO_CTA_CLICKED" }> = {
  checklist: { title: "Checklist de preparación EUDR", text: "Revise punto por punto qué tiene listo su operación. Gratuito.", label: "Descargar el checklist", href: "/recursos/checklist-eudr", event: "RESOURCE_SELECTED" },
  guia: { title: "Guía práctica de trazabilidad", text: "Cómo vincular entregas, lotes y embarques para responder a su comprador.", label: "Descargar la guía", href: "/recursos/guia-trazabilidad", event: "RESOURCE_SELECTED" },
  diagnostico: { title: "¿En qué punto está su operación?", text: "20 preguntas, 6 minutos, resultado inmediato por bloque.", label: "Evaluar mi trazabilidad", href: "/diagnostico", event: "DIAGNOSIS_CTA_CLICKED" },
  prueba: { title: "Pruebe Terra Link 5 días", text: "Su propia organización de demostración con datos de ejemplo de su tipo de empresa. Empieza con la evaluación de trazabilidad.", label: "Probar Terra Link 5 días", href: "/diagnostico?objetivo=demo", event: "DEMO_CTA_CLICKED" },
  demo: { title: "Véalo con uno de sus lotes", text: "30 minutos para seguir un lote como el suyo del embarque a la parcela.", label: "Solicitar una demostración", href: "/demo", event: "DEMO_CTA_CLICKED" },
};

/** Artículos publicados (los borradores quedan fuera del sitio, del sitemap y del índice). */
export function publishedPosts(): BlogPost[] {
  return blogPosts.filter((p) => !p.draft);
}
