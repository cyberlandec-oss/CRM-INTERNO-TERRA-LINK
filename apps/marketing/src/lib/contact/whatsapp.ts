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

type Context = {
  segmentId?: string;
  resourceId?: string;
  /** Se conserva por compatibilidad; la referencia del mensaje ahora es la de la página (Ref: WEB-…). */
  ctaId?: string;
  firstName?: string;
  company?: string;
  /** Página desde la que se escribe (pathname). */
  path?: string;
  /** Título visible de la página (artículos del blog). */
  pageTitle?: string;
  /** Red del anuncio por la que llegó (utm_source). */
  canal?: "linkedin" | "meta" | "general";
};

type Pagina = { donde: string; interes: string; ref: string };

/**
 * Página del sitio desde la que escribe la persona: cómo se nombra en el mensaje, qué le interesa y una
 * referencia fija para filtrar y etiquetar los chats en WhatsApp Business (buscar «Ref: WEB-…»).
 */
export function paginaWeb(path = "/", pageTitle?: string): Pagina {
  const [, a = "", b = ""] = path.split("?")[0].split("/");
  const P = (nombre: string, interes: string, ref: string): Pagina => ({ donde: `la página de *${nombre}*`, interes, ref });
  switch (a) {
    case "": return P("Inicio", "Quiero conocer Terra Link.", "WEB-INICIO");
    case "plataforma": return P("Plataforma", "Quiero saber cómo funciona la plataforma.", "WEB-PLATAFORMA");
    case "precios": return P("Precios", "Quiero conocer los planes y precios para mi operación.", "WEB-PRECIOS");
    case "demo": return P("Solicitar demostración", "Quiero agendar una demostración.", "WEB-DEMO");
    case "condiciones-demo": return P("Condiciones de la demostración", "Tengo una consulta sobre la demostración.", "WEB-DEMO");
    case "diagnostico": return P("Evaluación de trazabilidad", "Quiero evaluar la trazabilidad de mi operación.", "WEB-DIAGNOSTICO");
    case "eudr": return P("EUDR", "Tengo dudas sobre lo que pide el EUDR para el cacao.", "WEB-EUDR");
    case "integraciones": return P("Integraciones", "Quiero conocer las opciones de integración con nuestros sistemas.", "WEB-INTEGRACIONES");
    case "nosotros": return P("Nosotros", "Quiero hablar con el equipo.", "WEB-NOSOTROS");
    case "contacto": return P("Contacto", "Quiero hablar con el equipo.", "WEB-CONTACTO");
    case "soluciones": {
      const seg = segmentPages[b as SegmentId];
      return P(seg ? `Soluciones · ${seg}` : "Soluciones", "Quiero saber qué ofrece Terra Link para mi tipo de organización.", "WEB-SOLUCIONES");
    }
    case "recursos": {
      const rec = resourcePages[b];
      return rec ? { donde: `la página del recurso *${rec}*`, interes: "Quiero recibir este recurso.", ref: "WEB-RECURSOS" } : P("Recursos", "Quiero material sobre trazabilidad.", "WEB-RECURSOS");
    }
    case "blog":
      return b
        ? { donde: pageTitle ? `el artículo *${pageTitle}* del blog de Terra Link` : "un artículo del blog de Terra Link", interes: "Leí el artículo y quiero hablar con el equipo.", ref: "WEB-BLOG" }
        : { donde: "el *Blog* de Terra Link", interes: "Quiero hablar con el equipo.", ref: "WEB-BLOG" };
    case "privacidad": return P("Privacidad", "Tengo una consulta sobre mis datos.", "WEB-PRIVACIDAD");
    case "cookies": return P("Cookies", "Tengo una consulta sobre mis datos.", "WEB-PRIVACIDAD");
    case "confirmar": return { donde: "la confirmación de mi correo", interes: "Quiero hablar con el equipo.", ref: "WEB-CONFIRMACION" };
    case "preferencias": return P("Preferencias de correo", "Tengo una consulta sobre mis correos.", "WEB-PREFERENCIAS");
    default: return { donde: "el sitio web", interes: "Quiero hablar con el equipo.", ref: "WEB-OTRA" };
  }
}

const INTERES: Record<Exclude<WhatsAppIntent, "contact">, string> = {
  demo: "Quiero agendar una demostración de Terra Link.",
  diagnosis: "Quiero evaluar la trazabilidad de mi operación.",
  resource: "Quiero recibir el recurso",
  integrations: "Quiero conocer las opciones de integración con nuestros sistemas.",
};

/**
 * Primer mensaje de WhatsApp desde el sitio (mismo formato que las landings):
 * «Hola, equipo de AGRODEVEC 👋 / Les escribo desde la página de *Precios* del sitio web. … / Ref: WEB-PRECIOS · LinkedIn»
 */
export function whatsappMessage(intent: WhatsAppIntent, { segmentId, resourceId, firstName, company, path, pageTitle, canal }: Context = {}): string {
  const pagina = paginaWeb(path, pageTitle);
  const segment = segmentId ? segmentPages[segmentId as SegmentId] : undefined;
  let interes = intent === "contact" ? pagina.interes : INTERES[intent];
  if (intent === "resource") interes += `: ${(resourceId && resourcePages[resourceId]) || "material de trazabilidad"}.`;
  const partes = [`Les escribo desde ${pagina.donde}${pagina.ref === "WEB-OTRA" || pagina.ref === "WEB-BLOG" ? "" : " del sitio web"}.`];
  if (firstName) partes.push(`Soy ${firstName}${company ? `, de ${company}` : ""}; acabo de completar el formulario.`);
  partes.push(interes);
  if (segment && (intent === "demo" || intent === "diagnosis")) partes.push(`Tipo de organización: ${segment}.`);
  const red = canal === "linkedin" ? " · LinkedIn" : canal === "meta" ? " · Meta" : "";
  return `Hola, equipo de AGRODEVEC 👋\n${partes.join(" ")}\n\nRef: ${pagina.ref}${red}`;
}

export function whatsappHref(intent: WhatsAppIntent, context: Context = {}): string {
  return `https://wa.me/${WHATSAPP.number}?text=${encodeURIComponent(whatsappMessage(intent, context))}`;
}
