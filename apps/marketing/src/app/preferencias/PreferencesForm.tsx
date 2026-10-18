"use client";

import { useEffect, useState } from "react";
import { track } from "@/lib/analytics/track";

const OPTIONS = [
  { value: "todo", label: "Recibir todo", text: "Recursos, guías y novedades de AG TECH EC y Terra Link. Como máximo un correo cada 3 días." },
  { value: "solo_recursos", label: "Solo recursos nuevos", text: "Un aviso cuando publiquemos una guía o checklist nuevo." },
  { value: "baja", label: "Darme de baja", text: "No volverá a recibir correos de marketing. Seguiremos respondiendo si nos escribe." },
];

/** Centro de preferencias: se llega desde el enlace de cada correo (?email=…). */
export function PreferencesForm() {
  const [email, setEmail] = useState("");
  const [choice, setChoice] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromLink = params.get("email");
    if (fromLink) setEmail(fromLink);
    if (params.get("accion") === "baja") setChoice("baja");
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) { setError("Indique el correo en el que recibe nuestros mensajes."); return; }
    if (!choice) { setError("Elija una opción."); return; }
    setError("");
    setStatus("sending");
    const website = String(new FormData(event.currentTarget).get("website") ?? "");
    try {
      const response = await fetch("/api/preferences", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, choice, website }) });
      if (!response.ok) throw new Error();
      track("PREFERENCES_UPDATED", { section: "preferencias", cta_id: `preferences_${choice}` });
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="form-success" role="status">
        <h2>{choice === "baja" ? "Listo. Le dimos de baja." : "Listo. Guardamos sus preferencias."}</h2>
        <p>{choice === "baja" ? "No recibirá más correos de marketing. El cambio puede tardar hasta 48 horas en aplicarse en todos nuestros envíos." : "Recibirá solo el contenido que eligió."}</p>
      </div>
    );
  }

  return (
    <form className="form" noValidate onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="pref-email">Correo electrónico</label>
        <input id="pref-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <fieldset className="pref-options">
        <legend>¿Qué quiere recibir?</legend>
        {OPTIONS.map((option) => (
          <label key={option.value} className={`diag__option ${choice === option.value ? "is-checked" : ""}`}>
            <input type="radio" name="choice" value={option.value} checked={choice === option.value} onChange={() => setChoice(option.value)} />
            <span><strong>{option.label}</strong><br /><span className="field__hint">{option.text}</span></span>
          </label>
        ))}
      </fieldset>
      <div className="form__honeypot" aria-hidden="true"><label htmlFor="website">No completar</label><input id="website" name="website" tabIndex={-1} autoComplete="off" /></div>
      {error && <p className="field__error" role="alert">{error}</p>}
      {status === "error" && <div className="alert alert--error" role="alert">No pudimos guardar el cambio. Inténtelo de nuevo en unos minutos.</div>}
      <button type="submit" className="btn btn--primary" disabled={status === "sending"}>{status === "sending" ? "Guardando…" : "Guardar preferencias"}</button>
      <p className="field__hint">
        Usamos su correo solo para aplicar esta preferencia. Más información en la{" "}
        <a href="/privacidad#comunicaciones" target="_blank" rel="noopener">política de privacidad<span className="visually-hidden"> (se abre en una pestaña nueva)</span></a>.
      </p>
    </form>
  );
}
