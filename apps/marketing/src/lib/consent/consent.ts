/**
 * Preferencias de consentimiento (NFR06). Categorías: necessary / analytics / marketing.
 * Preparado para integrarse después con MARKETING_SUPPRESSED en el CRM.
 */
export type ConsentState = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  decidedAt: string;
};

const KEY = "agrodevec.consent.v1";
/** Clave anterior a la marca AGRODEVEC: la decisión ya tomada se respeta y se traslada a la clave nueva. */
const LEGACY_KEY = "agtech.consent.v1";
export const CONSENT_EVENT = "agrodevec:consent-changed";
export const OPEN_CONSENT_EVENT = "agrodevec:open-consent";

export function getConsent(): ConsentState | null {
  try {
    let raw = window.localStorage.getItem(KEY);
    if (!raw) {
      raw = window.localStorage.getItem(LEGACY_KEY);
      if (raw) {
        window.localStorage.setItem(KEY, raw);
        window.localStorage.removeItem(LEGACY_KEY);
      }
    }
    return raw ? (JSON.parse(raw) as ConsentState) : null;
  } catch {
    return null;
  }
}

export function saveConsent(analytics: boolean, marketing: boolean): ConsentState {
  const state: ConsentState = { necessary: true, analytics, marketing, decidedAt: new Date().toISOString() };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
    window.localStorage.removeItem(LEGACY_KEY);
  } catch {
    /* se mantiene solo en memoria */
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: state }));
  return state;
}

export function openConsentPreferences(): void {
  window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}
