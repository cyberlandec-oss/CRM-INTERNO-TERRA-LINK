/** Catálogos del formulario inicial (MKT-00 §5). Mismos valores que apps/marketing y apps/crm (lib/options.ts). */
export const COMPANY_TYPES = [
  { value: "exportador", label: "Exportador" },
  { value: "procesador", label: "Procesador" },
  { value: "acopiador", label: "Acopiador" },
  { value: "cooperativa", label: "Cooperativa o asociación" },
  { value: "productor", label: "Productor" },
  { value: "importador", label: "Importador o comprador" },
  { value: "fabricante", label: "Fabricante" },
  { value: "otro", label: "Otro" },
] as const;

export const MARKETS = [
  { value: "ue", label: "Unión Europea" },
  { value: "norteamerica", label: "Estados Unidos o Canadá" },
  { value: "asia", label: "Asia" },
  { value: "latam", label: "América Latina" },
  { value: "nacional", label: "Mercado nacional (Ecuador)" },
  { value: "otro", label: "Otro o varios" },
] as const;

export const TRACEABILITY_STATUS = [
  { value: "sin_sistema", label: "Sin sistema" },
  { value: "parcial_manual", label: "Parcial o manual (hojas de cálculo, cuadernos)" },
  { value: "sistema_implementado", label: "Sistema implementado" },
  { value: "mejorar_reemplazar", label: "Buscando mejorar o reemplazar" },
] as const;

const has = (list: readonly { value: string }[], v: unknown) => typeof v === "string" && list.some((o) => o.value === v);
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
export const FREE_EMAIL = /@(gmail|hotmail|outlook|yahoo|live|icloud|protonmail)\./i;

export type LeadFields = { firstName?: unknown; lastName?: unknown; company?: unknown; jobTitle?: unknown; email?: unknown; companyType?: unknown; market?: unknown; traceabilityStatus?: unknown; consent?: unknown };

/** Validación compartida cliente/servidor. El servidor (y luego el CRM) es la autoridad. */
export function validateLead(b: LeadFields): Record<string, string> {
  const e: Record<string, string> = {};
  const text = (v: unknown, min: number, max: number) => typeof v === "string" && v.trim().length >= min && v.trim().length <= max;
  if (!text(b.firstName, 2, 80)) e.firstName = "Escriba su nombre.";
  if (!text(b.lastName, 2, 80)) e.lastName = "Escriba su apellido.";
  if (!text(b.email, 6, 254) || !EMAIL.test(String(b.email).trim())) e.email = "Escriba un correo válido.";
  if (!text(b.company, 2, 200)) e.company = "Escriba el nombre de su empresa u organización.";
  if (!text(b.jobTitle, 2, 120)) e.jobTitle = "Escriba su cargo.";
  if (!has(COMPANY_TYPES, b.companyType)) e.companyType = "Elija el tipo de empresa.";
  if (!has(MARKETS, b.market)) e.market = "Elija su mercado principal.";
  if (!has(TRACEABILITY_STATUS, b.traceabilityStatus)) e.traceabilityStatus = "Elija una opción.";
  if (b.consent !== true) e.consent = "Necesitamos su aceptación para enviarle el documento.";
  return e;
}
