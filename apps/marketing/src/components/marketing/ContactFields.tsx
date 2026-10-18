"use client";

import { COMPANY_TYPES, MARKETS, TRACEABILITY_STATUS, type FieldErrors, type FieldName } from "@/lib/leads/validation";
import { PrivacyNotice } from "@/components/marketing/PrivacyNotice";

/** Los 8 campos del formulario inicial + consentimiento (MKT-00 §5). Compartido por LeadForm y el diagnóstico. */
export function ContactFields({ errors, withMessage, messageLabel }: { errors: FieldErrors; withMessage?: boolean; messageLabel?: string }) {
  const describedBy = (key: FieldName) => (errors[key] ? `${key}-error` : undefined);
  const error = (key: FieldName) => (errors[key] ? <span id={`${key}-error`} className="field__error">{errors[key]}</span> : null);
  const input = (name: FieldName, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} aria-invalid={!!errors[name]} aria-describedby={describedBy(name)} {...props} />
      {error(name)}
    </div>
  );
  const select = (name: FieldName, label: string, options: readonly { value: string; label: string }[]) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <select id={name} name={name} defaultValue="" aria-invalid={!!errors[name]} aria-describedby={describedBy(name)}>
        <option value="" disabled>Seleccione una opción</option>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      {error(name)}
    </div>
  );

  return (
    <>
      <div className="form__row">
        {input("firstName", "Nombre", { autoComplete: "given-name" })}
        {input("lastName", "Apellido", { autoComplete: "family-name" })}
      </div>
      <div className="form__row">
        {input("company", "Empresa u organización", { autoComplete: "organization" })}
        {input("jobTitle", "Cargo", { autoComplete: "organization-title" })}
      </div>
      {input("email", "Correo corporativo", { type: "email", autoComplete: "email", inputMode: "email" })}
      <div className="form__row">
        {select("companyType", "Tipo de empresa", COMPANY_TYPES)}
        {select("market", "Mercado o destino principal", MARKETS)}
      </div>
      {select("traceabilityStatus", "Estado actual de su trazabilidad", TRACEABILITY_STATUS)}

      {withMessage && (
        <div className="field">
          <label htmlFor="message">{messageLabel ?? "Mensaje"} <span className="field__hint">(opcional)</span></label>
          <textarea id="message" name="message" maxLength={1000} aria-invalid={!!errors.message} aria-describedby={describedBy("message")} />
          {error("message")}
        </div>
      )}

      <div className="form__honeypot" aria-hidden="true">
        <label htmlFor="website">No completar este campo</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="field">
        <label className="check">
          <input type="checkbox" name="consent" aria-invalid={!!errors.consent} aria-describedby={describedBy("consent")} />
          <span>
            He leído la <a href="/privacidad" target="_blank" rel="noopener">política de privacidad<span className="visually-hidden"> (se abre en una pestaña nueva)</span></a> y autorizo a AG TECH EC a tratar estos datos para responder a mi solicitud.
          </span>
        </label>
        {error("consent")}
      </div>

      <label className="check">
        <input type="checkbox" name="marketingOptIn" />
        <span>Quiero recibir por correo recursos y novedades sobre trazabilidad. Puedo darme de baja en cualquier momento. <span className="field__hint">(opcional)</span></span>
      </label>

      <PrivacyNotice />
    </>
  );
}

/** Lee los 8 campos + consentimiento de un FormData. */
export function readContact(data: FormData) {
  const value = (name: string) => String(data.get(name) ?? "");
  return {
    firstName: value("firstName"),
    lastName: value("lastName"),
    company: value("company"),
    jobTitle: value("jobTitle"),
    email: value("email"),
    companyType: value("companyType"),
    market: value("market"),
    traceabilityStatus: value("traceabilityStatus"),
    message: value("message"),
    consent: data.get("consent") === "on",
    marketingOptIn: data.get("marketingOptIn") === "on",
    website: value("website"),
  };
}
