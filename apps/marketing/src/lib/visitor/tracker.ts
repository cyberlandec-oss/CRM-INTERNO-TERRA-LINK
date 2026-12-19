/**
 * MKT-15 · Registro de visitas para el CRM (cliente). Solo funciona con consentimiento de analítica y sin
 * Global Privacy Control. Envía: vista de página, tiempo visible y desplazamiento al salir (lectura) y clics en CTA.
 * Sin texto de formularios, sin datos personales: rutas, título, referencia y UTM.
 */
import { CONSENT_EVENT, getConsent } from "@/lib/consent/consent";
import { utmsFromSearch } from "@/lib/attribution/utm";

const SESSION_KEY = "agrodevec.visit_session";
const SESSION_IDLE_MS = 30 * 60_000;

declare global {
  interface Navigator { globalPrivacyControl?: boolean }
}

export function trackingAllowed(): boolean {
  if (typeof window === "undefined") return false;
  if (navigator.globalPrivacyControl === true) return false;
  return getConsent()?.analytics === true;
}

/** Cabeceras para los formularios: indican al servidor si puede guardar la cookie de seguimiento del contacto. */
export function consentHeaders(): Record<string, string> {
  return trackingAllowed() ? { "x-agrodevec-analytics": "1" } : {};
}

/** Sesión de visita: 30 minutos de inactividad, compartida entre pestañas (almacenamiento local, solo con permiso). */
function visitSession(): { id: string; isNew: boolean } {
  const now = Date.now();
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    const cur = raw ? (JSON.parse(raw) as { id: string; last: number }) : null;
    if (cur && now - cur.last < SESSION_IDLE_MS) {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify({ id: cur.id, last: now }));
      return { id: cur.id, isNew: false };
    }
    const id = crypto.randomUUID();
    window.localStorage.setItem(SESSION_KEY, JSON.stringify({ id, last: now }));
    return { id, isNew: true };
  } catch {
    return { id: "sin-almacenamiento", isNew: false };
  }
}

function send(payload: Record<string, unknown>, beacon = false) {
  const body = JSON.stringify({ consent: true, ...payload });
  try {
    if (beacon && navigator.sendBeacon) {
      navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
      return;
    }
    void fetch("/api/track", { method: "POST", body, keepalive: true, credentials: "same-origin", headers: { "content-type": "application/json" } }).catch(() => undefined);
  } catch { /* nunca rompe la navegación */ }
}

// ---- Medición de la página actual: tiempo visible y desplazamiento máximo
let current: { path: string; title: string; visibleMs: number; since: number | null; maxScroll: number; sent: boolean } | null = null;

function scrollPct(): number {
  const el = document.documentElement;
  const max = el.scrollHeight - window.innerHeight;
  return max <= 0 ? 100 : Math.round(Math.min(100, (window.scrollY / max) * 100));
}

function flushEngagement() {
  if (!current || current.sent) return;
  if (current.since !== null) { current.visibleMs += Date.now() - current.since; current.since = null; }
  const seconds = Math.round(current.visibleMs / 1000);
  current.sent = true;
  if (seconds >= 5 && trackingAllowed()) {
    send({ type: "page_engaged", path: current.path, title: current.title, seconds, scroll: current.maxScroll, sessionId: visitSession().id }, true);
  }
}

let listening = false;
function ensureListeners() {
  if (listening) return;
  listening = true;
  document.addEventListener("visibilitychange", () => {
    if (!current) return;
    if (document.visibilityState === "hidden") {
      if (current.since !== null) { current.visibleMs += Date.now() - current.since; current.since = null; }
      flushEngagement();
    } else if (!current.sent) current.since = Date.now();
  });
  window.addEventListener("pagehide", flushEngagement);
  window.addEventListener("scroll", () => { if (current) current.maxScroll = Math.max(current.maxScroll, scrollPct()); }, { passive: true });
  // Si la persona acepta la analítica en esta página, se registra la vista actual
  window.addEventListener(CONSENT_EVENT, () => { if (trackingAllowed() && current && !current.sent) sendView(current.path, current.title, true); });
}

function sendView(path: string, title: string, fromConsent = false) {
  const session = visitSession();
  send({
    type: "page_view",
    path,
    title,
    sessionId: session.id,
    referrer: session.isNew || fromConsent ? document.referrer || undefined : undefined,
    utms: utmsFromSearch(window.location.search),
    device: window.matchMedia("(max-width: 767px)").matches ? "movil" : "escritorio",
  });
}

/** Llamar en cada cambio de ruta (layout). */
export function trackPageView(path: string) {
  if (typeof window === "undefined") return;
  ensureListeners();
  flushEngagement(); // cierra la página anterior (navegación interna)
  // El título se lee un instante después: el nuevo <title> llega tras la navegación
  current = { path, title: "", visibleMs: 0, since: document.visibilityState === "visible" ? Date.now() : null, maxScroll: 0, sent: false };
  const snapshot = current;
  window.setTimeout(() => {
    snapshot.title = document.title.slice(0, 160);
    if (trackingAllowed() && current === snapshot) sendView(path, snapshot.title);
  }, 300);
}

/** Clics en CTA y otros eventos de interés (se llama desde la capa de analítica, ya con permiso). */
export function trackCta(event: string, ctaId?: string) {
  if (!trackingAllowed()) return;
  send({ type: "cta", path: window.location.pathname, event, ctaId, sessionId: visitSession().id }, true);
}
