/**
 * L02 — Landings de solución por segmento (/soluciones/[segmento]).
 * Fuente única del copy. Capacidades según la documentación raíz de Terra Link (oct-2026):
 * disponible = P0 y P1-001 a P1-015 del repositorio; «Próximamente»: EUDR-IS/TRACES y SSO; ERP por proyecto.
 */
import type { IconName } from "@/components/ui/Icon";
import type { SegmentId } from "@/lib/marketing/types";

export type SolutionPage = {
  id: SegmentId;
  label: string;
  navLabel: string;
  meta: { title: string; description: string };
  hero: { eyebrow: string; title: string; subtitle: string; proof: string };
  challenges: { title: string; items: { title: string; text: string; icon: IconName }[] };
  capabilities: { title: string; subtitle: string; items: { title: string; text: string; icon: IconName; detail?: string }[] };
  flow: { title: string; steps: { label: string; hint: string }[] };
  demo: { title: string; intro: string; steps: string[] };
  scope: { title: string; included: string[]; notIncluded: string[]; note?: string };
  faq: { q: string; a: string }[];
  finalCta: { title: string; subtitle: string };
};

export const solutionsIndex = {
  meta: {
    title: "Soluciones por tipo de organización",
    description: "Cómo se aplica Terra Link a exportadores, acopiadores y cooperativas, compradores internacionales y empresas multinacionales de la cadena del cacao.",
  },
  eyebrow: "Soluciones",
  title: "Elija su papel en la cadena del cacao",
  subtitle: "Cada organización necesita una parte distinta del recorrido. Vea qué registra, qué entrega y qué puede revisar en una demostración.",
};

