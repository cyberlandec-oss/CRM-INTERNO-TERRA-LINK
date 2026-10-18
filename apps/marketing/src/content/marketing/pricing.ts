/**
 * Página de precios (BORRADOR para aprobación). Fuente: benchmark y propuesta de precios EUDR 2026
 * entregados por la empresa el 5-10-2026 (ver MKT-13). Reglas:
 *  - Precios en USD, sin impuestos. No publicar COGS, pisos ni política de descuentos.
 *  - Disponible = núcleo P0 de la documentación raíz de Terra Link (oct-2026). Evolución P1: «Próximamente».
 *  - La comparativa es por categorías de solución, sin nombrar competidores ni puntuarlos.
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
      { text: "Captura en campo sin conexión e importación desde Excel" },
      { text: "Parcelas con punto o polígono, validación y mapa" },
      { text: "Recepción, lotes y procesos con balance de masa" },
      { text: "Centro de evidencia y evaluación de riesgo" },
      { text: "Caso de debida diligencia y expediente en PDF, JSON y GeoJSON" },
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
      { text: "API REST básica" },
      { text: "Análisis de cobertura forestal con procedencia" },
      { text: "Embarques con control previo al despacho" },
      { text: "Portal del comprador", status: "proximamente" },
      { text: "Soporte estándar" },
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
      { text: "API REST completa" },
      { text: "Integración con ERP (por proyecto)", status: "proyecto" },
      { text: "Perfil legal de Ecuador y riesgo de tenencia", status: "proximamente" },
      { text: "Monitoreo satelital continuo", status: "proximamente" },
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
      { text: "Integraciones y volumen a medida", status: "proyecto" },
      { text: "Acuerdo de nivel de servicio (SLA)" },
      { text: "Inicio de sesión único (SSO)", status: "proximamente" },
      { text: "Envío al sistema europeo EUDR-IS/TRACES", status: "proximamente" },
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
    "Trazabilidad, geolocalización, evaluación de riesgo y expediente",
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
  { label: "Captura móvil sin conexión", cells: ["si", "si", "si", "si"] },
  { label: "Importación desde Excel con validación", cells: ["si", "si", "si", "si"] },
  { label: "Parcelas con punto o polígono, validación y versiones", cells: ["si", "si", "si", "si"] },
  { group: "Cadena", label: "Recepción con peso, humedad y calidad", cells: ["si", "si", "si", "si"] },
  { label: "Lotes, procesos y balance de masa", cells: ["si", "si", "si", "si"] },
  { label: "Grafo de trazabilidad hacia atrás y hacia adelante", cells: ["si", "si", "si", "si"] },
  { label: "Embarques con control previo al despacho", cells: ["no", "si", "si", "si"] },
  { group: "Riesgo y evidencia", label: "Centro de evidencia con revisión", cells: ["si", "si", "si", "si"] },
  { label: "Evaluación de riesgo explicable, mitigación y verificación", cells: ["si", "si", "si", "si"] },
  { label: "Análisis de cobertura forestal con procedencia", cells: ["no", "si", "si", "si"] },
  { label: "Registro de auditoría inmutable", cells: ["si", "si", "si", "si"] },
  { label: "Perfil legal de Ecuador y riesgo de tenencia", cells: ["no", P("proximamente"), P("proximamente"), P("proximamente")] },
  { label: "Monitoreo satelital continuo", cells: ["no", "no", P("proximamente"), P("proximamente")] },
  { group: "Debida diligencia y mercado", label: "Casos de debida diligencia por lote", cells: ["si", "si", "si", "si"] },
  { label: "Expediente en PDF, JSON y GeoJSON con manifiesto", cells: ["si", "si", "si", "si"] },
  { label: "Portal del comprador y pasaporte QR", cells: ["no", P("proximamente"), P("proximamente"), P("proximamente")] },
  { label: "Envío al sistema europeo EUDR-IS/TRACES", cells: ["no", "no", P("proximamente"), P("proximamente")] },
  { group: "Integración", label: "API REST documentada (OpenAPI)", cells: [{ value: "Complemento" }, { value: "Básica", status: "hoy" }, { value: "Completa", status: "hoy" }, { value: "A medida", status: "hoy" }] },
  { label: "Intercambio con GUIA/Agrocalidad", cells: ["no", "no", P("proximamente"), P("proximamente")] },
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

export const marketCategories = [
  {
    name: "Herramientas geoespaciales",
    focus: "Analizan parcelas e imágenes satelitales para detectar deforestación.",
    model: "Suscripción mensual con límite de hectáreas analizadas.",
    range: "Aprox. $350–1.300 / mes",
    gap: "Suelen no registrar la cadena: entregas, lotes, mermas ni embarques.",
  },
  {
    name: "Aplicaciones de primera milla",
    focus: "Registro de productores y compras en campo, muchas veces con app móvil.",
    model: "Licencia por productor o por usuario, con implementación aparte.",
    range: "Cotización",
    gap: "El riesgo, la evidencia revisada y el expediente para el comprador quedan fuera o en otra herramienta.",
  },
  {
    name: "Plataformas de inteligencia de riesgo",
    focus: "Verificación independiente de deforestación, legalidad y riesgo por parcela.",
    model: "Cotización según hectáreas verificadas por año.",
    range: "Cotización",
    gap: "Necesitan que la cadena ya tenga sus datos de origen ordenados.",
  },
  {
    name: "Plataformas de cumplimiento integral",
    focus: "Del proveedor a la declaración de debida diligencia y su envío al sistema europeo.",
    model: "Cotización anual por módulos y volumen.",
    range: "Aprox. $6.000 a más de $30.000 / año",
    gap: "Suelen estar pensadas para el operador europeo; el primer eslabón (productor y parcela) queda a cargo del proveedor.",
  },
  {
    name: "Terra Link",
    focus: "De la finca al comprador europeo: campo sin conexión, parcelas, lotes con balance de masa, evidencia, riesgo y expediente, desde Ecuador.",
    model: "Planes con precio publicado según productores, parcelas y usuarios.",
    range: "$299–1.499 / mes · Enterprise a medida",
    gap: "Aún no presenta la declaración en el sistema europeo ni ofrece monitoreo satelital continuo (próximamente).",
    ours: true,
  },
];

export const why = [
  { title: "Diseñada para el primer eslabón", text: "Captura sin conexión, muchos pequeños productores y parcelas sin coordenadas previas: la realidad del cacao ecuatoriano." },
  { title: "Toda la cadena en un registro", text: "Campo, recepción, planta, embarque y comprador europeo comparten el mismo origen, evidencia y riesgo." },
  { title: "Precio publicado", text: "Sabe cuánto cuesta antes de la primera reunión. Sin cotizaciones para los planes estándar." },
  { title: "Interoperable", text: "API REST, PDF, JSON y GeoJSON; proveedor satelital sustituible. Sus datos no quedan atrapados." },
  { title: "En español y cerca de usted", text: "Equipo en Quito, soporte en su idioma y acompañamiento en campo cuando hace falta." },
  { title: "Honestidad sobre el alcance", text: "Marcamos lo que está disponible y lo que llega próximamente. No certificamos cumplimiento: organizamos la evidencia." },
];

export const pricingFaq = [
  { q: "¿Qué cuenta como productor y como parcela?", a: "Un productor es cada persona u organización proveedora registrada; una parcela, cada unidad de terreno con su geometría. Un productor puede tener varias parcelas." },
  { q: "¿Qué pasa si supero los límites de mi plan?", a: "Le avisamos con anticipación y le proponemos el plan siguiente o una ampliación." },
  { q: "¿La implementación está incluida?", a: "No. Se cotiza aparte según el plan y el estado de sus datos, desde $1.500. Incluye configuración, carga inicial y capacitación." },
  { q: "¿Los precios incluyen impuestos?", a: "No. Los precios están en dólares de Estados Unidos y no incluyen IVA ni otros impuestos aplicables." },
  { q: "¿Puedo empezar con un piloto?", a: "Sí. El piloto EUDR dura de 3 a 6 meses, cubre una parte de su operación y tiene criterios de éxito acordados por escrito." },
  { q: "¿Terra Link certifica el cumplimiento del EUDR?", a: "No. Ningún software lo hace: la declaración la presenta el operador. Terra Link organiza la trazabilidad, el riesgo y la evidencia que esa declaración necesita." },
];
