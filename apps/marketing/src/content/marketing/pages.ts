import type { IconName } from "@/components/ui/Icon";
import type { AnalyticsEventName } from "@/lib/analytics/events";

/**
 * Copy de las páginas Plataforma, EUDR, Integraciones y Nosotros.
 * Fuente: documentación raíz y repositorio de Terra Link (oct-2026). Disponible: P0 y P1-001 a P1-015
 * (portal del comprador, pasaporte QR, GUIA por archivo, simulador, perfil jurídico, histórico y alertas,
 * precio/prima, extracción asistida, indicadores). Próximamente: SSO. ERP: por proyecto. Sin envío a EUDR-IS/TRACES: la DDS la presenta el importador (D-58, 2026-12-28).
 * Nada de “certifica” ni “garantiza cumplimiento”.
 */

export type Cta = { label: string; href: string; ctaId: string; event: AnalyticsEventName; variant?: "primary" | "secondary" | "inverse" | "outline-inverse" };

export type Block =
  | { kind: "cards"; id: string; title: string; subtitle?: string; tone?: "blanco" | "marfil"; items: { id?: string; icon: IconName; title: string; text: string; detail?: string; href?: string; linkLabel?: string }[] }
  | { kind: "steps"; id: string; title: string; subtitle?: string; tone?: "blanco" | "marfil"; steps: { label: string; hint: string }[] }
  | { kind: "facts"; id: string; title: string; subtitle?: string; tone?: "blanco" | "marfil"; rows: { label: string; value: string }[]; note?: string }
  | { kind: "detail"; id: string; title: string; eyebrow?: string; tone?: "blanco" | "marfil"; icon: IconName; paragraphs: string[]; bullets?: string[]; terraLink?: string }
  | { kind: "scope"; id: string; title: string; included: string[]; notIncluded: string[]; note?: string }
  | { kind: "faq"; id: string; title: string; items: { q: string; a: string }[] }
  | { kind: "links"; id: string; title: string; items: { label: string; text: string; href: string }[] }
  | { kind: "sources"; id: string; title: string; items: { label: string; href: string }[]; note?: string }
  | { kind: "office"; id: string; title: string; text: string };

export type InfoPage = {
  id: string;
  path: string;
  label: string;
  meta: { title: string; description: string };
  hero: { eyebrow: string; title: string; subtitle: string; note?: string; ctas: Cta[]; logo?: boolean };
  blocks: Block[];
  finalCta: { title: string; subtitle: string; ctas: Cta[] };
};

const trial = (id: string, variant: Cta["variant"] = "primary"): Cta => ({ label: "Probar Terra Link 5 días", href: "/diagnostico?objetivo=demo", ctaId: `${id}_trial`, event: "DEMO_CTA_CLICKED", variant });
const demo = (id: string, label = "Solicitar una demostración", variant: Cta["variant"] = "primary", href = "/demo"): Cta => ({ label, href, ctaId: `${id}_demo`, event: "DEMO_CTA_CLICKED", variant });
const diag = (id: string, label = "Evaluar mi trazabilidad", variant: Cta["variant"] = "secondary"): Cta => ({ label, href: "/diagnostico", ctaId: `${id}_diagnosis`, event: "DIAGNOSIS_CTA_CLICKED", variant });

