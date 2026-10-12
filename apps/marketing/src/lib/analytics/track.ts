/**
 * Capa de analítica con adaptador intercambiable (H01-BACKLOG-DETAIL T020, DEC-02).
 * - Sin consentimiento de analítica: los eventos quedan en una cola local y no salen del navegador.
 * - Con consentimiento: se entregan al adaptador activo.
 * Adaptador inicial: window.dataLayer (compatible con GTM/GA4) + consola en desarrollo.
 */
import { CONSENT_EVENT, getConsent } from "@/lib/consent/consent";
import { getCurrentUtms, getSessionId } from "@/lib/attribution/utm";
import type { AnalyticsEventName, AnalyticsPayload, TrackInput } from "./events";

type Adapter = (payload: AnalyticsPayload) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

const dataLayerAdapter: Adapter = (payload) => {
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event: payload.event_name, ...payload });
};

const devAdapter: Adapter = (payload) => {
  if (process.env.NODE_ENV !== "production") console.info("[analytics]", payload.event_name, payload);
};

/** Envía al CRM las señales de interés de contactos ya identificados (el servidor descarta si no hay cookie del CRM). */
const CRM_EVENTS = new Set(["SOLUTION_PAGE_VIEWED", "INTEGRATION_CTA_CLICKED", "WHATSAPP_CLICKED", "DIAGNOSIS_STARTED"]);
const crmAdapter: Adapter = (payload) => {
  if (!CRM_EVENTS.has(payload.event_name)) return;
  const data = JSON.stringify({ event: payload.event_name, page: payload.page, cta_id: payload.cta_id });
  if (navigator.sendBeacon) navigator.sendBeacon("/api/events", new Blob([data], { type: "application/json" }));
  else void fetch("/api/events", { method: "POST", body: data, keepalive: true, headers: { "content-type": "application/json" } });
};

let adapters: Adapter[] = [dataLayerAdapter, crmAdapter, devAdapter];
const queue: AnalyticsPayload[] = [];
let listening = false;

export function setAnalyticsAdapters(next: Adapter[]): void {
  adapters = next;
}

function deliver(payload: AnalyticsPayload): void {
  for (const adapter of adapters) {
    try {
      adapter(payload);
    } catch {
      /* un adaptador no debe romper la navegación */
    }
  }
}

function flushIfAllowed(): void {
  if (!getConsent()?.analytics) return;
  while (queue.length) deliver(queue.shift()!);
}

function ensureListener(): void {
  if (listening || typeof window === "undefined") return;
  listening = true;
  window.addEventListener(CONSENT_EVENT, () => {
    if (getConsent()?.analytics) flushIfAllowed();
    else queue.length = 0;
  });
}

export function track(eventName: AnalyticsEventName, input: TrackInput): void {
  if (typeof window === "undefined") return;
  ensureListener();
  const payload: AnalyticsPayload = {
    event_name: eventName,
    timestamp: new Date().toISOString(),
    page: window.location.pathname,
    session_id: getSessionId(),
    ...getCurrentUtms(),
    ...input,
  };
  if (getConsent()?.analytics) deliver(payload);
  else {
    devAdapter(payload);
    queue.push(payload);
    if (queue.length > 50) queue.shift();
  }
}
