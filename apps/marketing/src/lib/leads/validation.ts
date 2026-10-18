/**
 * Formulario inicial de 8 campos (MKT-00 §5) — validación compartida cliente/servidor.
 * El servidor es la autoridad. Sin dependencias externas.
 */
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

/** Tipo de empresa → segmento de contenido (MKT-01 §3.4). Enterprise se identifica por la cuenta. */
export const SEGMENT_BY_COMPANY_TYPE: Record<string, "exportadores" | "cooperativas" | "compradores" | null> = {
  exportador: "exportadores",
  procesador: "exportadores",
  acopiador: "cooperativas",
  cooperativa: "cooperativas",
  productor: "cooperativas",
  importador: "compradores",
  fabricante: "compradores",
  otro: null,
};

/** Segmento de la landing → tipo de empresa sugerido en el formulario. */
export const COMPANY_TYPE_BY_SEGMENT: Record<string, string> = {
  exportadores: "exportador",
  cooperativas: "cooperativa",
  compradores: "importador",
};

export type LeadType = "demo" | "diagnosis" | "resource" | "contact";

export type LeadInput = {
  type: LeadType;
  resourceId?: string;
  firstName: string;
  lastName: string;
  company: string;
  jobTitle: string;
  email: string;
  companyType: string;
  market: string;
  traceabilityStatus: string;
  message?: string;
  consent: boolean;
  marketingOptIn?: boolean;
  website?: string; // honeypot
  attribution?: unknown;
};

export type FieldName =
  | "firstName" | "lastName" | "company" | "jobTitle" | "email"
  | "companyType" | "market" | "traceabilityStatus" | "message" | "consent";

export type FieldErrors = Partial<Record<FieldName, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FREE_EMAIL = /@(gmail|hotmail|outlook|yahoo|live|icloud|protonmail)\./i;
const has = (list: readonly { value: string }[], value: unknown) => list.some((option) => option.value === value);

export function validateLead(input: Partial<LeadInput>): FieldErrors {
  const errors: FieldErrors = {};
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  if (text(input.firstName).length < 2) errors.firstName = "Indique su nombre.";
  if (text(input.lastName).length < 2) errors.lastName = "Indique su apellido.";
  if (text(input.company).length < 2) errors.company = "Indique el nombre de su empresa u organización.";
  if (text(input.jobTitle).length < 2) errors.jobTitle = "Indique su cargo.";
  if (!EMAIL.test(text(input.email))) errors.email = "Indique un correo electrónico válido.";
  if (!has(COMPANY_TYPES, input.companyType)) errors.companyType = "Seleccione el tipo de empresa.";
  if (!has(MARKETS, input.market)) errors.market = "Seleccione su mercado o destino principal.";
  if (!has(TRACEABILITY_STATUS, input.traceabilityStatus)) errors.traceabilityStatus = "Seleccione el estado actual de su trazabilidad.";
  if (text(input.message).length > 1000) errors.message = "El mensaje no puede superar 1000 caracteres.";
  if (input.consent !== true) errors.consent = "Necesitamos su autorización para responder a su solicitud.";
  return errors;
}

export function isFreeEmail(email: string): boolean {
  return FREE_EMAIL.test(email);
}

export function labelOf(list: readonly { value: string; label: string }[], value: string): string {
  return list.find((option) => option.value === value)?.label ?? value;
}
