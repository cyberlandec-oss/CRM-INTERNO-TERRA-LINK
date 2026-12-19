"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { site } from "@/content/marketing/site";
import { getConsent, OPEN_CONSENT_EVENT, openConsentPreferences, saveConsent } from "@/lib/consent/consent";

/** Banner de consentimiento (NFR06). “Rechazar” con el mismo peso visual que “Aceptar”. */
export function ConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [configuring, setConfiguring] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const titleId = useId();
  const copy = site.consent;

  useEffect(() => {
    const current = getConsent();
    if (!current) setVisible(true);
    else {
      setAnalytics(current.analytics);
      setMarketing(current.marketing);
    }
    const open = () => {
      const state = getConsent();
      setAnalytics(state?.analytics ?? false);
      setMarketing(state?.marketing ?? false);
      setConfiguring(true);
      setVisible(true);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, open);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, open);
  }, []);

  if (!visible) return null;

  const decide = (a: boolean, m: boolean) => {
    const before = getConsent();
    const decision = a && m ? "todas" : before?.analytics && !a ? "revocado" : !a && !m ? "rechazo" : "personalizado";
    saveConsent(a, m);
    // MKT-15: conteo anónimo de la decisión; sin analítica se borran agrodevec_vid, agrodevec_cid y el recorrido en el CRM
    if (!a) { try { window.localStorage.removeItem("agrodevec.visit_session"); window.localStorage.removeItem("agtech.visit_session"); } catch { /* */ } }
    void fetch("/api/consent", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ analytics: a, marketing: m, decision }), keepalive: true }).catch(() => undefined);
    setVisible(false);
    setConfiguring(false);
  };

  return (
    <div className="consent" role="region" aria-labelledby={titleId}>
      <div className="consent__inner">
        <h2 id={titleId} className="visually-hidden">{copy.title}</h2>
        <p className="consent__text">
          {copy.text} <Link href="/cookies">{copy.link}</Link>
        </p>

        {configuring && (
          <fieldset className="consent__panel">
            <legend className="visually-hidden">{copy.title}</legend>
            <label className="consent__option">
              <input type="checkbox" checked disabled />
              <span><strong>{copy.categories.necessary.title}</strong> — {copy.categories.necessary.text}</span>
            </label>
            <label className="consent__option">
              <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} />
              <span><strong>{copy.categories.analytics.title}</strong> — {copy.categories.analytics.text}</span>
            </label>
            <label className="consent__option">
              <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
              <span><strong>{copy.categories.marketing.title}</strong> — {copy.categories.marketing.text}</span>
            </label>
          </fieldset>
        )}

        <div className="consent__actions">
          {configuring ? (
            <button type="button" className="btn btn--primary" onClick={() => decide(analytics, marketing)}>{copy.save}</button>
          ) : (
            <button type="button" className="btn btn--ghost" onClick={() => setConfiguring(true)}>{copy.configure}</button>
          )}
          <button type="button" className="btn btn--secondary" onClick={() => decide(false, false)}>{copy.reject}</button>
          <button type="button" className="btn btn--secondary" onClick={() => decide(true, true)}>{copy.accept}</button>
        </div>
      </div>
    </div>
  );
}

export function ConsentPreferencesButton({ label }: { label: string }) {
  return (
    <button type="button" className="linklike" onClick={openConsentPreferences}>
      {label}
    </button>
  );
}
