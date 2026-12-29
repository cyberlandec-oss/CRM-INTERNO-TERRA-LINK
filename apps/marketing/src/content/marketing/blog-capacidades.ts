import type { BlogPost } from "./blog";

/**
 * Serie «Capacidades de Terra Link», enlazada desde la sección Capacidades de la Home.
 * Actualizada el 18-10-2026 con la documentación raíz de Terra Link (docs 05, 07, 08, 10, 11, 12, 13, 14).
 * Actualizada el 19-12-2026: asistentes de IA (MCP) y doble lectura satelital.
 * Reglas: describir lo que hace la plataforma; «próximamente» solo para SSO (sin envío a EUDR-IS/TRACES, D-58); «en piloto» para la conexión web de IA;
 * nunca «certifica» ni «garantiza cumplimiento»; paquete listo/exportado ≠ declaración oficial.
 */
const EURLEX = { label: "Reglamento (UE) 2023/1115 (EUR-Lex)", href: "https://eur-lex.europa.eu/eli/reg/2023/1115/oj" };
const EU_IS = { label: "Comisión Europea: sistema de información EUDR", href: "https://green-forum.ec.europa.eu/nature-and-biodiversity/deforestation-regulation-implementation/information-system-deforestation-regulation_en" };

export const capabilityPosts: BlogPost[] = [
  {
    slug: "trazabilidad-de-extremo-a-extremo",
    title: "Trazabilidad de extremo a extremo: del productor al comprador en Europa",
    seoTitle: "Trazabilidad de extremo a extremo del cacao, hasta Europa",
    seoDescription: "Qué eslabones deben quedar unidos, cómo funcionan los eventos críticos (CTE) y datos clave (KDE) y cómo Terra Link reconstruye la cadena del cacao.",
    description: "Qué eslabones deben quedar unidos, cómo funcionan los eventos críticos (CTE) y datos clave (KDE) y cómo Terra Link reconstruye la cadena hacia atrás y hacia adelante.",
    date: "2026-10-05",
    updated: "2026-10-18",
    minutes: 6,
    category: "Capacidades",
    keywords: ["trazabilidad del cacao", "trazabilidad de extremo a extremo", "CTE KDE trazabilidad", "software trazabilidad cacao"],
    intro: "Para un comprador europeo, «trazabilidad» significa algo concreto: tomar un embarque y llegar, sin saltos, hasta las parcelas donde se cosechó el cacao. Y hacer el camino inverso cuando aparece un problema en una finca.",
    sections: [
      {
        heading: "Los eslabones que deben quedar unidos",
        paragraphs: ["La cadena se rompe en el eslabón que no se registra. En Terra Link cada paso queda vinculado al anterior:"],
        bullets: [
          "Productor: código único dentro de su organización, con deduplicación asistida.",
          "Parcela: punto o polígono GPS con su versión vigente.",
          "Entrega y recepción: productor, parcela, peso declarado y peso real confirmado.",
          "Procesamiento: insumos consumidos, producto obtenido y merma.",
          "Lote: entradas y salidas, con su saldo.",
          "Embarque: lotes reservados y despachados, con destino y comprador.",
        ],
        numbered: true,
      },
      {
        heading: "Eventos críticos y datos clave",
        paragraphs: [
          "Cada hito físico de la cadena (cosecha, recepción, transformación, despacho) es un evento crítico de seguimiento (CTE) con sus datos clave (KDE): quién, qué, cuánto, dónde y cuándo. Los eventos no se borran ni se sobrescriben: una corrección es un nuevo registro enlazado al original, así se conserva la historia completa.",
        ],
      },
      {
        heading: "Hacia atrás y hacia adelante",
        paragraphs: [
          "Con esos vínculos, el grafo de lotes responde dos preguntas. Hacia atrás: ¿de qué parcelas y productores viene este embarque, con cuántos kilos cada uno? Hacia adelante: ¿en qué lotes y embarques terminó el cacao de esta parcela? La segunda es la que necesitará ante un hallazgo de riesgo o una auditoría.",
          "Si un vínculo falta, el sistema lo muestra como origen incompleto. Nunca completa un origen desconocido con un dato inventado.",
        ],
      },
      {
        heading: "El lote como centro",
        paragraphs: [
          "La ficha del lote reúne todo lo que importa: resumen y cantidad, origen con parcelas y productores, procesamiento con merma, inventario y calidad, evidencia, riesgo y estado del expediente, embarques y auditoría. Cada sección se muestra según los permisos de quien la consulta.",
        ],
      },
    ],
    midCta: "guia",
    endCta: "demo",
    related: [{ label: "Recepción, lotes y balance de masa", href: "/blog/gestion-de-lotes" }, { label: "Plataforma Terra Link", href: "/plataforma" }],
    sources: [EURLEX],
  },
  {
    slug: "geolocalizacion-y-parcelas",
    title: "Geolocalización y parcelas: validación, precisión y versiones",
    description: "Cómo registra Terra Link cada parcela con punto o polígono en WGS 84, qué valida, cómo trata la precisión del GPS y por qué cada cambio crea una nueva versión.",
    date: "2026-10-05",
    updated: "2026-10-18",
    minutes: 6,
    category: "Capacidades",
    keywords: ["geolocalización de parcelas cacao", "georreferenciación de fincas cacao", "GeoJSON EUDR", "polígono parcela EUDR"],
    intro: "Sin la ubicación de las parcelas no hay forma de demostrar el origen. Pero una coordenada suelta tampoco basta: debe estar ligada a un productor, tener una precisión conocida y no cambiar sin dejar rastro.",
    sections: [
      {
        heading: "Qué guarda Terra Link de cada parcela",
        paragraphs: [],
        bullets: [
          "El productor al que pertenece y la superficie declarada.",
          "La geometría en WGS 84 (GeoJSON, longitud-latitud): punto o polígono según la regla de superficie vigente.",
          "Cada muestra GPS con hora, método y precisión horizontal informada por el dispositivo.",
          "La superficie calculada geodésicamente, en hectáreas, cuando hay polígono.",
        ],
      },
      {
        heading: "Validación en cada registro",
        paragraphs: ["Antes de aceptar una geometría, el sistema revisa:"],
        bullets: [
          "Coordenadas válidas y sistema de referencia conocido (un CRS desconocido se rechaza).",
          "Polígonos cerrados, sin autointersecciones ni vacíos.",
          "Superficie calculada frente a la declarada, con tolerancia configurada.",
          "Duplicados y solapes con otras parcelas: generan revisión, no una acusación automática.",
        ],
      },
      {
        heading: "Estados claros",
        paragraphs: [
          "Cada validación termina en un estado visible: válida, con advertencia, inválida o requiere revisión, con sus motivos. Si se propone reparar una geometría, se muestra el antes y el después y lo confirma una persona con permiso.",
        ],
      },
      {
        heading: "Precisión honesta",
        paragraphs: [
          "Que una coordenada tenga muchos decimales no significa que el GPS fue preciso. Terra Link muestra cuántas muestras tienen precisión conocida, cuántas no y la peor precisión conocida. Un dato faltante nunca se reemplaza por cero ni por un promedio.",
        ],
      },
      {
        heading: "Versiones que protegen el expediente",
        paragraphs: [
          "Cambiar un polígono crea una nueva versión: la anterior se conserva. Las evaluaciones de riesgo y los análisis satelitales apuntan a la versión exacta que usaron, y un cambio marca como desactualizado el expediente que dependía de ella. Así nadie presenta un paquete con una parcela distinta de la que se analizó.",
          "Las parcelas se importan y exportan en GeoJSON y se revisan en el mapa de la ficha de parcela.",
        ],
      },
    ],
    midCta: "guia",
    endCta: "demo",
    related: [{ label: "Punto o polígono: guía práctica", href: "/blog/georreferenciacion-fincas-cacao-punto-o-poligono" }, { label: "Aplicaciones web offline-first", href: "/blog/captura-movil-sin-conexion" }],
    sources: [EURLEX, EU_IS],
  },
  {
    slug: "captura-movil-sin-conexion",
    title: "Aplicaciones web offline-first: el campo no espera a la conexión",
    seoDescription: "Cómo trabaja el técnico de campo sin internet con Terra Link: qué se guarda en el teléfono, cómo sincroniza sin duplicar y cómo se resuelven conflictos.",
    description: "Cómo trabaja el técnico de campo con las aplicaciones web offline-first de Terra Link sin internet: qué se guarda en el teléfono, cómo sincroniza sin duplicar y cómo se resuelven los conflictos.",
    date: "2026-10-18",
    minutes: 5,
    category: "Capacidades",
    keywords: ["aplicaciones web offline-first trazabilidad", "app trazabilidad cacao offline", "captura de parcelas sin internet", "georreferenciación móvil cacao"],
    intro: "Las fincas de cacao rara vez tienen buena señal. Una herramienta que solo funciona en línea obliga a anotar en papel y transcribir después, y ahí nacen los errores. Terra Link usa aplicaciones web offline-first: se abren en el navegador de cualquier teléfono, tableta o computadora, sin instalar nada, y siguen funcionando sin conexión. Las demás soluciones del mercado dependen de la señal o de apps nativas que hay que instalar y actualizar.",
    sections: [
      {
        heading: "Qué puede hacer el técnico sin conexión",
        paragraphs: [],
        bullets: [
          "Descargar sus asignaciones: solo los productores y parcelas que le tocan.",
          "Registrar o completar productores.",
          "Levantar parcelas con punto o polígono y la precisión de cada muestra.",
          "Tomar fotos y registrar entregas y evidencias de campo.",
        ],
      },
      {
        heading: "Guardado de verdad, no en memoria",
        paragraphs: [
          "Cada captura se guarda en el teléfono junto con su operación pendiente, en una sola transacción. Si la app se cierra o el teléfono se reinicia, la información sigue ahí. El botón dice «guardado en este dispositivo» y muestra cuántos pendientes hay: no promete que ya está en el servidor.",
        ],
      },
      {
        heading: "Sincronizar sin duplicar",
        paragraphs: [
          "Al volver la conexión, la app envía las operaciones en orden: productor antes que parcela, parcela antes que entrega. Cada operación tiene un identificador único, así que un reintento tras un corte no crea un productor, un peso ni un stock duplicado. Si una operación falla, las demás siguen.",
        ],
      },
      {
        heading: "Conflictos a la vista",
        paragraphs: [
          "Si alguien cambió el mismo dato en la oficina, la app no impone «el último que guarda gana» en geometrías, pesos u orígenes. Muestra el valor local, el del servidor y el motivo, y una persona autorizada resuelve con historial.",
        ],
      },
      {
        heading: "Seguridad en el teléfono",
        paragraphs: [
          "Solo se descarga lo asignado, las credenciales se guardan en almacenamiento seguro y los datos de una cuenta no aparecen si otra persona inicia sesión en el mismo teléfono. Un dispositivo revocado no puede enviar datos como autorizado.",
        ],
      },
    ],
    midCta: "guia",
    endCta: "demo",
    related: [{ label: "Geolocalización y parcelas", href: "/blog/geolocalizacion-y-parcelas" }, { label: "Solución para acopio y cooperativas", href: "/soluciones/cooperativas" }],
    sources: [],
  },
  {
    slug: "gestion-de-lotes",
    title: "Recepción, lotes y balance de masa: el origen no se pierde en la planta",
    seoTitle: "Lotes y balance de masa del cacao: el origen no se pierde",
    description: "Recepción con peso real, procesamiento con merma, inventario, reservas y balance de masa que bloquea el doble consumo y el saldo negativo.",
    date: "2026-10-05",
    updated: "2026-10-18",
    minutes: 5,
    category: "Capacidades",
    keywords: ["gestión de lotes cacao", "balance de masa cacao", "trazabilidad lotes cacao", "merma fermentación secado"],
    intro: "El origen del cacao rara vez se pierde en el campo. Se pierde en el acopio y en la planta, cuando se agrupa y transforma sin registrar qué entró, qué salió y qué se perdió.",
    sections: [
      {
        heading: "Recepción con peso real",
        paragraphs: [
          "El operador de recepción busca la entrega o al proveedor, pesa, clasifica y confirma. El peso real queda registrado junto al declarado y la recepción se vincula al origen. Confirmar dos veces la misma recepción no crea doble stock.",
        ],
      },
      {
        heading: "Procesamiento con merma",
        paragraphs: ["Un ejemplo sencillo: dos entregas de 500 kg y 300 kg forman un lote de 800 kg."],
        bullets: [
          "El proceso consume los 800 kg disponibles.",
          "Registra 750 kg de producto y 50 kg de merma.",
          "El proceso se cierra una sola vez y el grafo muestra entradas y salidas.",
        ],
      },
      {
        heading: "Balance de masa que no se puede romper",
        paragraphs: [
          "El inventario lleva entradas, pérdidas, reservas y despachos. El sistema bloquea el consumo doble y el saldo negativo, también cuando dos personas operan al mismo tiempo. Si hay que corregir, se hace con un ajuste documentado y auditado, nunca editando el pasado.",
          "Un saldo positivo no autoriza mezclar material de origen desconocido: esa regla se evalúa aparte.",
        ],
      },
      {
        heading: "Del lote al embarque",
        paragraphs: [
          "El responsable de exportación reserva el lote, revisa los controles previos (cantidad disponible, calidad, expediente y documentos) y despacha. Siguiendo el ejemplo, al despachar 300 kg el saldo queda en 450 kg y el embarque conserva el vínculo con cada entrega y parcela.",
        ],
      },
    ],
    midCta: "guia",
    endCta: "demo",
    related: [{ label: "Todas las soluciones", href: "/soluciones" }, { label: "Trazabilidad de extremo a extremo", href: "/blog/trazabilidad-de-extremo-a-extremo" }],
    sources: [],
  },
  {
    slug: "documentos-y-evidencia",
    title: "Centro de evidencia: cada documento vinculado a lo que demuestra",
    description: "Diferencia entre documento y evidencia, cómo se suben, escanean, versionan y revisan los soportes, y por qué un PDF subido no es evidencia validada.",
    date: "2026-10-05",
    updated: "2026-10-18",
    minutes: 5,
    category: "Capacidades",
    keywords: ["evidencia EUDR", "documentos trazabilidad cacao", "debida diligencia evidencia", "Evidence Center"],
    intro: "Muchas organizaciones tienen los documentos: actas de recepción, títulos, análisis de cobertura, registros de planta. El problema es que están sueltos y nadie sabe qué demuestran ni si siguen vigentes.",
    sections: [
      {
        heading: "Documento no es lo mismo que evidencia",
        paragraphs: [
          "Un documento es un archivo con tipo, titular, emisor, fecha, vencimiento y versiones. La evidencia es lo que se usa para respaldar (o contradecir) una afirmación concreta. Un PDF subido no es automáticamente evidencia validada.",
        ],
        bullets: [
          "«La parcela fue capturada en campo»: muestras GPS, técnico, fecha y fotos.",
          "«El lote tiene origen identificado»: entregas, recepción, grafo y versiones de parcelas.",
          "«Se realizó análisis ambiental»: proveedor, dataset, fecha y geometría analizada.",
          "«Una mitigación fue verificada»: acción, soporte, revisión y responsable.",
        ],
      },
      {
        heading: "Carga segura y versiones",
        paragraphs: [
          "Los archivos se guardan de forma privada, se comprueba su tipo real y su huella (checksum) y se escanean. Si el escaneo falla, el archivo queda pendiente, nunca «limpio». Una versión nueva no reemplaza la anterior ni hereda su aprobación.",
        ],
      },
      {
        heading: "Revisión por una persona autorizada",
        paragraphs: [
          "Quien aporta el soporte no es quien lo verifica. Un revisor con permiso lo acepta o rechaza con motivo y fecha. Cuando un documento vence, se revoca o cambia, los expedientes que dependían de él se marcan para revisión.",
        ],
      },
      {
        heading: "Una vista por afirmación",
        paragraphs: [
          "El centro de evidencia muestra qué pretende probar cada soporte, qué archivos usa, si hay contradicciones, quién lo revisó y qué expedientes dependen de él. La evidencia contraria no se oculta para mejorar un puntaje.",
          "La información de la debida diligencia debe conservarse al menos cinco años; tenerla vinculada desde el inicio evita reconstrucciones.",
        ],
      },
    ],
    midCta: "checklist",
    endCta: "demo",
    related: [{ label: "Qué documento va con cada dato (checklist)", href: "/recursos/checklist-eudr" }, { label: "Riesgo explicable", href: "/blog/evaluacion-de-riesgo" }],
    sources: [EURLEX],
  },
  {
    slug: "evaluacion-de-riesgo",
    title: "Riesgo explicable: causa, acción y responsable en cada lote",
    description: "Categorías de riesgo, reglas versionadas, por qué un riesgo bajo no prueba cumplimiento y cómo se mitiga y verifica en Terra Link.",
    date: "2026-10-05",
    updated: "2026-10-18",
    minutes: 6,
    category: "Capacidades",
    keywords: ["evaluación de riesgo deforestación cacao", "riesgo EUDR", "mitigación de riesgo", "riesgo explicable"],
    intro: "Un puntaje sin explicación no ayuda a nadie: ni a su equipo, que no sabe qué corregir, ni a su comprador, que no puede justificar su decisión. En Terra Link cada factor de riesgo dice qué pasa, por qué y qué hacer.",
    sections: [
      {
        heading: "Categorías que se evalúan",
        paragraphs: [],
        bullets: [
          "Deforestación y legalidad.",
          "Mezcla con material de otro origen y cadena de suministro.",
          "Credibilidad de los documentos y trazabilidad.",
          "Evasión, derechos humanos y derechos de pueblos indígenas.",
          "Calidad de los datos.",
        ],
      },
      {
        heading: "Cuatro dimensiones que no se mezclan",
        paragraphs: [
          "La severidad técnica (no evaluado, baja, media, alta, crítica), el avance de la revisión, la conclusión regulatoria y la preparación del expediente son cosas distintas. Un riesgo «bajo» no significa jurídicamente «insignificante», y si faltan datos el resultado es «no evaluado», no cero: genera una tarea para reunirlos.",
        ],
      },
      {
        heading: "Reglas versionadas y reproducibles",
        paragraphs: [
          "Cada regla tiene categoría, condición, datos que necesita, severidad, explicación, evidencia requerida, fuente y versión. La evaluación se calcula sobre una foto de productores, parcelas, entregas y lotes; si algo cambia, se crea una nueva evaluación enlazada a la anterior, nunca se sobrescribe. Un factor crítico bloquea aunque el promedio sea bueno.",
        ],
        bullets: [
          "Origen faltante: bloquea y crea la tarea de completarlo.",
          "Geometría inválida: bloquea el análisis hasta repararla.",
          "Cobertura satelital desconocida: queda «no evaluado»; sin alertas no prueba ausencia de deforestación.",
          "Documento vencido o mitigación sin verificar: bloquean el cierre de la revisión.",
        ],
      },
      {
        heading: "Mitigar y verificar",
        paragraphs: [
          "Cada acción de mitigación tiene causa, responsable, fecha, evidencia requerida y criterio de aceptación. Se aporta el soporte, otra persona lo verifica o rechaza con motivo, y después se reevalúa.",
        ],
      },
      {
        heading: "Quién decide",
        paragraphs: [
          "Ecuador está clasificado como país de riesgo estándar por la Comisión Europea, lo que implica debida diligencia completa. La conclusión final corresponde al operador y a un revisor autorizado: Terra Link respalda esa decisión con evidencia, no la reemplaza.",
        ],
      },
    ],
    midCta: "checklist",
    endCta: "demo",
    related: [{ label: "Cacao libre de deforestación", href: "/blog/cacao-libre-de-deforestacion-ecuador" }, { label: "Expediente de debida diligencia", href: "/blog/debida-diligencia-expediente" }],
    sources: [{ label: "Comisión Europea: clasificación de países", href: "https://green-forum.ec.europa.eu/nature-and-biodiversity/deforestation-regulation-implementation/eudr-cooperation-and-partnerships/country-classification-list_en" }],
  },
  {
    slug: "debida-diligencia-expediente",
    title: "Expediente de debida diligencia: de borrador a listo, sin atajos",
    description: "El ciclo del expediente en Terra Link, qué se necesita para que esté «listo», qué contiene el paquete y por qué exportarlo no es presentar la DDS.",
    date: "2026-10-05",
    updated: "2026-10-18",
    minutes: 6,
    category: "Capacidades",
    keywords: ["expediente debida diligencia", "debida diligencia EUDR", "declaración de diligencia debida", "paquete DDS"],
    intro: "Toda la trazabilidad, la evidencia y el riesgo de un lote terminan en un solo lugar: el expediente de debida diligencia. Es lo que usted entrega a su comprador para que pueda presentar su declaración.",
    sections: [
      {
        heading: "El ciclo del expediente",
        paragraphs: ["El caso avanza por estados con controles en cada paso:"],
        bullets: [
          "Borrador → recopilación de datos → evaluación de riesgo.",
          "Si hay hallazgos: mitigación; con evidencia suficiente: verificación.",
          "Listo: solo si no quedan bloqueos.",
          "Exportado: el paquete se descargó. Después se cierra internamente.",
          "Reabierto: cualquier cambio relevante (una parcela, un documento, una cantidad) lo devuelve a recopilación.",
        ],
        numbered: true,
      },
      {
        heading: "Qué exige «listo»",
        paragraphs: [
          "Todos los requisitos aplicables cubiertos, trazabilidad y cantidades consistentes, evidencia vigente, riesgo revisado y mitigaciones aceptadas. Un porcentaje alto no elimina un bloqueo.",
        ],
      },
      {
        heading: "Qué contiene el paquete",
        paragraphs: [],
        bullets: [
          "Producto, cantidades y unidades, país y periodo.",
          "Lista completa de orígenes con sus geometrías.",
          "Evidencia ambiental y legal, evaluación, mitigaciones y verificación.",
          "Auditoría y un manifiesto con versiones, huellas (hash), fecha y responsable.",
          "En PDF para leer, JSON para sistemas y GeoJSON para mapas.",
        ],
      },
      {
        heading: "Generado desde una foto inmutable",
        paragraphs: [
          "El paquete se genera desde una foto aprobada del lote, no leyendo datos que pueden cambiar durante la descarga. Un paquete exportado no se reescribe: si algo cambia, se prepara una nueva revisión.",
        ],
      },
      {
        heading: "Exportar no es presentar",
        paragraphs: [
          "«Listo» y «exportado» son estados internos. La declaración de debida diligencia (DDS) la presenta el operador en el sistema de información de la Unión Europea, con su propio acceso y responsabilidad. La conexión directa con ese sistema está en preparación y se activará solo tras probarla en el entorno de ensayo oficial.",
        ],
      },
    ],
    midCta: "checklist",
    endCta: "demo",
    related: [{ label: "Lo que recibe su comprador en Europa", href: "/blog/expediente-para-el-comprador-europeo" }, { label: "Declaración de diligencia debida: qué datos necesita su comprador", href: "/blog/declaracion-diligencia-debida-datos-comprador" }],
    sources: [EURLEX, EU_IS],
  },
  {
    slug: "expediente-para-el-comprador-europeo",
    title: "El portal del comprador: su cliente en Europa entra a ver el lote completo",
    seoTitle: "Portal del comprador europeo: el lote completo, en línea",
    description: "Cómo funciona el portal del comprador de Terra Link: qué ve el importador europeo, cómo se concede y revoca el acceso, el pasaporte con QR y qué no se expone.",
    date: "2026-10-18",
    minutes: 5,
    category: "Capacidades",
    keywords: ["portal del comprador cacao", "importador europeo cacao EUDR", "pasaporte digital cacao QR"],
    intro: "El importador europeo es quien presenta la declaración ante la Unión Europea. Para hacerlo necesita algo más que un PDF: necesita poder revisar el origen, el riesgo y la evidencia de cada lote, y cargar la información en sus sistemas.",
    sections: [
      {
        heading: "Lo que ve el comprador",
        paragraphs: ["Por cada lote compartido:"],
        bullets: [
          "Origen: país, provincia, cantón y número de parcelas.",
          "Estado de trazabilidad y cantidades.",
          "Análisis de deforestación con proveedor y fecha.",
          "Evaluación de riesgo y mitigaciones verificadas.",
          "Evidencia disponible y estado del expediente.",
          "Según su acceso: ver evidencia, ver mapa, descargar GeoJSON y descargar el reporte.",
        ],
      },
      {
        heading: "Acceso concedido, no datos públicos",
        paragraphs: [
          "El proveedor decide qué comparte, con quién, para qué y hasta cuándo. El acceso se puede revocar y cada descarga queda auditada. Compartir un lote no cambia de dueño la información ni une cadenas privadas por un código coincidente.",
          "Los datos personales de los productores y sus documentos de identidad no se exponen en vistas públicas ni en códigos QR.",
        ],
      },
      {
        heading: "Tres formas de entregar el lote",
        paragraphs: [],
        bullets: [
          "Portal del comprador: el importador entra con su cuenta y ve solo los lotes y embarques concedidos, con códigos, estados y agregados; descarga cuando tiene esa acción.",
          "Pasaporte de lote con QR: una referencia por audiencia, sin identificadores internos ni datos personales, que puede acompañar al embarque.",
          "Paquete del lote: PDF, JSON y GeoJSON con manifiesto y huellas, para cargarlo en los sistemas del comprador.",
          "GeoJSON del lote en el formato del sistema europeo. La declaración la presenta el importador: Terra Link no la envía.",
        ],
      },
      {
        heading: "Lo que no reemplaza",
        paragraphs: [
          "Ni el portal ni el pasaporte sustituyen la declaración de debida diligencia del operador. Son la forma de entregarle información completa y verificable para que pueda decidir.",
        ],
      },
    ],
    midCta: "checklist",
    endCta: "demo",
    related: [{ label: "Solución para compradores", href: "/soluciones/compradores" }, { label: "Expediente de debida diligencia", href: "/blog/debida-diligencia-expediente" }],
    sources: [EU_IS],
  },
  {
    slug: "roles-y-permisos-cadena-cacao",
    title: "Doce roles en la cadena del cacao: cada persona ve y hace lo que le corresponde",
    seoTitle: "Roles y permisos en la cadena del cacao: 12 perfiles",
    description: "Los roles de Terra Link del campo a la exportación, cómo se aíslan los datos de cada organización y por qué quien aporta una mitigación no la verifica.",
    date: "2026-10-18",
    minutes: 5,
    category: "Capacidades",
    keywords: ["roles trazabilidad cacao", "permisos plataforma EUDR", "separación de funciones debida diligencia"],
    intro: "En una cadena de cacao trabajan técnicos de campo, operadores de acopio, responsables de calidad, de trazabilidad, de cumplimiento y de exportación, además del productor y del comprador. Cada uno necesita ver cosas distintas y no debería poder hacer lo que no le corresponde.",
    sections: [
      {
        heading: "Los roles de Terra Link",
        paragraphs: [],
        bullets: [
          "Técnico de campo y productor: captura y confirmación de datos de finca, parcela y entregas.",
          "Operador de recepción y de calidad: pesaje, clasificación, análisis y liberación de calidad.",
          "Gerente de operación y responsable de trazabilidad: asignación, excepciones, procesos y grafo de lotes.",
          "Responsable EUDR y auditor: riesgo, evidencia, mitigación, expediente y auditoría dentro de su alcance.",
          "Responsable de exportación y comprador: reservas, controles previos, despacho y revisión de lo compartido.",
          "Administrador de la organización y de la plataforma: configuración, usuarios e integraciones.",
        ],
      },
      {
        heading: "Permisos que se comprueban en el servidor",
        paragraphs: [
          "El menú se arma con los permisos efectivos de cada usuario, pero la seguridad no depende de esconder botones: cada operación se autoriza en el servidor por usuario, organización, acción y recurso, también en descargas, búsquedas y mapas.",
        ],
      },
      {
        heading: "Datos aislados por organización",
        paragraphs: [
          "Cada organización ve solo sus datos. Compartir información con otra (por ejemplo, con un comprador) exige una concesión explícita, con alcance, vigencia y revocación. El administrador de la plataforma no tiene acceso implícito al contenido operativo.",
        ],
      },
      {
        heading: "Separación de funciones",
        paragraphs: [
          "Quien aporta una mitigación no la verifica, y el técnico de campo no aprueba riesgos ni expedientes. En equipos pequeños cualquier excepción requiere permiso, motivo y queda en la auditoría.",
        ],
      },
    ],
    midCta: "guia",
    endCta: "demo",
    related: [{ label: "Plataforma Terra Link", href: "/plataforma" }, { label: "Solución para empresas", href: "/soluciones/enterprise" }],
    sources: [],
  },  {
    slug: "asistentes-de-ia-claude-chatgpt-trazabilidad",
    title: "Claude y ChatGPT conectados a Terra Link: pregunte qué le falta a cada lote",
    seoTitle: "Claude y ChatGPT conectados a la trazabilidad del cacao",
    description: "Cómo funciona el conector MCP de solo lectura de Terra Link, qué puede responder su asistente de IA y qué controles protegen sus datos y los de sus productores.",
    date: "2026-12-19",
    minutes: 5,
    category: "Capacidades",
    keywords: ["asistente de IA trazabilidad", "MCP Claude ChatGPT", "inteligencia artificial cacao EUDR", "conector MCP Terra Link"],
    intro: "Revisar decenas de lotes, parcelas y expedientes para saber qué falta lleva tiempo. Ahora puede preguntárselo a su asistente de IA: Terra Link se conecta a Claude y ChatGPT mediante el Model Context Protocol (MCP), el estándar abierto con el que los asistentes usan herramientas externas.",
    sections: [
      {
        heading: "Qué le puede preguntar",
        paragraphs: ["El asistente consulta la información de su organización y responde en lenguaje natural. Algunos ejemplos:"],
        bullets: [
          "«¿Qué lotes de este mes no pueden pasar a listo y por qué?»",
          "«¿Qué parcelas no tienen análisis satelital o tienen la evidencia vencida?»",
          "«¿Qué documentos de la organización faltan para exportar?»",
          "«Prepárame un resumen de pendientes por responsable para la reunión del lunes.»",
        ],
      },
      {
        heading: "Controles que vienen de serie",
        paragraphs: [],
        bullets: [
          "Solo lectura: el asistente no crea, modifica, aprueba ni descarga archivos.",
          "Mismo alcance que su usuario: ve solo lo que usted ya puede ver; la autorización se comprueba en el servidor en cada consulta.",
          "Datos personales minimizados: productores por código, sin nombre, cédula, teléfono ni coordenadas exactas de la finca.",
          "Revocable: retire el acceso cuando quiera desde Cuenta → Asistentes de IA.",
        ],
      },
      {
        heading: "Cómo se conecta",
        paragraphs: [
          "En Claude Desktop se instala una extensión en un paso y se pega un token personal de solo lectura creado en su cuenta. Para Claude.ai y ChatGPT en la web, la conexión usa autorización en el navegador (OAuth 2.1): usted inicia sesión en Terra Link y aprueba el acceso, sin compartir su contraseña con nadie. La conexión web se habilita por organización durante el piloto.",
        ],
      },
      {
        heading: "La IA ayuda, la decisión es de su equipo",
        paragraphs: [
          "El asistente ordena información y señala faltantes; no evalúa el riesgo por usted ni concluye sobre el cumplimiento. Un expediente «listo» sigue necesitando la evidencia, las reglas vigentes y la revisión de una persona autorizada. Lo que comparta con el asistente se rige por las condiciones del proveedor de IA que usted elija.",
        ],
      },
    ],
    midCta: "diagnostico",
    endCta: "demo",
    related: [{ label: "Integraciones de Terra Link", href: "/integraciones#asistentes-ia" }, { label: "Roles y permisos", href: "/blog/roles-y-permisos-cadena-cacao" }],
    sources: [{ label: "Model Context Protocol: especificación", href: "https://modelcontextprotocol.io" }],
  },
  {
    slug: "doble-lectura-satelital-parcelas",
    title: "Doble lectura satelital: dos fuentes para cada parcela y una alerta cuando no coinciden",
    seoTitle: "Doble lectura satelital de parcelas de cacao",
    seoDescription: "Terra Link contrasta el análisis satelital del proveedor principal con uno propio sobre datos abiertos de bosque, y declara cuando la cobertura es parcial.",
    description: "Cómo Terra Link contrasta el análisis del proveedor principal con un análisis propio sobre datos abiertos de bosque, y por qué la cobertura «parcial» se dice en voz alta.",
    date: "2026-12-19",
    minutes: 5,
    category: "Capacidades",
    keywords: ["análisis satelital parcelas cacao", "deforestación EUDR satélite", "Whisp Hansen JRC", "cobertura satelital"],
    intro: "Un solo análisis satelital puede equivocarse: por la resolución, por la fecha de los datos o por cómo se dibujó la parcela. Por eso Terra Link lee cada parcela con dos fuentes y avisa cuando no coinciden.",
    sections: [
      {
        heading: "Dos lecturas de la misma parcela",
        paragraphs: [
          "La primera viene del proveedor principal, Whisp, la herramienta abierta de evaluación de riesgo de deforestación. La segunda es un análisis propio de Terra Link sobre datos abiertos de cobertura y pérdida de bosque: Hansen Global Forest Change y el mapa de bosque 2020 del Centro Común de Investigación de la Comisión Europea (JRC GFC2020).",
        ],
      },
      {
        heading: "Cuando no coinciden, revisa una persona",
        paragraphs: [
          "Si una fuente ve pérdida de bosque después de 2020 y la otra no, la parcela pasa a revisión. No se promedian resultados ni se elige el más favorable. Si las lecturas no son comparables (por ejemplo, una parcela registrada solo como punto), también se dice.",
        ],
      },
      {
        heading: "Cobertura calculada, no supuesta",
        paragraphs: ["Cada análisis guarda el conjunto de datos, su versión, la fecha, el método y la regla de borde. La cobertura se calcula con un criterio versionado:"],
        bullets: [
          "Si los datos de cambio no llegan a la fecha del análisis, el resultado es «parcial».",
          "Sin datos o sin criterio, el resultado es «no calculable», nunca «cubierto».",
          "Una persona con permiso evalúa si la evidencia es suficiente; quien encargó el análisis no la evalúa.",
        ],
      },
      {
        heading: "Lo que no dice el satélite",
        paragraphs: [
          "Ninguna lectura satelital prueba por sí sola la ausencia de deforestación ni el cumplimiento legal. Es evidencia que acompaña al expediente, junto con la geolocalización, los documentos y la evaluación de riesgo.",
        ],
      },
    ],
    midCta: "checklist",
    endCta: "demo",
    related: [{ label: "Integraciones de Terra Link", href: "/integraciones#satelite" }, { label: "Evaluación de riesgo", href: "/blog/evaluacion-de-riesgo" }],
    sources: [
      { label: "Whisp (Open Foris, FAO)", href: "https://openforis.org/solutions/whisp/" },
      { label: "Hansen Global Forest Change", href: "https://glad.earthengine.app/view/global-forest-change" },
      { label: "JRC: mapa global de bosques 2020", href: "https://forest-observatory.ec.europa.eu/" },
    ],
  },
];
