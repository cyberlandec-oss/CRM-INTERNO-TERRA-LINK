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

const KEY = "agtech.consent.v1";
export const CONSENT_EVENT = "agtech:consent-changed";
export const OPEN_CONSENT_EVENT = "agtech:open-consent";

export function getConsent(): ConsentState | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ConsentState) : null;
  } catch {
    return null;
  }
}

export function saveConsent(analytics: boolean, marketing: boolean): ConsentState {
  const state: ConsentState = { necessary: true, analytics, marketing, decidedAt: new Date().toISOString() };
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
