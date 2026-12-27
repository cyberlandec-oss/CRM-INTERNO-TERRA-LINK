/**
 * Píxeles de campañas: Insight Tag de LinkedIn y píxel de Meta.
 * - Solo se cargan con consentimiento de Marketing y sin Global Privacy Control (components/Pixels.tsx).
 * - Sin identificadores configurados no se carga nada (y la CSP no abre esos dominios: next.config.ts).
 * - Eventos: vista de página al cargar; «Lead» al enviar el formulario; descarga al confirmar el correo.
 *   No se envían datos personales (ni correo ni nombre) a LinkedIn ni a Meta.
 */
const ID = /^\d{4,20}$/;
const clean = (v: string | undefined) => (v && ID.test(v) ? v : "");

export const PIXELS = {
  linkedin: clean(process.env.NEXT_PUBLIC_LINKEDIN_PARTNER_ID),
  linkedinLead: clean(process.env.NEXT_PUBLIC_LINKEDIN_CONVERSION_LEAD),
  linkedinDownload: clean(process.env.NEXT_PUBLIC_LINKEDIN_CONVERSION_DOWNLOAD),
  meta: clean(process.env.NEXT_PUBLIC_META_PIXEL_ID),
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

/** Formulario enviado (antes de confirmar el correo): optimiza las campañas hacia leads. */
export function trackLead(campana: string, eventId: string): void {
  if (!loaded) return;
  const w = window as W;
  w.fbq?.("track", "Lead", { content_name: campana }, { eventID: eventId });
  if (PIXELS.linkedinLead) w.lintrk?.("track", { conversion_id: Number(PIXELS.linkedinLead) });
}

/** Correo confirmado y recurso descargado: lead verificado. */
export function trackDownload(recurso: string): void {
  if (!loaded) return;
  const w = window as W;
  w.fbq?.("track", "CompleteRegistration", { content_name: recurso });
  if (PIXELS.linkedinDownload) w.lintrk?.("track", { conversion_id: Number(PIXELS.linkedinDownload) });
}
