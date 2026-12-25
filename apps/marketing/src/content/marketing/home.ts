/**
 * Contenido de la Home. Fuente: H01-COPY v1.2 actualizado el 18-10-2026 con la documentación raíz de Terra Link
 * (02 Negocio y alcance, 07 RBAC, 10 GIS, 11 Offline, 12 Evidencia, 13 Riesgo y DD, 14 UX por rol, 15 Integraciones,
 * fuentes S2/S3/S4). Todo texto comercial vive aquí; los componentes no contienen copy (H01-T003, US15).
 * Reglas: sin «certifica» ni «garantiza cumplimiento»; paquete listo/exportado ≠ declaración oficial (DDS);
 * disponible = funciones cerradas en el repositorio (P0 y P1-001 a P1-015); «Próximamente»: EUDR-IS/TRACES y SSO.
 */
import type { HomeContent } from "@/lib/marketing/types";

export const home: HomeContent = {
  meta: {
    title: "Terra Link · Trazabilidad, riesgo y debida diligencia del cacao, de la finca a Europa · AGRODEVEC",
    description:
      "Productores, parcelas georreferenciadas, entregas, lotes, balance de masa, evidencia, riesgo y expedientes de debida diligencia en aplicaciones web offline-first, hechas en Ecuador para la cadena del cacao.",
    ogTitle: "Cada grano con su historia. Cada lote, listo para su comprador en Europa",
    ogDescription: "AGRODEVEC, agro fintech ecuatoriana, presenta Terra Link: trazabilidad, riesgo y debida diligencia del cacao, de la finca al comprador europeo.",
  },

  whatsNew: {
    eyebrow: "Nuevo en Terra Link",
    title: "Tres ventajas que van más allá de un registro de trazabilidad",
    subtitle: "Consulte su trazabilidad desde su asistente de IA, contraste dos fuentes satelitales y transfiera el origen con consentimiento. Disponibles hoy en Terra Link.",
    itemIds: ["dif-ia", "dif-satelite", "dif-custodia"],
    download: {
      title: "Conector de Terra Link para Claude Desktop",
      text: "Descárguelo, ábralo con Claude Desktop y pegue su token personal de solo lectura (Mi cuenta → Asistentes de IA). Al instalar, indique la dirección de Terra Link que recibió con su cuenta.",
      label: "Descargar conector (.mcpb)",
      href: "/descargas/terra-link.mcpb",
      fileName: "terra-link.mcpb",
      meta: "Versión 0.2.0 · 275 KB · 14 consultas de solo lectura",
      checksum: "SHA-256 a32aa7fcc2169d5c6f864da9a09fab2ddb0aad431081acddf1c59a310016c160",
      more: { id: "novedades-como-funciona", label: "Cómo funciona", href: "/integraciones#asistentes-ia", variant: "secondary", event: "INTEGRATION_CTA_CLICKED" },
      note: "Requiere una cuenta de Terra Link. Conexión desde Claude.ai y ChatGPT en la web: en piloto, se habilita por organización.",
    },
  },

  hero: {
    announcement: { text: "Conecte Claude o ChatGPT a su trazabilidad · descargue el conector", href: "#novedades" },
    eyebrow: "Terra Link · Trazabilidad EUDR para el cacao ecuatoriano",
    title: "Cada grano con su historia. Cada lote, listo para su comprador en Europa.",
    subtitle:
      "Origen geolocalizado, riesgo explicado y expediente de debida diligencia en una sola plataforma: de la finca al portal de su comprador, incluso sin conexión gracias a sus aplicaciones web offline-first.",
    // MKT-16: la demo de autoservicio empieza por el diagnóstico (f3 llega marcado «Ver una demostración»).
    primary: { id: "hero_trial", label: "Probar Terra Link 5 días", href: "/diagnostico?objetivo=demo", variant: "primary", event: "DEMO_CTA_CLICKED" },
    secondary: { id: "hero_demo", label: "Solicitar una demostración guiada", href: "/demo", variant: "secondary", event: "DEMO_CTA_CLICKED" },
    trustLine: "Hecha en Ecuador por AGRODEVEC, agro fintech · offline first web applications · Portal del comprador con pasaporte QR.",
    visualAlt: "Esquema que conecta productor, parcela, entrega y lote.",
  },

  problems: {
    title: "¿Puede demostrar de qué parcela salió cada kilo que exporta?",
    intro: "Cuando la información vive en cuadernos, hojas de cálculo y correos, cada pedido del comprador se convierte en un proyecto.",
    linkLabel: "Cómo lo resolvemos",
    items: [
      { id: "datos", title: "Datos fragmentados", icon: "layers", href: "#cap-campo",
        description: "Productores, parcelas y entregas registrados en lugares distintos, con códigos duplicados y formatos que no coinciden." },
      { id: "origen", title: "Origen que se pierde en el lote", icon: "route", href: "#cap-grafo",
        description: "Al mezclar, fermentar y secar, se rompe la relación entre el lote exportado y las parcelas que lo componen." },
      { id: "evidencia", title: "Evidencia sin contexto", icon: "file", href: "#cap-evidencia",
        description: "Coordenadas, títulos y verificaciones existen, pero nadie sabe qué afirmación respaldan ni si siguen vigentes." },
      { id: "regulacion", title: "Comprador europeo exigente", icon: "globe", href: "#cap-diligencia",
        description: "La EUDR obliga al importador a reunir geolocalización, riesgo y legalidad de cada lote: si usted no se la entrega, compra a otro." },
    ],
  },

  solution: {
    eyebrow: "Terra Link · La plataforma de AGRODEVEC, agro fintech",
    title: "Una sola cadena digital, del productor al comprador en Europa.",
    subtitle: "Cada registro queda vinculado al siguiente. La evidencia y el riesgo acompañan a cada eslabón, no se agregan al final.",
    flow: [
      { id: "productor", label: "Productor", hint: "Identidad y finca", icon: "user" },
      { id: "parcela", label: "Parcela", hint: "Punto o polígono GPS", icon: "plot" },
      { id: "entrega", label: "Entrega y recepción", hint: "Peso real y calidad", icon: "truck" },
      { id: "procesamiento", label: "Procesamiento", hint: "Fermentación, secado, merma", icon: "process" },
      { id: "lote", label: "Lote", hint: "Balance de masa", icon: "box" },
      { id: "evidencia", label: "Evidencia y riesgo", hint: "Respaldo de cada vínculo", icon: "shield", crossCutting: true },
      { id: "exportacion", label: "Embarque y comprador UE", hint: "Expediente por lote", icon: "ship" },
    ],
  },

  howItWorks: {
    title: "Cómo funciona",
    subtitle: "Cinco pilares que convierten la cadena del cacao en información verificable.",
    steps: [
      { step: "01", title: "Identidad", description: "Organización, productores con código único y fincas. Importe su Excel con vista previa, errores y deduplicación." },
      { step: "02", title: "Origen", description: "Parcelas con punto o polígono GPS, precisión de cada muestra, validación de la geometría y versiones. Aplicaciones web offline-first: se captura en campo sin conexión." },
      { step: "03", title: "Cadena", description: "Entregas, recepción con peso real, procesamiento con merma, lotes y balance de masa que bloquea el doble consumo." },
      { step: "04", title: "Evidencia y riesgo", description: "Documentos vinculados a lo que prueban, análisis de deforestación con su procedencia, riesgo explicable y mitigaciones verificadas." },
      { step: "05", title: "Mercado", description: "Expediente de debida diligencia por lote, embarque con controles previos y paquete en PDF, JSON y GeoJSON para su comprador." },
    ],
    cta: { id: "how_platform", label: "Explorar la plataforma", href: "/plataforma", variant: "link", event: "PLATFORM_EXPLORED" },
  },

  capabilities: {
    title: "Capacidades de la plataforma",
    subtitle: "El núcleo operativo de Terra Link, desde el campo hasta el expediente.",
    items: [
      { id: "cap-campo", title: "Productores e importación", icon: "users", href: "/plataforma#modulos", linkLabel: "Ver más",
        description: "Registro de productores y organizaciones con código único, deduplicación asistida e importación desde Excel con vista previa y errores por fila." },
      { id: "cap-geolocalizacion", title: "Parcelas y geolocalización", icon: "plot", href: "/blog/geolocalizacion-y-parcelas", linkLabel: "Ver más",
        description: "Punto o polígono en WGS 84, validación de geometría, superficie, solapes y duplicados, con versiones que conservan cada cambio. Importe sus levantamientos en GeoJSON, KML/KMZ, Shapefile, GeoPackage o Excel/CSV con coordenadas X/Y, con vista previa antes de guardar." },
      { id: "cap-offline", title: "Aplicaciones web offline-first", icon: "offline", href: "/blog/captura-movil-sin-conexion", linkLabel: "Ver más",
        description: "Sin instalar nada y en cualquier dispositivo: el técnico registra productores, parcelas, fotos y entregas sin conexión y, al reconectar, sincroniza sin duplicar y muestra los conflictos. Una ventaja que las demás soluciones del mercado no ofrecen." },
      { id: "cap-lotes", title: "Recepción, lotes y balance de masa", icon: "scale", href: "/blog/gestion-de-lotes", linkLabel: "Ver más",
        description: "Peso real en recepción, calidad básica, procesamiento con merma, inventario y reservas. El saldo nunca queda negativo ni se consume dos veces." },
      { id: "cap-grafo", title: "Trazabilidad en ambas direcciones", icon: "route", href: "/blog/trazabilidad-de-extremo-a-extremo", linkLabel: "Ver más",
        description: "Grafo de lotes basado en eventos críticos (CTE) y datos clave (KDE): del embarque a la parcela y de la parcela al embarque." },
      { id: "cap-evidencia", title: "Centro de evidencia", icon: "file", href: "/blog/documentos-y-evidencia", linkLabel: "Ver más",
        description: "Cada documento se vincula a la afirmación que respalda, con versión, vigencia, escaneo de seguridad y revisión de una persona autorizada." },
      { id: "cap-riesgo", title: "Riesgo explicable", icon: "shield", href: "/blog/evaluacion-de-riesgo", linkLabel: "Ver más",
        description: "Deforestación, legalidad, mezcla, cadena de suministro, credibilidad documental y calidad de datos: cada factor con causa, fuente y acción." },
      { id: "cap-diligencia", title: "Expediente de debida diligencia", icon: "clipboard", href: "/blog/debida-diligencia-expediente", linkLabel: "Ver más",
        description: "De borrador a listo con bloqueos visibles. Se genera desde una foto inmutable del lote y se exporta en PDF, JSON y GeoJSON." },
      { id: "cap-portal", title: "Portal del comprador y pasaporte QR", icon: "globe", href: "/blog/expediente-para-el-comprador-europeo", linkLabel: "Ver más",
        description: "Su comprador europeo entra a ver los lotes y embarques que usted le concede, con vencimiento y revocables, y cada lote tiene su pasaporte con código QR." },
      { id: "cap-satelite", title: "Doble lectura satelital", icon: "globe", href: "/integraciones#satelite", linkLabel: "Ver más",
        description: "El análisis del proveedor principal (Whisp) se contrasta con un análisis propio de cada parcela sobre datos abiertos (Hansen GFC y JRC GFC2020). Si uno ve pérdida de bosque y el otro no, la parcela pasa a revisión." },
      { id: "cap-custodia", title: "Traspasos entre organizaciones", icon: "truck", href: "/plataforma#alcance", linkLabel: "Ver más",
        description: "De la cooperativa a la exportadora con oferta, aceptación, salida y recepción. El origen solo llega completo si la emisora lo consiente y la receptora lo reconoce; lo incompleto sigue incompleto." },
      { id: "cap-ia", title: "Asistentes de IA conectados", icon: "link", href: "/integraciones#asistentes-ia", linkLabel: "Ver más",
        description: "Pregunte a Claude o ChatGPT qué lotes tienen bloqueos, qué evidencia falta o qué parcelas no tienen análisis. Conexión de solo lectura, con los mismos permisos de su usuario y revocable cuando quiera." },
    ],
  },

  segments: {
    title: "Una plataforma para cada eslabón de la cadena",
    subtitle: "Elija su tipo de organización para ver cómo Terra Link se aplica a su operación.",
    items: [
      { id: "exportadores", label: "Exportadores y procesadores", pitch: "Exporte cada lote con su origen, su riesgo y su expediente.",
        bullets: ["Reconstruya cualquier embarque hasta sus parcelas en minutos.", "Procesamiento con merma y balance de masa sin doble consumo.", "Embarques con controles previos y paquete listo para su comprador."],
        cta: { id: "segment_cta_exportadores", label: "Ver todas las soluciones", href: "/soluciones", variant: "primary", event: "CTA_CLICKED" } },
      { id: "cooperativas", label: "Acopio, cooperativas y asociaciones", pitch: "Ordene a sus productores y su recepción, también sin conexión.",
        bullets: ["Importe su padrón de productores desde Excel y depure duplicados.", "Levante parcelas en campo con aplicaciones web offline-first.", "Recepción con peso real y lotes que conservan su origen."],
        cta: { id: "segment_cta_cooperativas", label: "Ver solución para acopio y cooperativas", href: "/soluciones/cooperativas", variant: "primary", event: "CTA_CLICKED" } },
      { id: "compradores", label: "Compradores e importadores en Europa", pitch: "Reciba el origen, el riesgo y la evidencia del cacao que compra.",
        bullets: ["Expediente por lote con parcelas, mapa y GeoJSON.", "Factores de riesgo explicados y mitigaciones verificadas.", "Portal del comprador: acceso a sus lotes, con vencimiento y revocable."],
        cta: { id: "segment_cta_compradores", label: "Ver solución para compradores", href: "/soluciones/compradores", variant: "primary", event: "CTA_CLICKED" } },
      { id: "enterprise", label: "Empresas multinacionales", pitch: "Integre la trazabilidad del cacao con sus sistemas y su red de proveedores.",
        bullets: ["API REST documentada (OpenAPI) y formatos abiertos.", "Datos aislados por organización y auditoría completa.", "Portal del comprador para ver a todos sus proveedores; ERP por proyecto."],
        cta: { id: "segment_cta_enterprise", label: "Ver solución para empresas", href: "/soluciones/enterprise", variant: "primary", event: "CTA_CLICKED" } },
    ],
  },

  roles: {
    eyebrow: "Doce roles, una sola verdad",
    title: "Cada persona de la cadena ve y hace solo lo que le corresponde",
    subtitle: "El menú se arma con los permisos de cada usuario. El lote es el centro de la navegación y cada alerta dice qué pasa, por qué y quién debe actuar.",
    groups: [
      { id: "campo", label: "Campo y finca", icon: "pin", roles: [
        { name: "Técnico de campo", does: "Captura productores, parcelas, GPS, fotos y entregas, con o sin conexión." },
        { name: "Productor", does: "Consulta su finca, sus parcelas y sus entregas, y confirma sus datos." },
      ] },
      { id: "acopio", label: "Acopio y planta", icon: "truck", roles: [
        { name: "Operador de recepción", does: "Pesa, clasifica, vincula el origen y confirma la recepción." },
        { name: "Operador de calidad", does: "Registra muestras y análisis, libera o rechaza por calidad." },
      ] },
      { id: "operacion", label: "Operación", icon: "route", roles: [
        { name: "Gerente de operación", does: "Asigna trabajo y resuelve excepciones de entregas, inventario y lotes." },
        { name: "Responsable de trazabilidad", does: "Investiga origen y destino, registra procesos y corrige vínculos con historial." },
      ] },
      { id: "cumplimiento", label: "Cumplimiento", icon: "shield", roles: [
        { name: "Responsable EUDR", does: "Evalúa riesgo, asigna y verifica mitigaciones, y prepara el expediente." },
        { name: "Auditor", does: "Reconstruye eventos, versiones y evidencia dentro del alcance concedido." },
      ] },
      { id: "mercado", label: "Exportación y comprador", icon: "ship", roles: [
        { name: "Responsable de exportación", does: "Reserva lotes, revisa controles previos y despacha embarques." },
        { name: "Comprador", does: "Revisa lotes, mapas y expedientes que su proveedor le comparte." },
      ] },
      { id: "admin", label: "Administración", icon: "lock", roles: [
        { name: "Administrador de la organización", does: "Configura centros, catálogos, usuarios, permisos e importaciones." },
        { name: "Administrador de plataforma", does: "Gestiona organizaciones e integraciones, sin acceso implícito a sus datos." },
      ] },
    ],
    note: "Quien aporta una mitigación no la verifica: la separación de funciones queda registrada en la auditoría.",
  },

  traceability: {
    title: "Reconstruya la cadena en ambas direcciones",
    subtitle: "Parta de un lote o de un productor y recorra cada vínculo registrado, con sus cantidades.",
    nodes: ["Productor", "Parcela", "Entrega", "Procesamiento", "Lote", "Embarque"],
    exampleLabel: "Ejemplo ilustrativo",
    states: {
      backward: { label: "Hacia atrás", hint: "Backward traceability", title: "Desde el embarque hasta el origen",
        text: "Elija un embarque e identifique los lotes, entregas, parcelas y productores que lo componen, con los kilos de cada uno.",
        example: "Embarque EMB-031 · 300 kg → Lote L-0142 (750 kg tras 50 kg de merma) → entregas de 500 y 300 kg → 2 parcelas → 2 productores" },
      forward: { label: "Hacia adelante", hint: "Forward traceability", title: "Desde la parcela hasta cada envío",
        text: "Elija un productor o una parcela y vea en qué lotes y embarques terminó su cacao. Clave ante un hallazgo de riesgo.",
        example: "Parcela PA-0381 → 4 entregas → 2 lotes → 1 embarque · saldo disponible 450 kg" },
    },
  },

  eudr: {
    eyebrow: "EUDR y debida diligencia",
    title: "Del dato de campo al expediente que revisa su comprador",
    intro:
      "El Reglamento europeo de productos libres de deforestación (EUDR) exige geolocalización de cada parcela, evidencia de no deforestación después de 2020 y de producción legal, y una evaluación de riesgo. Terra Link convierte esa exigencia en trabajo concreto, con responsables y fechas.",
    items: [
      { id: "geolocalizacion", title: "Geolocalización validada", icon: "pin", href: "/eudr#geolocalizacion", analyticsEvent: "EUDR_CONTENT_EXPLORED",
        description: "Parcelas en GeoJSON (WGS 84) con validación de geometría, precisión GPS conocida y versiones. Un cambio de polígono reabre la revisión." },
      { id: "evidencia", title: "Evidencia con procedencia", icon: "file", href: "/eudr#evidencia", analyticsEvent: "EUDR_CONTENT_EXPLORED",
        description: "Análisis de deforestación con proveedor, fecha y cobertura; documentos con vigencia y revisor. Sin cobertura, el resultado queda pendiente, no «limpio»." },
      { id: "riesgo", title: "Riesgo, mitigación y expediente", icon: "shield", href: "/eudr#riesgo", analyticsEvent: "EUDR_CONTENT_EXPLORED",
        description: "Factores explicados por categoría, mitigaciones verificadas por otra persona y un expediente que solo pasa a «listo» si no quedan bloqueos." },
    ],
    lifecycle: [
      { label: "Borrador", hint: "Se abre el caso" },
      { label: "Recopilación", hint: "Origen y evidencia" },
      { label: "Evaluación", hint: "Riesgo explicable" },
      { label: "Mitigación", hint: "Acciones verificadas" },
      { label: "Listo", hint: "Sin bloqueos" },
      { label: "Exportado", hint: "Paquete descargado" },
    ],
    lifecycleNote: "«Listo» y «exportado» son estados internos de preparación. La declaración oficial (DDS) la presenta el operador ante el sistema de la UE.",
    cta: { id: "eudr_diagnosis", label: "Evaluar mi preparación", href: "/diagnostico", variant: "primary", event: "DIAGNOSIS_CTA_CLICKED" },
    disclaimer:
      "Terra Link organiza y respalda la información para la debida diligencia. No certifica cumplimiento EUDR ni sustituye la evaluación del operador: un riesgo bajo o un certificado no prueban por sí solos el cumplimiento legal.",
  },

  buyer: {
    eyebrow: "Para el comprador en Europa",
    title: "Su comprador no recibe un PDF suelto: entra a ver el lote completo",
    subtitle: "El expediente se genera desde una foto inmutable del lote, con las versiones de cada parcela, evidencia y evaluación. Si algo cambia, se prepara una nueva revisión; el paquete anterior no se reescribe.",
    lot: {
      code: "LOT-2026-00124",
      caption: "Vista ilustrativa del lote en el portal del comprador",
      rows: [
        { label: "Origen", value: "Ecuador · Los Ríos · Quevedo" },
        { label: "Parcelas", value: "27 · GeoJSON validado", tone: "ok" },
        { label: "Trazabilidad", value: "Completa · 18.400 kg", tone: "ok" },
        { label: "Deforestación", value: "Análisis realizado · proveedor y fecha", tone: "ok" },
        { label: "Riesgo", value: "Evaluación disponible · 2 mitigaciones verificadas", tone: "info" },
        { label: "Evidencia", value: "34 soportes vigentes", tone: "ok" },
        { label: "Debida diligencia", value: "Paquete listo", tone: "ok" },
      ],
      actions: ["Ver evidencia", "Ver mapa", "Pasaporte QR", "Descargar GeoJSON"],
    },
    points: [
      "Lista completa de orígenes con sus geometrías, cantidades y periodo.",
      "Factores de riesgo con causa, fuente y mitigación aplicada.",
      "Manifiesto con versiones, huellas (hash), fecha y responsable.",
      "Portal del comprador: acceso concedido a lotes y embarques concretos, con vencimiento y revocable.",
      "Pasaporte de lote con código QR, sin datos personales de productores.",
    ],
    cta: { id: "buyer_cta", label: "Ver solución para compradores", href: "/soluciones/compradores", variant: "secondary", event: "CTA_CLICKED" },
    disclaimer: "Datos de ejemplo. El comprador solo ve lo que su proveedor le comparte; nunca datos personales de productores sin autorización.",
  },

  differentiators: {
    title: "Por qué Terra Link",
    subtitle: "No competimos por ser la plataforma más grande: conectamos lo que la cadena ecuatoriana necesita y lo hacemos utilizable.",
    items: [
      { id: "dif-ecuador", title: "Hecha en Ecuador, para el cacao", icon: "pin", description: "Términos locales, español primero y el recorrido real de la finca, el acopio y la planta ecuatorianos." },
      { id: "dif-offline", title: "Offline-first, sin instalar nada", icon: "offline", description: "Aplicaciones web offline-first: funcionan en el navegador de cualquier dispositivo, sin conexión, y sincronizan sin duplicar pesos ni stock. Las demás soluciones dependen de la señal o de apps que hay que instalar." },
      { id: "dif-explicable", title: "Riesgo que se explica", icon: "eye", description: "Cada alerta dice qué pasa, por qué, qué evidencia falta y quién debe actuar. Nada de puntajes de caja negra." },
      { id: "dif-integra", title: "Interoperable", icon: "link", description: "API documentada, GeoJSON y formatos abiertos, e intercambio con GUIA/Agrocalidad. Sus datos no quedan atrapados." },
      { id: "dif-honesta", title: "Sin atajos", icon: "check", description: "Un origen desconocido sigue siendo desconocido y «sin alertas» no significa «sin deforestación». Lo que falta se convierte en tarea." },
      { id: "dif-precio", title: "Precio publicado", icon: "scale", description: "Planes según productores, parcelas y usuarios, accesibles para cooperativas y exportadores medianos." },
      { id: "dif-ia", title: "Su trazabilidad, en su asistente de IA", icon: "link", description: "Conecte Claude o ChatGPT a Terra Link con el protocolo abierto MCP: consulte faltantes, bloqueos y pendientes en lenguaje natural. Solo lectura, con su mismo alcance, datos personales minimizados y acceso revocable. La IA ayuda a ordenar; la decisión sigue siendo de su equipo." },
      { id: "dif-satelite", title: "Dos fuentes satelitales, sin «cubierto» inventado", icon: "globe", description: "Proveedor principal más análisis propio sobre datos abiertos, con alerta cuando no coinciden. La cobertura se calcula con un criterio versionado: si los datos no alcanzan la fecha del análisis, queda parcial." },
      { id: "dif-custodia", title: "El origen viaja con consentimiento", icon: "route", description: "Cuando un lote pasa de una organización a otra, el origen completo solo se transfiere con el consentimiento de quien entrega y el reconocimiento de quien recibe, con huella verificable." },
    ],
  },

  integrations: {
    title: "Conecte la trazabilidad con sus sistemas",
    intro: "Primero importación y exportación explícitas; luego integración por API donde exista un canal. Sin logos de integraciones que no existen.",
    items: [
      { id: "api", text: "API REST documentada (OpenAPI) para integrar datos de trazabilidad", icon: "code" },
      { id: "excel", text: "Importación desde Excel con mapeo, vista previa y errores por fila", icon: "layers" },
      { id: "exportacion", text: "Expedientes en PDF, JSON y GeoJSON con manifiesto de versiones", icon: "download" },
      { id: "ia", text: "Asistentes de IA (Claude y ChatGPT) conectados por MCP, de solo lectura y revocables", icon: "eye" },
      { id: "oficial", text: "Intercambio con GUIA/Agrocalidad por archivo; ERP por proyecto y envío a EUDR-IS próximamente", icon: "link" },
    ],
    cta: { id: "integrations_cta", label: "Conocer integraciones", href: "/integraciones", variant: "link", event: "INTEGRATION_CTA_CLICKED" },
  },

  resources: {
    title: "Recursos para empezar",
    subtitle: "Material práctico para revisar en qué punto está su operación.",
    items: [
      { id: "checklist-eudr", tag: "Checklist", title: "Checklist de preparación EUDR", icon: "clipboard",
        description: "Revise punto por punto qué información de origen, evidencia y riesgo tiene organizada y qué le falta.",
        cta: { id: "resource_checklist_eudr", label: "Descargar checklist", href: "/recursos/checklist-eudr", variant: "secondary", event: "RESOURCE_SELECTED" } },
      { id: "guia-trazabilidad", tag: "Guía", title: "Guía práctica de trazabilidad", icon: "route",
        description: "Pasos concretos para organizar productores, parcelas, entregas y lotes en una cadena trazable.",
        cta: { id: "resource_guia_trazabilidad", label: "Descargar guía", href: "/recursos/guia-trazabilidad", variant: "secondary", event: "RESOURCE_SELECTED" } },
    ],
    all: { id: "resources_all", label: "Ver todos los recursos", href: "/recursos", variant: "link", event: "CTA_CLICKED" },
  },

  finalCta: {
    title: "¿Quiere conocer el estado actual de la trazabilidad de su operación?",
    subtitle: "Responda el diagnóstico de 6 minutos: verá su nivel por bloque, por dónde empezar y el plan que mejor se ajusta a su operación.",
    primary: { id: "final_cta_diagnosis", label: "Evaluar mi trazabilidad", href: "/diagnostico", variant: "primary", event: "DIAGNOSIS_CTA_CLICKED" },
    secondary: { id: "final_cta_demo", label: "Solicitar una demostración", href: "/demo", variant: "secondary", event: "DEMO_CTA_CLICKED" },
    microcopy: "Sin costo y sin compromiso.",
  },
};
