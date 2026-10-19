/**
 * Página de precios (BORRADOR para aprobación). Fuente: benchmark y propuesta de precios EUDR 2026
 * entregados por la empresa el 5-10-2026 (ver MKT-13). Reglas:
 *  - Precios en USD, sin impuestos. No publicar COGS, pisos ni política de descuentos.
 *  - Disponible = funciones cerradas en el repositorio de Terra Link (P0 y P1-001 a P1-015, oct-2026).
 *    Próximamente: envío a EUDR-IS/TRACES (P1-007) y SSO. Por proyecto: conectores ERP (P1-008).
 *  - La comparativa es por tipo de solución, sin nombrar competidores.
 */

export type Availability = "hoy" | "proximamente" | "proyecto";
export type Cell = { value: string; status?: Availability } | "si" | "no";

export const PRICING_DRAFT = false; // aprobado para publicar el 7-10-2026
export const PRICING_UPDATED = "18 de octubre de 2026";

export type Plan = {
  id: "starter" | "professional" | "business" | "enterprise";
  name: string;
  for: string;
  price: string;
  priceNote: string;
  annual: string;
  highlight?: boolean;
  limits: { label: string; value: string }[];
  features: { text: string; status?: Availability }[];
  cta: { label: string; href: string };
};

export const plans: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    for: "Asociaciones, cooperativas, pequeños exportadores y proyectos iniciales.",
    price: "$299",
    priceNote: "USD / mes",
    annual: "$3.588 facturados al año",
    limits: [
      { label: "Productores", value: "100" },
      { label: "Parcelas", value: "250" },
      { label: "Usuarios", value: "5" },
    ],
    features: [
      { text: "App de campo sin conexión e importación desde Excel" },
      { text: "Parcelas con punto o polígono, validación y mapa" },
      { text: "Recepción, lotes y procesos con balance de masa" },
      { text: "Centro de evidencia y evaluación de riesgo" },
      { text: "Debida diligencia y expediente PDF, JSON y GeoJSON" },
      { text: "Portal del comprador y pasaporte de lote con QR" },
      { text: "Soporte por correo" },
    ],
    cta: { label: "Solicitar una demostración", href: "/demo?plan=starter" },
  },
  {
    id: "professional",
    name: "Professional",
    for: "Exportadores y procesadores medianos.",
    price: "$699",
    priceNote: "USD / mes",
    annual: "$8.388 facturados al año",
    highlight: true,
    limits: [
      { label: "Productores", value: "1.000" },
      { label: "Parcelas", value: "2.500" },
      { label: "Usuarios", value: "15" },
    ],
    features: [
      { text: "Todo lo de Starter" },
      { text: "Análisis de cobertura forestal con procedencia" },
      { text: "Histórico de parcelas y alertas" },
      { text: "Embarques con control previo al despacho" },
      { text: "Simulador de preparación del lote" },
      { text: "Extracción asistida de documentos" },
      { text: "Intercambio con GUIA/Agrocalidad por archivo" },
      { text: "API REST básica · soporte estándar" },
    ],
    cta: { label: "Solicitar una demostración", href: "/demo?plan=professional" },
  },
  {
    id: "business",
    name: "Business",
    for: "Grandes exportadores, grupos empresariales y varias cadenas de suministro.",
    price: "$1.499",
    priceNote: "USD / mes",
    annual: "$17.988 facturados al año",
    limits: [
      { label: "Productores", value: "5.000" },
      { label: "Parcelas", value: "10.000" },
      { label: "Usuarios", value: "Ilimitados" },
    ],
    features: [
      { text: "Todo lo de Professional" },
      { text: "Perfil jurídico de Ecuador versionado" },
      { text: "Presupuesto de preparación por productor y tonelada" },
      { text: "Precio, prima y pagos registrados por entrega" },
      { text: "Indicadores comerciales de proveedores" },
      { text: "API REST completa" },
      { text: "Integración con ERP", status: "proyecto" },
      { text: "Soporte prioritario" },
    ],
    cta: { label: "Solicitar una demostración", href: "/demo?plan=business" },
  },
  {
    id: "enterprise",
    name: "Enterprise",
    for: "Multinacionales, compradores europeos y operaciones en varios países o productos.",
    price: "$30.000",
    priceNote: "USD / año, desde",
    annual: "A medida según productores, parcelas, hectáreas e integraciones",
    limits: [
      { label: "Productores", value: "A medida" },
      { label: "Parcelas", value: "A medida" },
      { label: "Usuarios", value: "Ilimitados" },
    ],
    features: [
      { text: "Todo lo de Business" },
      { text: "Portal del comprador con varios proveedores" },
      { text: "Integraciones y volumen a medida", status: "proyecto" },
      { text: "Acuerdo de nivel de servicio (SLA)" },
      { text: "Envío al sistema europeo EUDR-IS/TRACES", status: "proximamente" },
      { text: "Inicio de sesión único (SSO)", status: "proximamente" },
    ],
    cta: { label: "Hablar con el equipo", href: "/demo?segmento=enterprise" },
  },
];

