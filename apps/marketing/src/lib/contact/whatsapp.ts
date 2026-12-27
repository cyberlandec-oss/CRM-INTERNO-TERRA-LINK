/**
 * Canal WhatsApp — opción B (MKT-01 §3.2): el visitante completa primero el formulario corto
 * (WF-01: CRM, UTM, consentimiento) y en la confirmación puede continuar por WhatsApp con un
 * mensaje prellenado que incluye su nombre, empresa y la referencia del CTA de origen.
 */
import { resourcePages, segmentPages } from "@/content/marketing/site";
import type { AnalyticsEventName } from "@/lib/analytics/events";
import type { SegmentId } from "@/lib/marketing/types";

export const WHATSAPP = {
  /** Formato internacional sin “+” ni espacios, como exige wa.me */
  number: "593987781303",
  display: "+593 98 778 1303",
} as const;

export type WhatsAppIntent = "demo" | "diagnosis" | "resource" | "integrations" | "contact";

/** Opción B: ningún CTA abre WhatsApp directamente; se mantiene el mapa vacío para activarlo si cambia la decisión. */
export const INTENT_BY_EVENT: Partial<Record<AnalyticsEventName, WhatsAppIntent>> = {};

type Context = { segmentId?: string; resourceId?: string; ctaId?: string; firstName?: string; company?: string };

export function whatsappMessage(intent: WhatsAppIntent, { segmentId, resourceId, ctaId, firstName, company }: Context = {}): string {
  const segment = segmentId ? segmentPages[segmentId as SegmentId] : undefined;
  const lines: string[] = [];
  if (firstName) lines.push(`Hola, soy ${firstName}${company ? ` de ${company}` : ""}. Acabo de completar el formulario en el sitio de Terra Link.`);
  switch (intent) {
    case "demo":
      lines.push("Hola, quiero solicitar una demostración de Terra Link.");
      if (segment) lines.push(`Tipo de organización: ${segment}.`);
      break;
    case "diagnosis":
      lines.push("Hola, quiero evaluar la trazabilidad de mi operación.");
      if (segment) lines.push(`Tipo de organización: ${segment}.`);
      break;
    case "resource":
      lines.push(`Hola, quiero recibir el recurso: ${(resourceId && resourcePages[resourceId]) || "material de trazabilidad"}.`);
      break;
    case "integrations":
      lines.push("Hola, quiero conocer las opciones de integración de Terra Link con nuestros sistemas.");
      break;
    case "contact":
      lines.push("Hola, quiero hablar con el equipo de AGRODEVEC.");
      break;
  }
  if (firstName && lines.length > 1) lines[1] = lines[1].replace(/^Hola, /, "").replace(/^./, (c) => c.toUpperCase());
  if (ctaId) lines.push(`(ref: ${ctaId})`);
  return lines.join("\n");
}

export function whatsappHref(intent: WhatsAppIntent, context: Context = {}): string {
  return `https://wa.me/${WHATSAPP.number}?text=${encodeURIComponent(whatsappMessage(intent, context))}`;
}