export const infoPages: Record<"plataforma" | "eudr" | "integraciones" | "nosotros", InfoPage> = {
  plataforma: {
    id: "plataforma",
    path: "/plataforma",
    label: "Plataforma",
    meta: {
      title: "Plataforma Terra Link: trazabilidad del cacao",
      description: "Aplicaciones offline-first, asistentes de IA, doble lectura satelital, parcelas georreferenciadas, balance de masa, evidencia y debida diligencia EUDR.",
    },
    hero: {
      eyebrow: "Plataforma Terra Link",
      title: "Toda la cadena del cacao en un solo registro, de la parcela al embarque.",
      subtitle: "Terra Link es la plataforma de trazabilidad de AGRODEVEC, pionera desde Ecuador. Conecta al técnico de campo, la báscula, la planta, el equipo de cumplimiento y el comprador en Europa sobre un mismo registro de origen, evidencia y riesgo, con inteligencia artificial, doble lectura satelital y aplicaciones que funcionan sin conexión.",
      ctas: [trial("plat_hero"), demo("plat_hero", "Solicitar una demostración guiada", "secondary")],
      note: "Pruébela usted mismo: 5 días con su propia organización de demostración y datos de ejemplo de su tipo de empresa.",
      logo: true,
    },
    blocks: [
      {
        kind: "cards", id: "vanguardia", tone: "marfil", title: "Tecnología de vanguardia, pionera desde Ecuador",
        subtitle: "Lo que distingue a Terra Link de un registro de trazabilidad: tecnologías que rara vez se encuentran juntas en una sola plataforma de la región.",
        items: [
          { icon: "eye", title: "Asistentes de IA conectados", text: "Pregunte a Claude o ChatGPT qué le falta a un lote o qué bloquea un embarque. Protocolo abierto MCP, solo lectura, con sus mismos permisos y revocable.", href: "/blog/asistentes-de-ia-claude-chatgpt-trazabilidad" },
          { icon: "globe", title: "Doble lectura satelital", text: "Proveedor principal más análisis propio sobre datos abiertos de bosque, con alerta de revisión cuando no coinciden y cobertura calculada, nunca supuesta.", href: "/blog/doble-lectura-satelital-parcelas" },
          { icon: "offline", title: "Offline-first, sin instalar nada", text: "Aplicaciones web que funcionan sin señal en cualquier dispositivo y sincronizan sin duplicar pesos ni stock.", href: "/blog/captura-movil-sin-conexion" },
          { icon: "route", title: "Origen con consentimiento", text: "Los traspasos entre organizaciones solo transfieren el origen completo cuando las dos partes lo respaldan sobre la misma huella.", href: "/blog/traspasos-de-lotes-entre-organizaciones" },
          { icon: "lock", title: "Evidencia protegida", text: "Escáner antimalware, lectores y analizadores aislados sin red, separación de funciones y auditoría inmutable.", href: "/blog/seguridad-de-datos-y-evidencia" },
          { icon: "layers", title: "Sus parcelas, en el formato que ya tiene", text: "KML, Shapefile, GeoPackage, GeoJSON o Excel, con vista previa y errores explicados fila por fila antes de guardar.", href: "/blog/importar-parcelas-kml-shapefile-excel" },
        ],
      },
      {
        kind: "cards", id: "modulos", tone: "blanco", title: "Los módulos de Terra Link",
        subtitle: "Cinco pilares: identidad, origen, cadena, evidencia y mercado. Veinte módulos en una sola plataforma.",
        items: [
          { icon: "users", title: "Productores y organizaciones", text: "Productores, cooperativas, centros de acopio y proveedores con código único, consentimiento y estado de verificación.", detail: "Importación desde Excel con vista previa y errores por fila antes de guardar." },
          { icon: "offline", title: "Aplicaciones web offline-first", text: "Sin instalar nada y en cualquier dispositivo, el técnico registra productores, parcelas, entregas y fotos sin conexión; al reconectar se sincroniza sin duplicados. Ninguna otra solución del mercado lo ofrece así.", detail: "Cada operación tiene un identificador único y los conflictos se muestran para resolverlos, nunca se sobrescriben en silencio." },
          { icon: "pin", title: "Parcelas georreferenciadas", text: "Punto o polígono en WGS 84, validado por regla configurable de superficie, con versiones de geometría y precisión GPS real. Importación desde KML/KMZ, Shapefile, GeoPackage, GeoJSON y Excel con coordenadas X/Y.", detail: "Estados VÁLIDA, ADVERTENCIA, INVÁLIDA o REVISIÓN REQUERIDA: superposiciones, polígonos abiertos o coordenadas imposibles se detectan." },
          { icon: "truck", title: "Recepción y calidad", text: "Cada entrega queda con productor, parcela, peso, humedad, calidad y fecha, registrada por quien la recibió." },
          { icon: "box", title: "Lotes y balance de masa", text: "Mezclas, divisiones, fermentación, secado y mermas con saldo actualizado en cada evento.", detail: "El sistema bloquea el doble consumo y el stock negativo: un kilo no puede salir dos veces." },
          { icon: "route", title: "Grafo de trazabilidad", text: "Desde un embarque hasta cada parcela, y desde una parcela hasta cada lote y comprador, en segundos." },
          { icon: "file", title: "Centro de evidencia", text: "Documentos privados, versionados y revisados por una persona distinta de quien los cargó.", detail: "Un documento no es evidencia hasta que se vincula al dato que respalda y alguien lo revisa." },
          { icon: "shield", title: "Centro de riesgo", text: "Diez categorías de riesgo, entre ellas deforestación, legalidad, mezcla, credibilidad documental y derechos humanos, con factores explicables.", detail: "El análisis de cobertura forestal guarda proveedor, conjunto de datos, fecha y método. La ausencia de alertas no se presenta como prueba." },
          { icon: "clipboard", title: "Debida diligencia y expediente", text: "Casos que avanzan de borrador a listo con mitigación y verificación; el paquete sale de una foto inmutable con manifiesto y huellas.", detail: "PDF para leer, JSON para sistemas y GeoJSON para mapas." },
          { icon: "ship", title: "Embarques y control previo", text: "Antes de despachar, el sistema comprueba que cada lote tenga origen, geometría válida, evidencia y caso de debida diligencia." },
          { icon: "clipboard", title: "Documentos de exportación", text: "Documentos del embarque y de la organización exportadora con versión, vigencia y revisión por una segunda persona, más una lista de verificación por rol.", detail: "Informativa: ayuda a preparar el embarque, no acredita cumplimiento." },
          { icon: "route", title: "Traspasos entre organizaciones", text: "Entregue lotes de una cooperativa a una exportadora con oferta, aceptación, control previo, salida y recepción; el ledger de ambas cuadra.", detail: "El origen completo solo viaja con el consentimiento de quien entrega y el reconocimiento de quien recibe." },
          { icon: "globe", title: "Portal del comprador", text: "El comprador europeo entra a ver los lotes y embarques que usted le concede: códigos, estados, mapa y evidencia, con vencimiento y revocables.", detail: "La descarga se identifica como vista compartida, no como declaración oficial." },
          { icon: "link", title: "Pasaporte de lote con QR", text: "Cada lote tiene una referencia pública por audiencia, sin identificadores internos ni datos personales." },
          { icon: "process", title: "Simulador de preparación", text: "Pruebe qué le falta a un lote antes de despacharlo, con las mismas reglas del control previo y sin tocar los datos reales." },
          { icon: "scale", title: "Perfil jurídico de Ecuador", text: "Requisitos legales con fuente, vigencia y versión, revisables y adoptados por su responsable." },
          { icon: "truck", title: "Precio, prima y pagos", text: "Registre el precio, la prima y los pagos informados de cada entrega, con moneda y versión, y vea indicadores comerciales por proveedor." },
          { icon: "eye", title: "Histórico y alertas", text: "Compare geometrías, análisis y periodos de cada parcela y reciba alertas cuando algo cambia." },
          { icon: "check", title: "Mi trabajo", text: "Cada rol ve sus tareas pendientes y la supervisión ve las del equipo: parcelas por validar, documentos por revisar, mitigaciones abiertas." },
          { icon: "eye", title: "Auditoría", text: "Eventos inmutables de la cadena: quién registró qué, cuándo y desde dónde. Las correcciones son registros nuevos enlazados." },
        ],
      },
      {
        kind: "steps", id: "como-funciona", tone: "marfil", title: "Cinco pilares, un solo registro",
        steps: [
          { label: "1. Identidad", hint: "Productores, organizaciones y consentimiento" },
          { label: "2. Origen", hint: "Parcelas con geometría validada" },
          { label: "3. Cadena", hint: "Entregas, lotes, procesos y embarques" },
          { label: "4. Evidencia", hint: "Documentos revisados y riesgo explicable" },
          { label: "5. Mercado", hint: "Expediente para el comprador europeo" },
        ],
      },
      {
        kind: "cards", id: "roles", tone: "blanco", title: "Doce roles, cada uno con lo suyo",
        subtitle: "Permisos por organización y por rol: cada persona ve y hace solo lo que le corresponde.",
        items: [
          { icon: "pin", title: "Campo", text: "Técnico de campo y productor: registro de parcelas, productores y entregas desde el móvil." },
          { icon: "truck", title: "Recepción y calidad", text: "Operador de recepción y operador de calidad: pesaje, humedad, calidad y lotes." },
          { icon: "route", title: "Trazabilidad", text: "Responsable de trazabilidad: lotes, procesos, balance de masa y grafo." },
          { icon: "shield", title: "Cumplimiento", text: "Responsable EUDR: riesgo, evidencia, mitigación y casos de debida diligencia." },
          { icon: "ship", title: "Exportación y comprador", text: "Responsable de exportación y comprador: embarques, control previo y expediente." },
          { icon: "eye", title: "Gobierno", text: "Super administrador, administrador de organización, gerente y auditor: configuración, supervisión y revisión en solo lectura." },
        ],
      },
      {
        kind: "cards", id: "direcciones", tone: "marfil", title: "Trazabilidad en ambas direcciones",
        items: [
          { icon: "route", title: "Hacia atrás", text: "Desde un embarque se baja a sus lotes, entregas, productores y parcelas. Es la pregunta que hará su comprador." },
          { icon: "arrow", title: "Hacia adelante", text: "Desde una parcela o un productor se sube hasta los lotes, embarques y compradores en los que participó. Útil ante una alerta o una auditoría." },
        ],
      },
      {
        kind: "facts", id: "ejemplo", tone: "blanco", title: "Un ejemplo con números",
        rows: [
          { label: "Recepción", value: "Dos entregas de 500 kg y 300 kg, cada una con su productor y su parcela." },
          { label: "Lote", value: "Se mezclan en un lote de 800 kg que conserva las dos procedencias." },
          { label: "Proceso", value: "Fermentación y secado: 750 kg de producto y 50 kg de merma registrada." },
          { label: "Despacho", value: "Se embarcan 300 kg; el saldo queda en 450 kg y no puede volver a despacharse lo ya enviado." },
        ],
        note: "Si una entrega no tiene parcela validada, el lote lo muestra como origen desconocido: no se completa con supuestos.",
      },
      {
        kind: "cards", id: "datos", tone: "marfil", title: "Sus datos, aislados y exportables",
        items: [
          { icon: "lock", title: "Aislamiento por organización", text: "Cada consulta se filtra por la organización del usuario autenticado; compartir con un comprador requiere una autorización explícita." },
          { icon: "download", title: "Formatos abiertos", text: "PDF para leer, JSON para sistemas y GeoJSON para herramientas de mapas." },
          { icon: "code", title: "API REST documentada", text: "Endpoints versionados bajo /api/v1, descritos en OpenAPI.", detail: "El acceso a la API se habilita dentro de un acuerdo de implementación." },
        ],
      },
      {
        kind: "scope", id: "alcance", title: "Lo que incluye y lo que viene",
        included: [
          "Aplicaciones web offline-first e importación desde Excel con validación.",
          "Parcelas georreferenciadas con validación, versiones y mapa.",
          "Recepción, lotes, procesos y embarques con balance de masa.",
          "Centro de evidencia, centro de riesgo y casos de debida diligencia.",
          "Expediente en PDF, JSON y GeoJSON, portal del comprador y pasaporte QR.",
          "Simulador, histórico y alertas, e intercambio con GUIA/Agrocalidad.",
          "Lista de verificación legal propia, con plantillas orientativas para Ecuador: la revisa y publica su organización; no acredita cumplimiento.",
          "GeoJSON del lote en el formato del sistema europeo, para que el importador presente su DDS.",
          "Precio, prima y pagos por entrega, indicadores de proveedores, API REST v1 y auditoría.",
          "Importación de parcelas desde GeoJSON, KML/KMZ, Shapefile, GeoPackage y Excel/CSV con coordenadas X/Y.",
          "Traspasos de lotes entre organizaciones con origen consentido y reconocido.",
          "Doble lectura satelital con alerta de discrepancia y asistentes de IA conectados en solo lectura.",
          "Documentos de exportación y de la organización con lista de verificación, y concesiones al comprador con términos separados.",
          "Prueba de autoservicio de 5 días con organización de demostración y datos de ejemplo por tipo de empresa.",
        ],
        notIncluded: [
          "No presenta la declaración (DDS) en el sistema europeo: la presenta el importador con el paquete de diligencia y el GeoJSON que entrega Terra Link.",
          "Próximamente: inicio de sesión único (SSO). Conectores ERP: por proyecto.",
          "No certifica cumplimiento EUDR: un expediente «listo» o «exportado» no es una declaración presentada.",
        ],
        note: "La evaluación final y la declaración de debida diligencia corresponden al operador. Un riesgo bajo o un certificado no prueban por sí solos el cumplimiento legal.",
      },
      {
        kind: "links", id: "por-organizacion", title: "Terra Link según su tipo de organización",
        items: [
          { label: "Todas las soluciones", text: "Explore las soluciones disponibles para la cadena del cacao.", href: "/soluciones" },
          { label: "Acopio y cooperativas", text: "Productores, parcelas y entregas ordenados desde la recepción.", href: "/soluciones/cooperativas" },
          { label: "Compradores internacionales", text: "Expedientes estructurados por lote de sus proveedores.", href: "/soluciones/compradores" },
          { label: "Empresas multinacionales", text: "API, aislamiento de datos y registro de auditoría.", href: "/soluciones/enterprise" },
        ],
      },
      {
        kind: "links", id: "como-empezar", title: "Cómo empezar",
        items: [
          { label: "Pruebe Terra Link 5 días", text: "Guía paso a paso: la evaluación, la confirmación del correo, cómo revisamos su solicitud y cómo entrar a su demo.", href: "/blog/como-solicitar-demo-terra-link" },
          { label: "Por qué Terra Link es diferente", text: "Las tecnologías que hacen de Terra Link una plataforma de nueva generación, hecha en Ecuador para Latinoamérica.", href: "/blog/terra-link-plataforma-pionera-ecuador-latam" },
          { label: "Todas las capacidades", text: "Artículos sobre cada módulo: lotes, evidencia, riesgo, expediente, portal del comprador y más.", href: "/blog#capacidades" },
        ],
      },
    ],
    finalCta: {
      title: "Véala funcionar con uno de sus lotes",
      subtitle: "En 30 minutos recorremos la plataforma con datos de ejemplo o con un caso de su operación.",
      ctas: [trial("plat_final", "inverse"), demo("plat_final", "Solicitar una demostración guiada", "outline-inverse")],
    },
  },

  eudr: {
    id: "eudr",
    path: "/eudr",
    label: "EUDR",
    meta: {
      title: "EUDR y cacao: qué pide y cómo prepararse en Ecuador",
      description: "Fechas vigentes (30-12-2026 y 30-06-2027), geolocalización, evidencia, riesgo y debida diligencia explicados para exportadores y cooperativas de cacao.",
    },
    hero: {
      eyebrow: "EUDR · Reglamento europeo de productos libres de deforestación",
      title: "EUDR: qué pide el reglamento europeo y cómo prepararse desde Ecuador.",
      subtitle: "El cacao que entra a la Unión Europea debe poder demostrar de qué parcelas viene, que no proviene de tierras deforestadas después de 2020 y que se produjo legalmente. Así se traduce en el día a día de un exportador o una cooperativa.",
      note: "Información general actualizada al 5 de octubre de 2026. No es asesoría legal.",
      ctas: [diag("eudr_hero", "Evaluar mi preparación", "primary"), { label: "Descargar el checklist EUDR", href: "/recursos/checklist-eudr", ctaId: "eudr_hero_checklist", event: "RESOURCE_SELECTED", variant: "secondary" }],
    },
    blocks: [
      {
        kind: "facts", id: "lo-esencial", tone: "blanco", title: "Lo esencial en una tabla",
        rows: [
          { label: "Norma", value: "Reglamento (UE) 2023/1115, modificado por el Reglamento (UE) 2025/2650 en diciembre de 2025." },
          { label: "Desde cuándo aplica", value: "30 de diciembre de 2026 para operadores grandes y medianos; 30 de junio de 2027 para micro y pequeñas empresas." },
          { label: "Revisión de 2026", value: "La Comisión Europea publicó su revisión de simplificación el 4 de mayo de 2026 y no propuso nuevos aplazamientos." },
          { label: "Fecha de corte", value: "31 de diciembre de 2020: el cacao no puede venir de tierras deforestadas después de esa fecha." },
          { label: "Quién declara", value: "El operador que coloca el producto en el mercado europeo, normalmente su comprador o importador, mediante una declaración de debida diligencia." },
          { label: "Qué le pedirá a usted", value: "Geolocalización de las parcelas, evidencia de no deforestación y de legalidad, y la relación entre esas parcelas y lo que exporta." },
          { label: "Clasificación de Ecuador", value: "Riesgo estándar en la lista de países de la Comisión Europea: implica debida diligencia completa. Verifique la lista vigente antes de cada temporada." },
          { label: "Conservación", value: "La información de debida diligencia se conserva al menos 5 años." },
        ],
        note: "Fuentes oficiales al final de la página.",
      },
      {
        kind: "detail", id: "geolocalizacion", tone: "marfil", icon: "pin", eyebrow: "1 · Geolocalización", title: "Saber exactamente de qué parcela viene cada entrega",
        paragraphs: [
          "La geolocalización es el dato que más piden los compradores y el que más errores tiene. Cada parcela debe tener coordenadas y, según su superficie, un polígono (el reglamento usa el umbral de 4 hectáreas).",
        ],
        bullets: [
          "Use al menos 6 decimales: con 2 o 3, el punto puede estar a cientos de metros de la finca.",
          "No use el mismo punto para varias parcelas (suele ser el centro de acopio).",
          "Registre la parcela una vez y vincule cada entrega a ella.",
        ],
        terraLink: "En Terra Link cada parcela guarda superficie y geometría en WGS 84, validada con una regla de superficie configurable y versionada. Se detectan superposiciones, polígonos abiertos y puntos repetidos; la geometría conserva su historial y la precisión real del GPS. Las parcelas salen en GeoJSON.",
      },
      {
        kind: "detail", id: "evidencia", tone: "blanco", icon: "file", eyebrow: "2 · Evidencia y documentación", title: "Documentos vinculados al dato que respaldan",
        paragraphs: [
          "Muchas organizaciones tienen los documentos, pero sueltos. La evidencia sirve cuando se puede saber a qué parcela, entrega, lote o embarque corresponde.",
        ],
        bullets: [
          "Parcela: coordenadas, tenencia y análisis de cobertura con su fecha.",
          "Entrega: comprobante de recepción y pesaje.",
          "Etapa de proceso: registro de planta.",
          "Embarque: factura y documentos de exportación.",
        ],
        terraLink: "En el centro de evidencia de Terra Link cada documento se guarda en almacenamiento privado, con versiones y revisión por una persona distinta de quien lo cargó. Un documento solo cuenta como evidencia cuando está vinculado a la parcela, entrega, lote o embarque que respalda.",
      },
      {
        kind: "detail", id: "riesgo", tone: "marfil", icon: "shield", eyebrow: "3 · Riesgo y debida diligencia", title: "Evaluar el riesgo, mitigarlo y dejar constancia",
        paragraphs: [
          "La debida diligencia tiene tres pasos: reunir la información, evaluar el riesgo y, si no es despreciable, mitigarlo. El operador decide y declara; usted le entrega la información completa y verificable.",
        ],
        bullets: [
          "Criterios de riesgo explícitos y su resultado por lote.",
          "Acciones de mitigación y verificaciones externas registradas.",
          "Un expediente por lote que su comprador pueda revisar.",
        ],
        terraLink: "Terra Link evalúa diez categorías de riesgo (deforestación, legalidad, mezcla, cadena de suministro, credibilidad documental, trazabilidad, evasión, derechos humanos, derechos indígenas y calidad de datos) con factores explicables. El caso avanza de borrador a recolección, evaluación, mitigación, verificación y listo; el expediente se genera desde una foto inmutable con manifiesto y huellas.",
      },
      {
        kind: "scope", id: "alcance", title: "Qué hace y qué no hace Terra Link frente a la EUDR",
        included: [
          "Organiza la información que su comprador necesita para la debida diligencia.",
          "Valida la geometría de las parcelas según su superficie.",
          "Mantiene el vínculo entre parcelas, entregas, lotes y embarques.",
          "Prepara expedientes exportables por lote y embarque, con control previo al despacho.",
          "Registra el análisis de cobertura forestal con su proveedor, fecha y método, y el histórico de cada parcela.",
          "Da al comprador europeo acceso a cada lote en su portal, con vencimiento y revocable.",
          "Mantiene un perfil jurídico de Ecuador versionado e intercambia datos con GUIA/Agrocalidad.",
        ],
        notIncluded: [
          "No certifica cumplimiento EUDR ni origen libre de deforestación.",
          "La declaración (DDS) la presenta el importador en el sistema europeo con el paquete y el GeoJSON; Terra Link no la presenta. Un expediente «listo» o «exportado» no es una declaración presentada.",
          "No reemplaza la visita de campo: el GPS registra su precisión real y la ausencia de alertas satelitales no prueba la ausencia de deforestación.",
          "No sustituye el análisis legal de su caso.",
        ],
        note: "No existe un “certificado EUDR” oficial: el operador presenta su declaración y responde por ella.",
      },
      {
        kind: "faq", id: "preguntas", title: "Preguntas frecuentes",
        items: [
          { q: "Si exporto desde Ecuador, ¿tengo que presentar la declaración?", a: "Normalmente no: la presenta el operador que coloca el cacao en el mercado europeo. Pero sin su información, ese operador no puede declarar, así que se la pedirá." },
          { q: "¿Habrá otra prórroga?", a: "La Comisión Europea publicó su revisión el 4 de mayo de 2026 y no propuso nuevos aplazamientos. Las fechas vigentes son el 30 de diciembre de 2026 y el 30 de junio de 2027." },
          { q: "¿Qué pasa con las parcelas sin coordenadas?", a: "Hay que levantarlas. Es la tarea más larga, por eso conviene empezar por los productores que entregan más volumen." },
          { q: "¿Una certificación como Rainforest Alliance o Fairtrade reemplaza la debida diligencia?", a: "No la reemplaza, aunque la información que ya recogen puede servir como evidencia. El operador debe hacer su propia evaluación." },
        ],
      },
      {
        kind: "sources", id: "fuentes", title: "Fuentes oficiales",
        items: [
          { label: "Reglamento (UE) 2025/2650 (EUR-Lex)", href: "https://eur-lex.europa.eu/eli/reg/2025/2650/oj" },
          { label: "Consejo de la UE: revisión y aplazamiento (18-12-2025)", href: "https://www.consilium.europa.eu/en/press/press-releases/2025/12/18/deforestation-council-signs-off-targeted-revision-to-simplify-and-postpone-the-regulation/" },
          { label: "Revisión de simplificación COM(2026) 191 (EUR-Lex)", href: "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX%3A52026DC0191" },
          { label: "Comisión Europea: implementación de la EUDR", href: "https://green-forum.ec.europa.eu/nature-and-biodiversity/deforestation-regulation-implementation_en" },
          { label: "Comisión Europea: clasificación de países", href: "https://green-forum.ec.europa.eu/nature-and-biodiversity/deforestation-regulation-implementation/eudr-cooperation-and-partnerships/country-classification-list_en" },
        ],
        note: "Revisamos esta página cuando cambian las fuentes. Última revisión: 5 de octubre de 2026.",
      },
    ],
    finalCta: {
      title: "¿Qué tan preparada está su operación?",
      subtitle: "El diagnóstico gratuito revisa en 6 minutos su cadena, la geolocalización, la evidencia y sus herramientas.",
      ctas: [diag("eudr_final", "Evaluar mi preparación", "inverse"), demo("eudr_final", "Solicitar una demostración", "outline-inverse")],
    },
  },

  integraciones: {
    id: "integraciones",
    path: "/integraciones",
    label: "Integraciones",
    meta: {
      title: "Integraciones de Terra Link: API, IA y satélite",
      description: "API REST v1 documentada en OpenAPI, asistentes de IA por MCP en solo lectura, doble lectura satelital, exportación PDF, JSON y GeoJSON y auditoría.",
    },
    hero: {
      eyebrow: "Integraciones",
      title: "Lleve la trazabilidad del cacao a sus propios sistemas.",
      subtitle: "Terra Link expone sus datos mediante una API REST documentada y formatos abiertos, para que su ERP, su herramienta de compras o su BI usen la información de origen.",
      ctas: [demo("int_hero", "Agendar una sesión técnica", "primary", "/demo?segmento=enterprise"), diag("int_hero")],
    },
    blocks: [
      {
        kind: "cards", id: "capacidades", tone: "blanco", title: "Qué está disponible hoy",
        items: [
          { icon: "code", title: "API REST v1", text: "Endpoints versionados bajo /api/v1 y descritos en OpenAPI, con autenticación por token." },
          { icon: "download", title: "Exportación estándar", text: "Expedientes en PDF, JSON y GeoJSON para análisis, sistemas y mapas." },
          { icon: "shield", title: "Aislamiento por organización", text: "Toda entidad pertenece a una organización y la API aplica ese filtro en cada consulta a partir del usuario autenticado." },
          { icon: "layers", title: "Registro de auditoría", text: "Eventos guardados en un registro de solo anexado, exportable para auditorías." },
          { icon: "link", title: "Modelo de datos interoperable", text: "Eventos críticos de seguimiento (CTE) y datos clave (KDE) como base del modelo." },
          { icon: "clipboard", title: "Importación desde Excel", text: "Productores, parcelas y entregas desde plantillas, con vista previa y errores por fila antes de guardar." },
          { icon: "users", title: "Portal del comprador", text: "Acceso del comprador a lotes y embarques concedidos, con vencimiento, revocación y descarga identificada." },
          { icon: "pin", title: "GUIA/Agrocalidad", text: "Intercambio por archivo con mapeo, conciliación y registro de cada intercambio, sin sobrescribir evidencia validada." },
          { icon: "globe", title: "Proveedor satelital sustituible", text: "El análisis de cobertura guarda proveedor, conjunto de datos, fecha y método; si el proveedor falla, el caso queda pendiente, no aprobado." },
          { icon: "eye", title: "Asistentes de IA (MCP)", text: "Claude y ChatGPT consultan su información de Terra Link en solo lectura, con los permisos de su usuario y acceso revocable." },
          { icon: "plot", title: "Archivos de mapas", text: "Parcelas desde GeoJSON, KML/KMZ, Shapefile, GeoPackage o Excel/CSV con coordenadas X/Y, con vista previa y errores antes de guardar." },
          { icon: "route", title: "Traspasos entre organizaciones", text: "Lotes que pasan de la cooperativa a la exportadora con oferta, aceptación y recepción; el origen viaja solo con consentimiento y reconocimiento." },
        ],
      },
      {
        kind: "detail", id: "asistentes-ia", tone: "marfil", icon: "eye", eyebrow: "Nuevo · Asistentes de IA", title: "Pregúntele a su asistente de IA qué le falta a cada lote",
        paragraphs: [
          "Terra Link incluye un conector basado en el Model Context Protocol (MCP), el estándar abierto con el que Claude, ChatGPT y otros asistentes se conectan a herramientas externas. Con él, su asistente consulta productores, parcelas, lotes, embarques, evidencia, riesgo y expedientes, y le responde en lenguaje natural.",
          "Sirve para preguntas como «¿qué lotes de este mes no pueden pasar a listo y por qué?», «¿qué parcelas no tienen análisis satelital?» o «prepárame un resumen de pendientes para la reunión con el comprador».",
        ],
        bullets: [
          "Solo lectura: el asistente no crea, modifica ni aprueba nada.",
          "Mismo alcance que su usuario: ve solo lo que usted ya puede ver en su organización.",
          "Datos personales minimizados: los productores se identifican por código, sin nombre, cédula, teléfono ni coordenadas exactas de la finca.",
          "Revocable en cualquier momento desde Cuenta → Asistentes de IA; la autorización y su retiro quedan en la auditoría.",
          "Claude Desktop: extensión que se instala en un paso con un token personal de solo lectura.",
          "Claude.ai y ChatGPT en la web: conexión con autorización en su navegador (OAuth 2.1), sin compartir contraseñas.",
        ],
        terraLink: "La IA ayuda a ordenar y encontrar faltantes; no decide. Un riesgo, un expediente «listo» o una conclusión regulatoria siguen requiriendo la evidencia, las reglas vigentes y la revisión de una persona autorizada.",
      },
      {
        kind: "detail", id: "satelite", tone: "blanco", icon: "globe", eyebrow: "Nuevo · Satélite", title: "Dos lecturas satelitales de cada parcela, y una alerta cuando no coinciden",
        paragraphs: [
          "El proveedor principal (Whisp, la herramienta abierta de evaluación de riesgo de deforestación) entrega su resultado para cada parcela. Terra Link añade un análisis propio sobre datos abiertos de cobertura y pérdida de bosque (Hansen Global Forest Change y JRC GFC2020) y compara ambos.",
        ],
        bullets: [
          "Si uno ve pérdida de bosque después de 2020 y el otro no, la parcela pasa a revisión humana.",
          "Cada análisis guarda conjunto de datos, versión, fecha, método y regla de borde aplicada.",
          "La cobertura se calcula con un criterio versionado: si los datos no llegan a la fecha del análisis, el resultado queda «parcial», nunca «cubierto».",
          "Una persona con permiso evalúa si la evidencia satelital es suficiente; quien encargó el análisis no lo evalúa.",
        ],
        terraLink: "Ninguna lectura satelital prueba por sí sola la ausencia de deforestación ni el cumplimiento: es evidencia que acompaña al expediente.",
      },
      {
        kind: "steps", id: "proceso", tone: "marfil", title: "Cómo trabajamos una integración",
        steps: [
          { label: "Sesión técnica", hint: "Arquitectura y caso de uso" },
          { label: "Alcance", hint: "Datos, frecuencia y responsables" },
          { label: "Credenciales", hint: "Dentro del acuerdo de implementación" },
          { label: "Pruebas", hint: "Con datos de ejemplo" },
          { label: "Producción", hint: "Monitoreo y soporte" },
        ],
      },
      {
        kind: "scope", id: "alcance", title: "Lo que incluye hoy y lo que no",
        included: [
          "API REST versionada y documentada en OpenAPI.",
          "Aislamiento de datos por organización.",
          "Registro de auditoría de solo anexado.",
          "Exportación en PDF, JSON y GeoJSON.",
          "Importación desde Excel con validación por fila.",
          "Portal del comprador e intercambio con GUIA/Agrocalidad por archivo.",
          "Conector MCP de solo lectura para asistentes de IA y extensión para Claude Desktop.",
          "Análisis satelital del proveedor principal y análisis propio sobre datos abiertos, con alerta de discrepancia.",
        ],
        notIncluded: [
          "En piloto: conexión desde Claude.ai y ChatGPT en la web; se habilita por organización.",
          "No presenta la declaración (DDS) en el sistema europeo: la presenta el importador con el paquete de diligencia y el GeoJSON que entrega Terra Link.",
          "Próximamente: inicio de sesión único (SSO).",
          "Conectores con ERP: se diseñan según cada proyecto.",
        ],
        note: "Solo mostramos integraciones que existen. Construimos las demás a partir de necesidades comprobadas de cada proyecto.",
      },
      {
        kind: "faq", id: "preguntas", title: "Preguntas frecuentes",
        items: [
          { q: "¿La API es pública?", a: "El acceso se habilita dentro de un acuerdo de implementación, con credenciales por organización." },
          { q: "¿Hay conectores para mi ERP?", a: "No hay conectores preconstruidos. La integración se diseña con su equipo usando la API y los formatos de exportación." },
          { q: "¿Terra Link envía la declaración al sistema europeo?", a: "No. La declaración la presenta el operador europeo (normalmente el importador) en su propio sistema. Terra Link le entrega el paquete de diligencia y el GeoJSON del lote en el formato del sistema europeo, o se los muestra en el portal del comprador, para que presente su declaración." },
          { q: "¿Cómo se separan los datos de cada organización?", a: "Cada entidad pertenece a una organización y la API filtra por la organización del usuario autenticado, nunca por un identificador enviado por el cliente." },
          { q: "¿Se puede auditar quién hizo cada cambio?", a: "Sí. Los eventos se guardan en un registro de auditoría de solo anexado." },
          { q: "¿El asistente de IA puede cambiar mis datos?", a: "No. El conector es de solo lectura y usa los permisos del usuario que lo autorizó. Puede revocarlo en cualquier momento desde su cuenta." },
          { q: "¿Qué datos ve el asistente de IA?", a: "Solo lo que su usuario ya puede ver, con los datos personales de productores minimizados (código en lugar de nombre, cédula o teléfono, y sin coordenadas exactas). La información viaja al asistente que usted eligió y se rige por sus condiciones de uso." },
        ],
      },
    ],
    finalCta: {
      title: "Revisemos su arquitectura",
      subtitle: "Una sesión de 45 minutos con su equipo de tecnología y de sostenibilidad para definir el primer caso de integración.",
      ctas: [demo("int_final", "Agendar una sesión técnica", "inverse", "/demo?segmento=enterprise"), { label: "Ver la solución Enterprise", href: "/soluciones/enterprise", ctaId: "int_final_enterprise", event: "CTA_CLICKED", variant: "outline-inverse" }],
    },
  },

  nosotros: {
    id: "nosotros",
    path: "/nosotros",
    label: "Nosotros",
    meta: {
      title: "Nosotros: agro fintech ecuatoriana para el campo",
      description: "AGRODEVEC es una agro fintech ecuatoriana de tecnología para el sector agrícola. Su plataforma Terra Link lleva la trazabilidad del cacao hasta Europa.",
    },
    hero: {
      eyebrow: "Nosotros",
      title: "Agro fintech ecuatoriana: tecnología de vanguardia para el campo y sus mercados.",
      subtitle: "En AGRODEVEC desarrollamos soluciones tecnológicas para el sector agrícola, con innovación en cada eslabón: del productor y la parcela a la planta, el puerto, el comprador internacional y la información comercial y financiera de la cadena.",
      ctas: [{ label: "Hablar con el equipo", href: "/contacto", ctaId: "nos_hero_contacto", event: "CTA_CLICKED", variant: "primary" }, demo("nos_hero", "Solicitar una demostración", "secondary")],
    },
    blocks: [
      {
        kind: "cards", id: "que-hacemos", tone: "blanco", title: "Qué hacemos",
        items: [
          { icon: "scale", title: "Agro + fintech", text: "Unimos trazabilidad, datos y finanzas del agro: precios, primas y pagos registrados por entrega, junto al origen y el riesgo de cada lote, para que la cadena tome mejores decisiones." },
          { icon: "globe", title: "Tecnología de vanguardia", text: "Aplicaciones web offline-first, geolocalización validada, análisis satelital, extracción asistida de documentos y APIs abiertas, diseñadas para la realidad del campo." },
          { icon: "layers", title: "Construimos Terra Link", text: "La plataforma que conecta la finca, la planta, el puerto y el comprador europeo: productores, parcelas, entregas, lotes, evidencia, riesgo y debida diligencia en un solo registro." },
          { icon: "route", title: "Empezamos por el cacao", text: "Trabajamos primero con la cadena del cacao de Ecuador, donde la presión de los mercados internacionales por demostrar el origen es inmediata." },
          { icon: "user", title: "Acompañamos la adopción", text: "Ayudamos a cada organización a ordenar su información desde la recepción hasta el embarque." },
          { icon: "process", title: "Innovación para otras cadenas", text: "Lo que construimos para el cacao se extiende a otros cultivos e industrias que necesitan demostrar origen, calidad y sostenibilidad." },
        ],
      },
      {
        kind: "cards", id: "como-trabajamos", tone: "marfil", title: "Cómo trabajamos",
        items: [
          { icon: "check", title: "Decimos lo que hacemos y lo que no", text: "Cada página indica qué está disponible y qué llega próximamente. No prometemos funciones que no existen." },
          { icon: "shield", title: "Datos que se pueden verificar", text: "Cada dato se vincula con el evento que lo respalda: quién lo registró y cuándo." },
          { icon: "offline", title: "Cerca del origen", text: "Diseñamos para la realidad del campo y de la planta en Ecuador: aplicaciones web offline-first, muchos pequeños productores y parcelas sin coordenadas previas." },
          { icon: "file", title: "Sin lenguaje de certificación", text: "Organizamos la información para la debida diligencia; la evaluación y la declaración corresponden al operador." },
        ],
      },
      {
        kind: "facts", id: "marcas", tone: "blanco", title: "AGRODEVEC y Terra Link",
        rows: [
          { label: "AGRODEVEC", value: "La empresa: agro fintech ecuatoriana que desarrolla soluciones tecnológicas de vanguardia para el sector agrícola." },
          { label: "Terra Link", value: "Su plataforma de trazabilidad, riesgo y debida diligencia, hoy enfocada en el cacao y su comprador europeo." },
        ],
      },
      { kind: "office", id: "oficina", title: "Visítenos o llámenos", text: "Atendemos a organizaciones de todo el Ecuador y a compradores internacionales." },
    ],
    finalCta: {
      title: "Conversemos sobre su operación",
      subtitle: "Cuéntenos cómo trabaja hoy y le mostramos el siguiente paso.",
      ctas: [{ label: "Hablar con el equipo", href: "/contacto", ctaId: "nos_final_contacto", event: "CTA_CLICKED", variant: "inverse" }, diag("nos_final", "Evaluar mi trazabilidad", "outline-inverse")],
    },
  },
};