export const pilot = {
  title: "Piloto EUDR",
  price: "Desde $2.500",
  note: "USD por proyecto de 3 a 6 meses",
  text: "Para empezar con una parte de su operación y medir resultados antes de decidir el plan.",
  includes: [
    "Hasta 500 productores y 1.000 parcelas",
    "Trazabilidad, geolocalización, riesgo, expediente y portal del comprador",
    "Configuración, carga inicial y capacitación",
    "Criterios de éxito acordados por escrito",
  ],
  after: "Al terminar, continúa en el plan que corresponda a su volumen.",
};

export const matrixLegend: { status: Availability; label: string }[] = [
  { status: "hoy", label: "Disponible hoy" },
  { status: "proximamente", label: "Próximamente" },
  { status: "proyecto", label: "Se diseña por proyecto" },
];

export type MatrixRow = { group?: string; label: string; cells: [Cell, Cell, Cell, Cell] };

const P = (s: Availability, v = "✓"): Cell => ({ value: v, status: s });

export const matrix: MatrixRow[] = [
  { group: "Capacidad incluida", label: "Productores", cells: [{ value: "100" }, { value: "1.000" }, { value: "5.000" }, { value: "A medida" }] },
  { label: "Parcelas", cells: [{ value: "250" }, { value: "2.500" }, { value: "10.000" }, { value: "A medida" }] },
  { label: "Usuarios", cells: [{ value: "5" }, { value: "15" }, { value: "Ilimitados" }, { value: "Ilimitados" }] },
  { label: "Doce roles con permisos por organización", cells: ["si", "si", "si", "si"] },
  { group: "Origen y campo", label: "Productores, organizaciones y consentimiento", cells: ["si", "si", "si", "si"] },
  { label: "App de campo sin conexión", cells: ["si", "si", "si", "si"] },
  { label: "Importación desde Excel con validación", cells: ["si", "si", "si", "si"] },
  { label: "Parcelas con punto o polígono, validación y versiones", cells: ["si", "si", "si", "si"] },
  { label: "Puesta en marcha guiada y diagnóstico de madurez", cells: ["si", "si", "si", "si"] },
  { group: "Cadena", label: "Recepción con peso, humedad y calidad", cells: ["si", "si", "si", "si"] },
  { label: "Lotes, procesos y balance de masa", cells: ["si", "si", "si", "si"] },
  { label: "Grafo de trazabilidad hacia atrás y hacia adelante", cells: ["si", "si", "si", "si"] },
  { label: "Embarques con control previo al despacho", cells: ["no", "si", "si", "si"] },
  { label: "Precio, prima y pagos registrados por entrega", cells: ["no", "no", "si", "si"] },
  { group: "Riesgo y evidencia", label: "Centro de evidencia con revisión", cells: ["si", "si", "si", "si"] },
  { label: "Evaluación de riesgo explicable, mitigación y verificación", cells: ["si", "si", "si", "si"] },
  { label: "Registro de auditoría inmutable", cells: ["si", "si", "si", "si"] },
  { label: "Análisis de cobertura forestal con procedencia", cells: ["no", "si", "si", "si"] },
  { label: "Histórico de parcelas y alertas", cells: ["no", "si", "si", "si"] },
  { label: "Extracción asistida de documentos", cells: ["no", "si", "si", "si"] },
  { label: "Perfil jurídico de Ecuador versionado", cells: ["no", "no", "si", "si"] },
  { group: "Debida diligencia y comprador", label: "Casos de debida diligencia por lote", cells: ["si", "si", "si", "si"] },
  { label: "Expediente PDF, JSON y GeoJSON con manifiesto y huellas", cells: ["si", "si", "si", "si"] },
  { label: "Portal del comprador con acceso concedido y revocable", cells: ["si", "si", "si", "si"] },
  { label: "Pasaporte de lote con código QR", cells: ["si", "si", "si", "si"] },
  { label: "Simulador de preparación del lote", cells: ["no", "si", "si", "si"] },
  { label: "Presupuesto de preparación por productor y tonelada", cells: ["no", "no", "si", "si"] },
  { label: "Indicadores comerciales de proveedores", cells: ["no", "no", "si", "si"] },
  { label: "Envío al sistema europeo EUDR-IS/TRACES", cells: ["no", "no", "no", P("proximamente")] },
  { group: "Integración", label: "API REST documentada (OpenAPI)", cells: [{ value: "Complemento" }, { value: "Básica", status: "hoy" }, { value: "Completa", status: "hoy" }, { value: "A medida", status: "hoy" }] },
  { label: "Intercambio con GUIA/Agrocalidad por archivo", cells: ["no", "si", "si", "si"] },
  { label: "Integración con ERP", cells: ["no", "no", P("proyecto"), P("proyecto")] },
  { label: "Inicio de sesión único (SSO)", cells: ["no", "no", "no", P("proximamente")] },
  { group: "Servicio", label: "Soporte", cells: [{ value: "Correo" }, { value: "Estándar" }, { value: "Prioritario" }, { value: "SLA a medida" }] },
];

