"use client";

import { useEffect, useId, useState } from "react";
import { getConsent, OPEN_CONSENT_EVENT, openConsentPreferences, saveConsent } from "@/lib/consent";

/**
 * Aviso de cookies: el mismo del sitio (textos, categorías y «Rechazar» con el mismo peso que «Aceptar»), adaptado
 * a las landings, que no tienen analítica propia. La categoría opcional es Marketing: píxeles de LinkedIn y Meta.
 */
const COPY = {
  title: "Preferencias de cookies",
  text: "Usamos cookies necesarias para que esta página funcione y, con su permiso, cookies de marketing de LinkedIn y Meta para medir los anuncios que le trajeron aquí.",
  link: "Más información",
  configure: "Configurar",
  reject: "Rechazar",
  accept: "Aceptar",
  save: "Guardar preferencias",
  necessary: { title: "Necesarias", text: "Permiten el funcionamiento básico de la página y recuerdan esta decisión. Siempre activas." },
  marketing: { title: "Marketing", text: "Píxeles de LinkedIn y Meta: miden qué anuncio le trajo aquí y si envió el formulario, para mejorar nuestras campañas y mostrarle anuncios relacionados. No les enviamos su nombre ni su correo." },
};

export function ConsentBanner({ cookiesUrl }: { cookiesUrl: string }) {
  const [visible, setVisible] = useState(false);
  const [configuring, setConfiguring] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const titleId = useId();

  useEffect(() => {
    const current = getConsent();
    if (!current) setVisible(true);
    else setMarketing(current.marketing);
    const open = () => {
      setMarketing(getConsent()?.marketing ?? false);
      setConfiguring(true);
      setVisible(true);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, open);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, open);
  }, []);

  if (!visible) return null;

  const decide = (m: boolean) => {
    const before = getConsent();
    const decision = m ? "todas" : before?.marketing ? "revocado" : "rechazo";
    saveConsent(m);
    void fetch("/api/consent", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ decision }), keepalive: true }).catch(() => undefined);
    setVisible(false);
    setConfiguring(false);
  };

  return (
    <div className="lp-consent" role="region" aria-labelledby={titleId}>
      <h2 id={titleId} className="lp-vh">{COPY.title}</h2>
      <p className="lp-consent__text">
        {COPY.text} {cookiesUrl && <a href={cookiesUrl} target="_blank" rel="noopener">{COPY.link}</a>}
      </p>
      {configuring && (
        <fieldset className="lp-consent__panel">
          <legend className="lp-vh">{COPY.title}</legend>
          <label className="lp-check"><input type="checkbox" checked disabled /><span><strong>{COPY.necessary.title}</strong> — {COPY.necessary.text}</span></label>
          <label className="lp-check"><input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} /><span><strong>{COPY.marketing.title}</strong> — {COPY.marketing.text}</span></label>
        </fieldset>
      )}
      <div className="lp-consent__actions">
        {configuring ? (
          <button type="button" className="lp-btn lp-btn--sm lp-btn--dark" onClick={() => decide(marketing)}>{COPY.save}</button>
        ) : (
          <button type="button" className="lp-btn lp-btn--sm lp-btn--link" onClick={() => setConfiguring(true)}>{COPY.configure}</button>
        )}
        <button type="button" className="lp-btn lp-btn--sm lp-btn--outline" onClick={() => decide(false)}>{COPY.reject}</button>
        <button type="button" className="lp-btn lp-btn--sm lp-btn--outline" onClick={() => decide(true)}>{COPY.accept}</button>
      </div>
    </div>
  );
}

export function ConsentPreferencesButton() {
  return <button type="button" className="lp-linklike" onClick={openConsentPreferences}>Preferencias de cookies</button>;
}
