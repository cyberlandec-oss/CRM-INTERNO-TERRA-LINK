/**
 * Copia de apps/landings/src/lib/pixels.ts: mantener ambas iguales.
 * Medidores de campañas: Insight Tag de LinkedIn y píxel de Meta (identificadores de AGRODEVEC, 27-12-2026).
 * - Solo en páginas públicas (landings y sitio), nunca en la plataforma Terra Link ni en el CRM.
 * - Solo se cargan con el permiso de Marketing del aviso de cookies y sin Global Privacy Control
 *   (components/marketing/Pixels.tsx), y nunca en páginas con códigos personales (/confirmar, /preferencias).
 * - Cada identificador se puede cambiar o desactivar (valor vacío) con su variable de entorno; next.config.ts usa los
 *   mismos valores para abrir la CSP solo a esas redes.
 * - No se envían datos personales (ni nombre ni correo) a LinkedIn ni a Meta.
 */
const ID = /^\d{4,20}$/;
const pick = (v: string | undefined, def: string) => {
  const x = v === undefined ? def : v;
  return ID.test(x) ? x : "";
};

export const PIXELS = {
  linkedin: pick(process.env.NEXT_PUBLIC_LINKEDIN_PARTNER_ID, "10368266"),
  /** Conversión «Solicitud de demostración»: formulario de demo enviado con éxito. */
  linkedinDemo: pick(process.env.NEXT_PUBLIC_LINKEDIN_CONVERSION_DEMO, "33283402"),
  /** Conversión «Contacto por WhatsApp»: clic en un botón de WhatsApp. */
  linkedinWhatsapp: pick(process.env.NEXT_PUBLIC_LINKEDIN_CONVERSION_WHATSAPP, "33283410"),
  meta: pick(process.env.NEXT_PUBLIC_META_PIXEL_ID, "2315244469256443"),
};
export const pixelsConfigured = Boolean(PIXELS.linkedin || PIXELS.meta);

type Fbq = ((...args: unknown[]) => void) & { queue?: unknown[]; callMethod?: (...a: unknown[]) => void; loaded?: boolean; version?: string; push?: unknown };
type W = Window & { fbq?: Fbq; _fbq?: Fbq; lintrk?: ((...args: unknown[]) => void) & { q?: unknown[] }; _linkedin_partner_id?: string; _linkedin_data_partner_ids?: string[] };

let loaded = false;
export const pixelsLoaded = () => loaded;

function script(src: string) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

export function loadPixels(): void {
  if (loaded || !pixelsConfigured) return;
  loaded = true;
  const w = window as W;
  if (PIXELS.meta) {
    // Cola equivalente al fragmento oficial de Meta, sin script en línea.
    const fbq: Fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue!.push(args);
    } as Fbq;
    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.push = fbq;
    w.fbq = w._fbq = fbq;
    script("https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", PIXELS.meta);
    fbq("track", "PageView");
  }
  if (PIXELS.linkedin) {
    w._linkedin_partner_id = PIXELS.linkedin;
    w._linkedin_data_partner_ids = [PIXELS.linkedin];
    const lintrk = Object.assign((...args: unknown[]) => { lintrk.q.push(args); }, { q: [] as unknown[] });
    w.lintrk = lintrk;
    script("https://snap.licdn.com/li.lms-analytics/insight.min.js");
  }
}

const w = () => window as W;

/** Formulario de un recurso enviado (antes de confirmar el correo). */
export function trackLead(campana: string, eventId: string): void {
  if (!loaded) return;
  w().fbq?.("track", "Lead", { content_name: campana }, { eventID: eventId });
}

/** Formulario de demostración enviado con éxito: conversión «Solicitud de demostración». */
export function trackDemo(origen: string, eventId: string): void {
  if (!loaded) return;
  w().fbq?.("track", "Lead", { content_name: "demo", content_category: origen }, { eventID: eventId });
  if (PIXELS.linkedinDemo) w().lintrk?.("track", { conversion_id: Number(PIXELS.linkedinDemo) });
}

/** Clic en WhatsApp: conversión «Contacto por WhatsApp». */
export function trackWhatsapp(): void {
  if (!loaded) return;
  w().fbq?.("track", "Contact", { content_name: "whatsapp" });
  if (PIXELS.linkedinWhatsapp) w().lintrk?.("track", { conversion_id: Number(PIXELS.linkedinWhatsapp) });
}

/** Correo confirmado y recurso descargado. */
export function trackDownload(recurso: string): void {
  if (!loaded) return;
  w().fbq?.("track", "CompleteRegistration", { content_name: recurso });
}