export const services: { name: string; price: string; detail: string; status?: Availability }[] = [
  { name: "Implementación", price: "Desde $1.500", detail: "Configuración, carga de datos, usuarios y capacitación. Starter $1.500 · Professional $3.500 · Business $7.500 · Enterprise desde $15.000." },
  { name: "Levantamiento de parcelas en campo", price: "$5–15 por parcela", detail: "Punto o polígono según la superficie. Varía con la ubicación, el acceso y la precisión requerida." },
  { name: "Digitalización de datos existentes", price: "$500–5.000", detail: "Paso de cuadernos y hojas de cálculo a la plataforma, según volumen y estado de los datos." },
  { name: "API como complemento", price: "Desde $299 / mes", detail: "Para planes que no la incluyen o que necesitan mayor volumen." },
  { name: "Acompañamiento EUDR", price: "$100–200 por hora", detail: "Preparación de procesos y revisión de expedientes con su equipo. No sustituye asesoría legal." },
  { name: "Imágenes satelitales de alta resolución", price: "Desde $0,25 por hectárea", detail: "Complemento para el análisis de cobertura forestal cuando se requiere mayor resolución que la del proveedor estándar." },
];

/** Comparación por tipo de solución (sin nombrar proveedores). Valor general de cada categoría según
 *  referencias públicas y el benchmark de MKT-13; cada proveedor puede variar. */
export type VsCell = "si" | "parcial" | "no" | { value: string };
export const versusColumns = ["Terra Link", "Herramientas geoespaciales", "Apps de primera milla", "Inteligencia de riesgo", "Cumplimiento integral"];
export const versusLegend = [
  { cell: "si" as const, label: "Incluido" },
  { cell: "parcial" as const, label: "Parcial o con otra herramienta" },
  { cell: "no" as const, label: "No suele incluirlo" },
];
export const versus: { group?: string; label: string; cells: [VsCell, VsCell, VsCell, VsCell, VsCell] }[] = [
  { group: "Primer eslabón", label: "App de campo que funciona sin señal", cells: ["si", "no", "si", "no", "parcial"] },
  { label: "Registro de productores y parcelas con validación de geometría", cells: ["si", "parcial", "si", "parcial", "parcial"] },
  { label: "Importación desde Excel con errores por fila", cells: ["si", "parcial", "parcial", "parcial", "si"] },
  { group: "Cadena", label: "Recepción con peso, humedad y calidad", cells: ["si", "no", "si", "no", "parcial"] },
  { label: "Lotes, fermentación, secado y balance de masa", cells: ["si", "no", "parcial", "no", "parcial"] },
  { label: "Trazabilidad del embarque a la parcela y de vuelta", cells: ["si", "no", "parcial", "no", "si"] },
  { group: "Riesgo y evidencia", label: "Análisis de cobertura forestal", cells: ["si", "si", "no", "si", "si"] },
  { label: "Riesgo explicable: legalidad, mezcla, documentos y derechos", cells: ["si", "no", "no", "si", "parcial"] },
  { label: "Evidencia revisada por una persona distinta", cells: ["si", "no", "no", "parcial", "parcial"] },
  { label: "Perfil jurídico de Ecuador", cells: ["si", "no", "no", "no", "no"] },
  { label: "Intercambio con GUIA/Agrocalidad", cells: ["si", "no", "no", "no", "no"] },
  { group: "Comprador europeo", label: "Expediente por lote con manifiesto y huellas", cells: ["si", "no", "no", "parcial", "si"] },
  { label: "Portal del comprador con acceso concedido y revocable", cells: ["si", "no", "parcial", "parcial", "si"] },
  { label: "Pasaporte de lote con QR", cells: ["si", "no", "parcial", "no", "parcial"] },
  { label: "Envío de la declaración al sistema europeo", cells: [{ value: "Próximamente" }, "no", "no", "no", "si"] },
  { group: "Condiciones", label: "Precio publicado", cells: ["si", "si", "no", "no", "no"] },
  { label: "En español, con equipo y soporte en Ecuador", cells: ["si", "no", "parcial", "no", "no"] },
  { label: "Precio de referencia", cells: [{ value: "$299–1.499 / mes" }, { value: "≈ $350–1.300 / mes" }, { value: "Cotización" }, { value: "Cotización" }, { value: "≈ $6.000 a +$30.000 / año" }] },
];

