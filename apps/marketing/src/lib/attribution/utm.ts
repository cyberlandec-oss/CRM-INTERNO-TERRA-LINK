/**
 * Captura y propagación de UTMs (H01-BACKLOG-DETAIL T025b, T026).
 * - first_touch: se guarda una sola vez por sesión.
 * - last_touch: se actualiza en cada aterrizaje con UTMs nuevos.
 * Sin PII. Todo en sessionStorage, protegido con try/catch.
 */
export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;
export type UtmKey = (typeof UTM_KEYS)[number];
export type Utms = Partial<Record<UtmKey, string>>;

export type Touch = {
  utms: Utms;
  page: string;
  section?: string;
  cta_id?: string;
  at: string;
};

const FIRST = "agrodevec.first_touch";
const LAST = "agrodevec.last_touch";
const SESSION = "agrodevec.session_id";

function read<T>(key: string): T | null {
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* almacenamiento no disponible: se ignora */
  }
}

export function getSessionId(): string {
  const existing = read<string>(SESSION);
  if (existing) return existing;
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `s-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  write(SESSION, id);
  return id;
}

export function utmsFromSearch(search: string): Utms {
  const params = new URLSearchParams(search);
  const utms: Utms = {};
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value) utms[key] = value.slice(0, 120);
  }
  return utms;
}

/** Llamar en cada carga de página. */
export function captureLanding(): void {
  const utms = utmsFromSearch(window.location.search);
  const touch: Touch = { utms, page: window.location.pathname, at: new Date().toISOString() };
  if (!read<Touch>(FIRST)) write(FIRST, touch);
  if (Object.keys(utms).length === 0) return;
  // Solo un aterrizaje con UTM distintos crea un nuevo last_touch; así no se pierde el CTA que trajo al visitante
  // cuando los UTM viajan propagados entre páginas internas.
  const last = read<Touch>(LAST);
  if (!last || JSON.stringify(last.utms) !== JSON.stringify(utms)) write(LAST, touch);
}

/** Registra el CTA que originó la navegación hacia una conversión. */
export function recordCtaTouch(section: string, ctaId: string): void {
  const last = read<Touch>(LAST) ?? read<Touch>(FIRST);
  write(LAST, {
    utms: last?.utms ?? {},
    page: window.location.pathname,
    section,
    cta_id: ctaId,
    at: new Date().toISOString(),
  } satisfies Touch);
}

export function getAttribution(): { first_touch: Touch | null; last_touch: Touch | null } {
  return { first_touch: read<Touch>(FIRST), last_touch: read<Touch>(LAST) };
}

export function getCurrentUtms(): Utms {
  const stored = read<Touch>(LAST)?.utms ?? read<Touch>(FIRST)?.utms;
  if (stored && Object.keys(stored).length > 0) return stored;
  return typeof window === "undefined" ? {} : utmsFromSearch(window.location.search);
}

/** Añade los UTMs persistidos a un destino interno. Nunca a enlaces externos ni anclas. */
export function withUtms(href: string): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const utms = getCurrentUtms();
  if (Object.keys(utms).length === 0) return href;
  const [pathAndQuery, hash] = href.split("#");
  const url = new URL(pathAndQuery, "http://local");
  for (const [key, value] of Object.entries(utms)) {
    if (value && !url.searchParams.has(key)) url.searchParams.set(key, value);
  }
  return `${url.pathname}${url.search}${hash ? `#${hash}` : ""}`;
}
