/**
 * Origen de cada lead (entrega 7, 2026-12-27). Funciones puras: se prueban en tests/origin.test.ts.
 * Orden: canal fijado a mano → marca de origen (utm) del primer toque → sitio de procedencia (referrer) → página de
 * entrada. Un dato ausente queda como «Directo o desconocido», sin inventar el canal.
 */
export const CHANNELS = [
  { value: "youtube", label: "YouTube" },
  { value: "instagram", label: "Instagram" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "blog", label: "Blog" },
  { value: "buscador", label: "Buscadores" },
  { value: "correo", label: "Correo" },
  { value: "referido", label: "Otros sitios" },
  { value: "directo", label: "Directo o desconocido" },
] as const;
export type Channel = (typeof CHANNELS)[number]["value"];
export const channelLabel = (c: string | null | undefined) => CHANNELS.find((x) => x.value === c)?.label ?? "Directo o desconocido";

type TouchLike = { utms?: Record<string, string> | null; page?: string | null; landing?: string | null; referrerHost?: string | null } | null | undefined;
export type OriginInput = {
  originChannel?: string | null;
  firstUtmSource?: string | null;
  firstUtmMedium?: string | null;
  firstUtmContent?: string | null;
  firstTouch?: TouchLike;
  visitorTouch?: TouchLike;
};

const RULES: [RegExp, Channel][] = [
  [/youtube|youtu\.be|^yt$/, "youtube"],
  [/instagram|^ig$/, "instagram"],
  [/linkedin|lnkd\.in/, "linkedin"],
  [/whatsapp|wa\.me|^wa$/, "whatsapp"],
  [/google|bing|yahoo|duckduckgo|ecosia|^search$|cpc|organic/, "buscador"],
  [/mail|newsletter|correo|mailchimp|brevo|zoho/, "correo"],
  [/blog/, "blog"],
];
const match = (v: string | null | undefined): Channel | null => {
  const s = (v ?? "").toLowerCase().trim();
  if (!s) return null;
  for (const [re, ch] of RULES) if (re.test(s)) return ch;
  return null;
};
const blogSlug = (path: string | null | undefined) => (path ?? "").match(/^\/blog\/([a-z0-9-]+)/)?.[1] ?? null;
const pathOf = (u: string | null | undefined) => {
  if (!u) return null;
  try { return new URL(u, "https://x.invalid").pathname; } catch { return null; }
};

export function originOf(c: OriginInput): { channel: Channel; article: string | null } {
  const touch = c.firstTouch ?? c.visitorTouch;
  const utms = { ...(c.visitorTouch?.utms ?? {}), ...(touch?.utms ?? {}) };
  const landing = pathOf(c.visitorTouch?.landing) ?? pathOf(touch?.page);
  const article = blogSlug(landing) ?? (/^blog[-_]/.test(c.firstUtmContent ?? utms.utm_content ?? "") ? (c.firstUtmContent ?? utms.utm_content)!.replace(/^blog[-_]/, "") : null);
  if (c.originChannel && CHANNELS.some((x) => x.value === c.originChannel)) return { channel: c.originChannel as Channel, article };
  const fromUtm = match(c.firstUtmSource ?? utms.utm_source) ?? match(c.firstUtmMedium ?? utms.utm_medium);
  if (fromUtm) return { channel: fromUtm, article };
  const ref = c.visitorTouch?.referrerHost ?? touch?.referrerHost;
  const fromRef = match(ref);
  if (fromRef) return { channel: fromRef, article };
  if (article) return { channel: "blog", article };
  if (ref && !/agrodevec|terra-?link|localhost/.test(ref)) return { channel: "referido", article };
  return { channel: "directo", article };
}

/** Enlace para publicar en un canal con su marca de origen (lo arma el CRM en Dashboard → Origen). */
export function taggedLink(siteUrl: string, path: string, channel: Channel, campaign: string, content?: string) {
  const u = new URL(path.startsWith("/") ? path : `/${path}`, siteUrl);
  u.searchParams.set("utm_source", channel);
  u.searchParams.set("utm_medium", channel === "correo" ? "email" : channel === "blog" ? "blog" : "social");
  u.searchParams.set("utm_campaign", campaign);
  if (content) u.searchParams.set("utm_content", content);
  return u.toString();
}