export const versusSummary = {
  title: "Una plataforma en lugar de tres",
  text: "Para cubrir lo que Terra Link hace en un solo registro, una exportadora suele combinar una app de primera milla, una herramienta geoespacial y una plataforma de cumplimiento, cada una con su contrato y sus datos por separado. Con Terra Link, el dato de la finca llega al comprador europeo sin volver a digitarse.",
  note: "Comparación general por tipo de solución, según referencias públicas consultadas en octubre de 2026. Cada proveedor puede variar.",
};

export const why = [
  { title: "De la finca al comprador, en un solo registro", text: "Campo, recepción, planta, embarque y comprador europeo comparten el mismo origen, la misma evidencia y el mismo riesgo." },
  { title: "Hecha para el cacao ecuatoriano", text: "Muchos pequeños productores, parcelas sin coordenadas previas, captura sin señal, perfil jurídico de Ecuador e intercambio con GUIA/Agrocalidad." },
  { title: "El comprador entra a ver su lote", text: "Portal con acceso concedido, con vencimiento y revocable, y pasaporte con QR: sin enviar archivos sueltos por correo." },
  { title: "Precio publicado y menor costo total", text: "Sabe cuánto cuesta antes de la primera reunión y evita pagar tres herramientas distintas." },
  { title: "Interoperable", text: "API REST, PDF, JSON y GeoJSON; proveedor satelital sustituible. Sus datos no quedan atrapados." },
  { title: "Rigor que el comprador reconoce", text: "Riesgo explicable, evidencia revisada por otra persona y paquetes inmutables con huellas. No certificamos cumplimiento: lo hacemos demostrable." },
];

export const pricingFaq = [
  { q: "¿Qué cuenta como productor y como parcela?", a: "Un productor es cada persona u organización proveedora registrada; una parcela, cada unidad de terreno con su geometría. Un productor puede tener varias parcelas." },
  { q: "¿Qué pasa si supero los límites de mi plan?", a: "Le avisamos con anticipación y le proponemos el plan siguiente o una ampliación." },
  { q: "¿La implementación está incluida?", a: "No. Se cotiza aparte según el plan y el estado de sus datos, desde $1.500. Incluye configuración, carga inicial y capacitación." },
  { q: "¿Los precios incluyen impuestos?", a: "No. Los precios están en dólares de Estados Unidos y no incluyen IVA ni otros impuestos aplicables." },
  { q: "¿El portal del comprador tiene costo adicional?", a: "No. Está incluido en todos los planes: usted concede a cada comprador acceso a lotes o embarques concretos, con fecha de vencimiento, y puede revocarlo cuando quiera." },
  { q: "¿Puedo empezar con un piloto?", a: "Sí. El piloto EUDR dura de 3 a 6 meses, cubre una parte de su operación y tiene criterios de éxito acordados por escrito." },
  { q: "¿Terra Link certifica el cumplimiento del EUDR?", a: "No. Ningún software lo hace: la declaración la presenta el operador. Terra Link organiza la trazabilidad, el riesgo y la evidencia que esa declaración necesita." },
];
