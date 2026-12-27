/**
 * Consentimiento de cookies en las landings: misma clave, forma y textos que el sitio (apps/marketing/src/lib/consent).
 * Las landings no tienen analítica propia: la única categoría opcional es Marketing (píxeles de LinkedIn y Meta).
 */
export type ConsentState = { necessary: true; analytics: boolean; marketing: boolean; decidedAt: string };

const KEY = "agrodevec.consent.v1";
export const CONSENT_EVENT = "agrodevec:consent-changed";
export const OPEN_CONSENT_EVENT = "agrodevec:open-consent";

export function getConsent(): ConsentState | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ConsentState) : null;
  } catch {
    return null;
  }
}

export function saveConsent(marketing: boolean): ConsentState {
  const state: ConsentState = { necessary: true, analytics: false, marketing, decidedAt: new Date().toISOString() };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* se mantiene solo en memoria */
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: state }));
  return state;
}

export function openConsentPreferences(): void {
  window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}

/** Señal «Global Privacy Control» del navegador: si está activa, no se carga ningún píxel aunque se acepte. */
export function gpcActive(): boolean {
  return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}