export const solutions: Record<SegmentId, SolutionPage> = {
  exportadores: {
    id: "exportadores",
    label: "Exportadores y procesadores",
    navLabel: "Exportadores",
    meta: {
      title: "Trazabilidad para exportadores y procesadores de cacao",
      description: "Relacione cada lote con sus entregas, productores y parcelas, registre el procesamiento y prepare expedientes de debida diligencia en PDF, JSON y GeoJSON.",
    },
    hero: {
      eyebrow: "Exportadores y procesadores",
      title: "Exporte cacao con su origen documentado, lote por lote.",
      subtitle:
        "Relacione cada lote con las entregas, productores y parcelas que lo componen, registre su procesamiento y prepare expedientes de debida diligencia para sus compradores.",
      proof: "Recepción · fermentación · secado · almacenamiento · empaque · embarque",
    },
    challenges: {
      title: "Lo que hoy cuesta responder",
      items: [
        { icon: "clipboard", title: "Solicitudes de compradores", text: "Cada comprador pide origen y evidencia por lote, y reunir esa información lleva días de búsqueda." },
        { icon: "process", title: "Origen que se pierde en planta", text: "Al fermentar, secar y almacenar, se diluye la relación entre el lote que sale y las entregas que entraron." },
        { icon: "layers", title: "Cantidades que no cuadran", text: "Kilos recibidos, pérdidas por etapa y kilos despachados viven en registros distintos." },
      ],
    },
    capabilities: {
      title: "Cómo le ayuda Terra Link",
      subtitle: "Capacidades disponibles en la plataforma.",
      items: [
        { icon: "box", title: "Lotes con origen", text: "Conforme un lote a partir de varias entregas identificadas; cada una conserva su productor, parcela, fecha y kilos." },
        { icon: "process", title: "Procesos y balance de masa", text: "Mezclas, divisiones, fermentación, secado y mermas con el saldo actualizado en cada evento.", detail: "El sistema bloquea el doble consumo y el stock negativo. Ejemplo: 500 + 300 kg forman un lote de 800 kg; tras el secado quedan 750 kg y 50 kg de merma; al despachar 300 kg, el saldo es 450 kg." },
        { icon: "route", title: "Grafo de trazabilidad", text: "Desde el embarque hasta cada parcela, y desde una parcela hasta cada lote y comprador." },
        { icon: "ship", title: "Embarques con control previo", text: "Antes de despachar, el sistema revisa que cada lote tenga origen, geometría válida, evidencia y caso de debida diligencia." },
        { icon: "shield", title: "Riesgo y mitigación", text: "Diez categorías de riesgo con factores explicables, mitigaciones asignadas y verificaciones revisadas." },
        { icon: "clipboard", title: "Expediente de debida diligencia", text: "Avance el caso por estados, de borrador a listo, y expórtelo en PDF, JSON o GeoJSON.", detail: "Incluye entregas, productores, parcelas, etapas, riesgo, evidencia y registro de eventos." },
      ],
    },
    flow: {
      title: "El recorrido que queda registrado",
      steps: [
        { label: "Entregas", hint: "Productor, parcela, kilos y fecha" },
        { label: "Lote", hint: "Varias entregas, un origen trazable" },
        { label: "Procesamiento", hint: "Etapas con pérdidas" },
        { label: "Embarque", hint: "Destino y cantidad" },
        { label: "Expediente", hint: "PDF · JSON · GeoJSON" },
      ],
    },
    demo: {
      title: "Lo que verá en la demostración",
      intro: "Usamos datos de ejemplo identificados o, si lo prefiere, un recorrido con su propia operación.",
      steps: [
        "Partimos de un embarque y bajamos al lote que lo compone.",
        "Revisamos las entregas, productores y parcelas de ese lote.",
        "Vemos las etapas de procesamiento y el balance de cantidades.",
        "Abrimos la evaluación de riesgo, sus factores y la evidencia vinculada.",
        "Simulamos el despacho, exportamos el expediente y lo compartimos en el portal del comprador.",
      ],
    },
    scope: {
      title: "Alcance de la solución",
      included: [
        "Recepción con peso, humedad y calidad; lotes, procesos y embarques.",
        "Balance de masa que bloquea el doble consumo y el stock negativo.",
        "Importación desde Excel con vista previa y errores por fila.",
        "Evaluación de riesgo explicable, mitigación y verificación.",
        "Expediente exportable en PDF, JSON y GeoJSON.",
        "Portal del comprador y pasaporte de lote con QR para cada cliente.",
        "Simulador de preparación antes de cada despacho.",
      ],
      notIncluded: [
        "Próximamente: envío de la declaración al sistema europeo EUDR-IS/TRACES.",
        "Conectores con su ERP: por proyecto.",
        "No certifica cumplimiento EUDR: un expediente «listo» o «exportado» no es una declaración presentada.",
      ],
      note: "La evaluación final y la declaración de debida diligencia corresponden al operador.",
    },
    faq: [
      { q: "¿Puedo formar un lote con entregas de varios productores?", a: "Sí. Un lote puede recibir varias entregas, y cada una conserva su productor, su parcela, su fecha y sus kilos." },
      { q: "¿Se registran las pérdidas del procesamiento?", a: "Sí. Cada evento guarda la cantidad que entra, la que sale y la merma. El sistema rechaza mermas mayores al saldo y no permite despachar dos veces el mismo kilo." },
      { q: "¿Qué pasa si una entrega no tiene parcela validada?", a: "El lote lo muestra como origen desconocido. No se completa con supuestos, y el control previo al embarque lo señala." },
      { q: "¿En qué formatos sale el expediente?", a: "En PDF para lectura, en JSON para sistemas y en GeoJSON para revisar las parcelas en una herramienta de mapas." },
      { q: "¿Terra Link certifica el cumplimiento EUDR?", a: "No. Organiza la información que su equipo necesita para la debida diligencia; la evaluación y la declaración siguen siendo responsabilidad del operador." },
    ],
    finalCta: {
      title: "Siga uno de sus lotes desde el embarque hasta la parcela",
      subtitle: "En la demostración recorremos su caso y le mostramos qué información ya tiene y cuál falta.",
    },
  },

  cooperativas: {
    id: "cooperativas",
    label: "Acopiadores, cooperativas y asociaciones",
    navLabel: "Acopio y cooperativas",
    meta: {
      title: "Trazabilidad para acopiadores, cooperativas y asociaciones de cacao",
      description: "Centralice productores, parcelas georreferenciadas y entregas, y conforme lotes que conservan la relación con su origen.",
    },
    hero: {
      eyebrow: "Acopiadores, cooperativas y asociaciones",
      title: "Ordene el origen de sus productores desde la recepción.",
      subtitle:
        "Centralice productores, parcelas y entregas en un solo registro, georreferencie cada parcela y conforme lotes que conservan la relación con su origen.",
      proof: "Aplicaciones web offline-first · punto o polígono validado · lotes con origen",
    },
    challenges: {
      title: "Lo que hoy cuesta ordenar",
      items: [
        { icon: "file", title: "Registros en cuadernos y hojas", text: "Los datos de socios, fincas y entregas están repartidos entre cuadernos, hojas de cálculo y mensajes." },
        { icon: "pin", title: "Parcelas sin ubicación clara", text: "Muchas parcelas no tienen coordenadas o polígono, o no se sabe a qué productor pertenecen." },
        { icon: "truck", title: "Preguntas del exportador", text: "Cuando el exportador pide el origen de un lote, reconstruirlo depende de la memoria del equipo." },
      ],
    },
    capabilities: {
      title: "Cómo le ayuda Terra Link",
      subtitle: "Capacidades disponibles en la plataforma.",
      items: [
        { icon: "user", title: "Registro de productores", text: "Un registro por productor, con sus parcelas, su consentimiento y un código único dentro de su organización.", detail: "Importe sus listas desde Excel: vista previa y errores por fila antes de guardar." },
        { icon: "offline", title: "Aplicaciones web offline-first", text: "Sin instalar nada, sus técnicos registran productores, parcelas y fotos sin conexión; al reconectar se sincroniza sin duplicados." },
        { icon: "plot", title: "Parcelas georreferenciadas", text: "Punto o polígono en WGS 84, validado por una regla de superficie configurable, con versiones y mapa.", detail: "Se detectan superposiciones, polígonos abiertos y el mismo punto repetido para varias fincas." },
        { icon: "truck", title: "Recepción vinculada", text: "Cada entrega queda asociada a un productor y a una parcela, con peso, humedad, calidad y fecha." },
        { icon: "box", title: "Lotes de acopio", text: "Agrupe entregas en lotes sin perder el vínculo con cada productor y parcela." },
        { icon: "download", title: "Información para compartir", text: "Prepare expedientes exportables para el exportador o comprador que los solicite." },
      ],
    },
    flow: {
      title: "El recorrido que queda registrado",
      steps: [
        { label: "Productor", hint: "Código y datos" },
        { label: "Parcela", hint: "Punto o polígono" },
        { label: "Entrega", hint: "Kilos y fecha" },
        { label: "Lote", hint: "Entregas agrupadas" },
        { label: "Expediente", hint: "Para su comprador" },
      ],
    },
    demo: {
      title: "Lo que verá en la demostración",
      intro: "Usamos datos de ejemplo identificados o, si lo prefiere, algunos productores de su organización.",
      steps: [
        "Registramos un productor y sus parcelas.",
        "Vemos cómo se valida la geometría según la superficie.",
        "Recibimos entregas y las vinculamos a cada parcela.",
        "Conformamos un lote y revisamos de dónde viene cada kilo.",
        "Le concedemos al exportador acceso a ese lote en el portal.",
      ],
    },
    scope: {
      title: "Alcance de la solución",
      included: [
        "Registro de productores, parcelas y entregas por organización.",
        "Aplicaciones web offline-first e importación desde Excel.",
        "Validación de geometría, versiones y mapa de parcelas.",
        "Intercambio con GUIA/Agrocalidad por archivo.",
        "Acceso del exportador o comprador a sus lotes mediante el portal.",
        "Conformación de lotes con origen trazable.",
        "Exportación de expedientes en PDF, JSON y GeoJSON.",
      ],
      notIncluded: [
        "Envío de la declaración al sistema europeo: lo hace el operador (próximamente desde Terra Link).",
        "No reemplaza la visita de campo: la plataforma registra la precisión real del GPS.",
      ],
      note: "La exactitud de las coordenadas depende de cómo se levanten en campo.",
    },
    faq: [
      { q: "¿Cómo se registra una parcela?", a: "Con su superficie y su geometría: punto o polígono según la regla de superficie configurada (el reglamento europeo usa 4 hectáreas como umbral). El sistema valida la geometría y guarda la precisión del GPS." },
      { q: "¿Un productor puede tener varias parcelas?", a: "Sí. Cada parcela queda vinculada a su productor y cada entrega indica de qué parcela proviene." },
      { q: "¿Cómo comparto la información con el exportador?", a: "Le concede acceso a los lotes que le vende en el portal, con fecha de vencimiento y revocable, o le envía el expediente en PDF, JSON o GeoJSON." },
      { q: "¿Necesito internet en el campo?", a: "No. Terra Link usa aplicaciones web offline-first: el técnico trabaja sin conexión en cualquier dispositivo y los datos se sincronizan al reconectar, sin duplicados y con los conflictos visibles para resolverlos." },
    ],
    finalCta: {
      title: "Vea cómo quedaría el registro de sus productores",
      subtitle: "En la demostración partimos de su forma actual de trabajo y le mostramos el siguiente paso.",
    },
  },

  compradores: {
    id: "compradores",
    label: "Compradores internacionales",
    navLabel: "Compradores",
    meta: {
      title: "Origen, riesgo y evidencia del cacao para compradores europeos",
      description: "Reciba de sus proveedores expedientes estructurados por lote con productores, parcelas georreferenciadas, riesgo y evidencia.",
    },
    hero: {
      eyebrow: "Compradores internacionales",
      title: "Reciba el origen, el riesgo y la evidencia del cacao que compra.",
      subtitle:
        "Sus proveedores en Ecuador le entregan un expediente por lote o embarque: parcelas georreferenciadas, balance de masa, evaluación de riesgo, evidencia revisada y manifiesto con huellas, listo para su debida diligencia.",
      proof: "Ejemplo LOT-2026-00124 · 27 parcelas · PDF · JSON · GeoJSON",
    },
    challenges: {
      title: "Lo que hoy cuesta revisar",
      items: [
        { icon: "layers", title: "Formatos distintos por proveedor", text: "Cada proveedor envía la información de origen en un formato diferente y con distinto nivel de detalle." },
        { icon: "pin", title: "Geolocalización difícil de revisar", text: "Las coordenadas llegan en tablas o imágenes que no se pueden abrir en una herramienta de mapas." },
        { icon: "file", title: "Evidencia sin contexto", text: "Los documentos llegan sueltos, sin indicar a qué entrega, lote o evaluación corresponden." },
      ],
    },
    capabilities: {
      title: "Qué recibe de un proveedor que usa Terra Link",
      subtitle: "Información que su proveedor prepara en la plataforma y que usted consulta en su portal o recibe por archivo.",
      items: [
        { icon: "clipboard", title: "Expediente por lote", text: "Lote, entregas, productores y parcelas en una sola estructura, con el estado del caso de debida diligencia." },
        { icon: "plot", title: "Parcelas en GeoJSON", text: "Geometrías validadas y versionadas, listas para abrir en su sistema de información geográfica." },
        { icon: "shield", title: "Riesgo explicable", text: "Diez categorías, entre ellas deforestación, legalidad y mezcla, con factores, mitigaciones y verificaciones." },
        { icon: "globe", title: "Cobertura forestal con procedencia", text: "Proveedor, conjunto de datos, fecha y método del análisis; la ausencia de alertas no se presenta como prueba." },
        { icon: "lock", title: "Paquete inmutable", text: "Se genera desde una foto fija de los datos, con manifiesto y huellas para comprobar que no cambió." },
        { icon: "route", title: "Origen desconocido, visible", text: "Si una parte del lote no tiene origen validado, el expediente lo dice. No se completa con supuestos." },
        { icon: "users", title: "Su propio portal", text: "Entre a ver los lotes y embarques que cada proveedor le concede, con vencimiento y revocables, y descárguelos cuando los necesite." },
        { icon: "link", title: "Pasaporte con QR", text: "Cada lote lleva una referencia que puede consultar o compartir, sin datos personales de productores." },
      ],
    },
    flow: {
      title: "Cómo llega la información",
      steps: [
        { label: "Proveedor registra", hint: "Entregas, lotes y etapas" },
        { label: "Evalúa el riesgo", hint: "Factores y mitigación" },
        { label: "Le concede acceso", hint: "Portal · PDF · JSON · GeoJSON" },
        { label: "Usted revisa", hint: "En el portal o en sus herramientas" },
        { label: "Usted declara", hint: "Su debida diligencia" },
      ],
    },
    demo: {
      title: "Lo que verá en la demostración",
      intro: "Le mostramos un expediente de ejemplo desde el lado del proveedor y desde el suyo.",
      steps: [
        "Entramos al portal del comprador y abrimos un lote compartido.",
        "Cargamos las parcelas en una herramienta de mapas.",
        "Revisamos los factores de riesgo y la evidencia vinculada.",
        "Comentamos cómo pedir este formato a sus proveedores.",
      ],
    },
    scope: {
      title: "Alcance de la solución",
      included: [
        "Expedientes por lote preparados por su proveedor.",
        "Formatos abiertos: PDF, JSON y GeoJSON.",
        "Evaluación de riesgo, mitigación y evidencia revisada incluidas.",
        "Manifiesto con huellas del paquete.",
        "Portal del comprador: usted entra a ver los lotes que su proveedor le concede.",
        "Pasaporte de lote con código QR.",
      ],
      notIncluded: [
        "Próximamente: envío al sistema europeo EUDR-IS/TRACES.",
        "No sustituye su propia debida diligencia.",
        "La calidad del expediente depende de los datos que registra el proveedor.",
      ],
    },
    faq: [
      { q: "¿Necesito una cuenta en Terra Link?", a: "Para entrar al portal, sí: su proveedor le concede acceso a lotes o embarques concretos y usted los consulta y descarga. Si lo prefiere, también puede recibir el expediente por archivo." },
      { q: "¿El estado «listo» significa que la declaración está presentada?", a: "No. «Listo» o «exportado» indica que el expediente está preparado. La declaración de debida diligencia la presenta el operador en el sistema europeo." },
      { q: "¿Puedo abrir las parcelas en mi herramienta de mapas?", a: "Sí. El formato GeoJSON se abre en la mayoría de los sistemas de información geográfica." },
      { q: "¿El expediente sustituye mi debida diligencia?", a: "No. Le entrega información estructurada para su propio proceso de evaluación." },
      { q: "¿Cómo consigo que mis proveedores lo usen?", a: "Podemos presentarles la plataforma. Escríbanos desde la página de demostración e indique qué proveedores le interesan." },
    ],
    finalCta: {
      title: "Revise un expediente de ejemplo con nuestro equipo",
      subtitle: "Le mostramos qué contiene y cómo pedirlo a sus proveedores de cacao.",
    },
  },

  enterprise: {
    id: "enterprise",
    label: "Empresas multinacionales",
    navLabel: "Enterprise",
    meta: {
      title: "Trazabilidad de cacao para empresas multinacionales",
      description: "API REST documentada, datos aislados por organización, registro de auditoría y expedientes exportables para integrar la trazabilidad del cacao.",
    },
    hero: {
      eyebrow: "Empresas multinacionales",
      title: "Trazabilidad del cacao integrada con sus sistemas.",
      subtitle:
        "API REST documentada, datos aislados por organización, registro de auditoría y expedientes exportables para conectar la trazabilidad con sus procesos.",
      proof: "API REST v1 · OpenAPI · registro de auditoría de solo anexado",
    },
    challenges: {
      title: "Lo que hoy cuesta integrar",
      items: [
        { icon: "link", title: "Sistemas que no se hablan", text: "La información de origen vive fuera del ERP, del sistema de compras y de las herramientas de sostenibilidad." },
        { icon: "shield", title: "Separación de datos", text: "Cada unidad o proveedor necesita que su información quede aislada y con accesos controlados." },
        { icon: "file", title: "Trazas auditables", text: "Auditoría y cumplimiento piden saber quién registró qué y cuándo." },
      ],
    },
    capabilities: {
      title: "Cómo le ayuda Terra Link",
      subtitle: "Capacidades técnicas disponibles hoy.",
      items: [
        { icon: "code", title: "API REST documentada", text: "Endpoints versionados bajo /api/v1, descritos en OpenAPI, con autenticación por token." },
        { icon: "layers", title: "Datos aislados por organización", text: "Cada consulta se filtra por la organización del usuario autenticado; nunca por un identificador enviado por el cliente." },
        { icon: "file", title: "Registro de auditoría", text: "Eventos de la cadena guardados en un registro de solo anexado, con exportación en CSV." },
        { icon: "download", title: "Exportación estándar", text: "Expedientes en PDF, JSON y GeoJSON para sus herramientas de análisis y mapas." },
        { icon: "link", title: "Modelo de datos interoperable", text: "Eventos críticos de seguimiento (CTE) y datos clave (KDE) como base del modelo." },
        { icon: "users", title: "Doce roles y permisos", text: "Del técnico de campo al auditor: cada rol ve y hace solo lo que le corresponde dentro de su organización." },
        { icon: "globe", title: "Proveedor satelital sustituible", text: "El análisis de cobertura registra proveedor, conjunto de datos, fecha y método; se puede cambiar de proveedor sin perder la procedencia." },
      ],
    },
    flow: {
      title: "Dónde encaja en su arquitectura",
      steps: [
        { label: "Proveedores", hint: "Registran en Terra Link" },
        { label: "Terra Link", hint: "Trazabilidad y riesgo" },
        { label: "API REST", hint: "Consulta e integración" },
        { label: "Sus sistemas", hint: "ERP, compras, BI" },
      ],
    },
    demo: {
      title: "Lo que verá en la sesión técnica",
      intro: "Una sesión con su equipo de tecnología y de sostenibilidad.",
      steps: [
        "Recorremos el modelo de datos y los eventos de la cadena.",
        "Revisamos la especificación OpenAPI y la autenticación.",
        "Mostramos el aislamiento por organización y el registro de auditoría.",
        "Definimos juntos qué integración necesita y en qué orden.",
      ],
    },
    scope: {
      title: "Alcance de la solución",
      included: [
        "API REST versionada y documentada en OpenAPI.",
        "Aislamiento de datos por organización.",
        "Registro de auditoría de solo anexado y exportación CSV.",
        "Expedientes en PDF, JSON y GeoJSON.",
      ],
      notIncluded: [
        "Próximamente: inicio de sesión único (SSO) y envío a EUDR-IS/TRACES.",
        "Conectores con ERP: se definen según cada proyecto.",
      ],
      note: "Construimos integraciones a partir de necesidades comprobadas de cada proyecto.",
    },
    faq: [
      { q: "¿La API es pública?", a: "El acceso a la API se habilita dentro de un acuerdo de implementación, con credenciales por organización." },
      { q: "¿Cómo se separan los datos de cada organización?", a: "Toda entidad operativa pertenece a una organización y la API aplica ese filtro en cada consulta a partir del usuario autenticado." },
      { q: "¿Hay conectores para mi ERP?", a: "No hay conectores preconstruidos. La integración se diseña con su equipo usando la API y los formatos de exportación." },
      { q: "¿Se puede auditar quién hizo cada cambio?", a: "Sí. Los eventos se guardan en un registro de auditoría de solo anexado que puede exportarse en CSV." },
    ],
    finalCta: {
      title: "Agende una sesión técnica con su equipo",
      subtitle: "Revisamos su arquitectura y definimos el primer caso de integración.",
    },
  },
};
