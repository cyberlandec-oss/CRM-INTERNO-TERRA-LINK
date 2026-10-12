/**
 * Validación compartida cliente/servidor para los formularios públicos.
 * El servidor es la autoridad. Sin dependencias externas.
 */
export const COMPANY_TYPES = [
  { value: "servicios", label: "Servicios" },
  { value: "tecnologia", label: "Tecnología" },
  { value: "manufactura", label: "Manufactura" },
  { value: "comercio", label: "Comercio" },
  { value: "profesional", label: "Servicios profesionales" },
  { value: "otro", label: "Otro" },
] as const;

export const MARKETS = [
  { value: "ecuador", label: "Ecuador" },
  { value: "latam", label: "América Latina" },
  { value: "norteamerica", label: "Norteamérica" },
  { value: "europa", label: "Europa" },
  { value: "global", label: "Mercado global" },
  { value: "otro", label: "Otro o varios" },
] as const;

export const BUSINESS_NEEDS = [
  { value: "generar_contactos", label: "Generar más oportunidades" },
  { value: "organizar_campanas", label: "Organizar campañas" },
  { value: "mejorar_seguimiento", label: "Mejorar el seguimiento comercial" },
  { value: "medir_resultados", label: "Medir resultados" },
] as const;

/** Tipo de organización → segmento del sitio. */
export const SEGMENT_BY_COMPANY_TYPE: Record<string, "small-business" | "growing-teams" | "enterprise" | "other"> = {
  servicios: "small-business",
  tecnologia: "growing-teams",
  manufactura: "enterprise",
  comercio: "growing-teams",
  profesional: "small-business",
  otro: "other",
};

export const COMPANY_TYPE_BY_SEGMENT: Record<string, string> = {
  "small-business": "servicios",
  "growing-teams": "tecnologia",
  enterprise: "manufactura",
  other: "otro",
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
  businessNeed: string;
  message?: string;
  consent: boolean;
  marketingOptIn?: boolean;
  website?: string; // honeypot
  attribution?: unknown;
};

export type FieldName =
  | "firstName" | "lastName" | "company" | "jobTitle" | "email"
  | "companyType" | "market" | "businessNeed" | "message" | "consent";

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
  if (!has(BUSINESS_NEEDS, input.businessNeed)) errors.businessNeed = "Seleccione su prioridad comercial principal.";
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
