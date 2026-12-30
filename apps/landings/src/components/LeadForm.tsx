"use client";

import { useEffect, useRef, useState } from "react";
import { COMPANY_TYPES, FREE_EMAIL, MARKETS, TRACEABILITY_STATUS, validateLead } from "@/lib/opciones";
import { trackDemo, trackLead } from "@/lib/pixels";
import { PENDIENTE_KEY } from "@/campanas/video-demo";

type Touch = { utms: Record<string, string>; page: string; section: string; cta_id: string; at: string };
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;
const FIRST = "lp.first_touch";

/** Atribución de la visita: UTM del anuncio + página de la landing (MKT-02). Primer toque por sesión. */
function attribution(campana: string): { first_touch: Touch; last_touch: Touch } {
  const q = new URLSearchParams(location.search);
  const utms: Record<string, string> = {};
  for (const k of UTM_KEYS) {
    const v = q.get(k);
    if (v) utms[k] = v.slice(0, 120).toLowerCase();
  }
  const last: Touch = { utms, page: `lp:/${campana}`, section: "landing", cta_id: `lp_${campana}_form`, at: new Date().toISOString() };
  let first = last;
  try {
    const saved = sessionStorage.getItem(FIRST);
    if (saved) first = JSON.parse(saved) as Touch;
    else sessionStorage.setItem(FIRST, JSON.stringify(last));
  } catch {
    /* sin almacenamiento: primer toque = último */
  }
  return { first_touch: first, last_touch: last };
}

const STEP1 = ["firstName", "lastName", "email"] as const;
type State = { kind: "form" } | { kind: "sending" } | { kind: "sent"; email: string; pendingId: string; testLink?: string } | { kind: "error"; message: string };

const ERRORS: Record<string, string> = {
  rate_limited: "Demasiados intentos seguidos. Espere unos minutos y vuelva a intentarlo.",
  too_many: "Ya enviamos varios correos a esta dirección hoy. Revise su bandeja (y la de correo no deseado).",
  email_failed: "No pudimos enviar el correo de confirmación. Revise la dirección o inténtelo más tarde.",
  crm_not_configured: "El formulario aún no está conectado. Escríbanos por WhatsApp y le atendemos.",
};

type Oferta = { tipo: "recurso" | "demo"; titulo: string; para: string; detalle: string };

export function LeadForm({ campana, cta, oferta, garantias, privacidad }: { campana: string; cta: string; oferta: Oferta; garantias: string[]; privacidad: string }) {
  const demo = oferta.tipo === "demo";
  const [step, setStep] = useState<1 | 2>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<State>({ kind: "form" });
  const [freeMail, setFreeMail] = useState(false);
  const [resend, setResend] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const attr = useRef<ReturnType<typeof attribution> | null>(null);

  useEffect(() => {
    attr.current = attribution(campana);
  }, [campana]);

  function read() {
    const d = new FormData(formRef.current!);
    const s = (k: string) => String(d.get(k) ?? "").trim();
    return {
      firstName: s("firstName"), lastName: s("lastName"), email: s("email"), company: s("company"), jobTitle: s("jobTitle"),
      companyType: s("companyType"), market: s("market"), traceabilityStatus: s("traceabilityStatus"),
      consent: d.get("consent") === "on", marketingOptIn: d.get("marketingOptIn") === "on", website: s("website"), message: s("message").slice(0, 1000),
    };
  }

  function focusFirst(errs: Record<string, string>) {
    const k = Object.keys(errs)[0];
    if (k) (formRef.current?.querySelector(`[name="${k}"]`) as HTMLElement | null)?.focus();
  }

  function next() {
    const all = validateLead(read());
    const errs = Object.fromEntries(Object.entries(all).filter(([k]) => (STEP1 as readonly string[]).includes(k)));
    setErrors(errs);
    if (Object.keys(errs).length) return focusFirst(errs);
    setStep(2);
    requestAnimationFrame(() => (formRef.current?.querySelector('[name="company"]') as HTMLElement | null)?.focus());
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (step === 1) return next();
    const data = read();
    const errs = validateLead(data);
    setErrors(errs);
    if (Object.keys(errs).length) {
      if (Object.keys(errs).some((k) => (STEP1 as readonly string[]).includes(k))) setStep(1);
      return focusFirst(errs);
    }
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...data, campana, attribution: attr.current ?? attribution(campana) }) });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fields?: Record<string, string>; pendingId?: string; email?: string; testLink?: string };
      if (res.ok && body.ok) {
        const eventId = body.pendingId || crypto.randomUUID();
        if (demo) trackDemo(campana, eventId);
        else trackLead(campana, eventId);
        if (demo) {
          // Demostración guiada: se abre de inmediato la landing del video completo; el aviso «confirme su correo»
          // y el reenvío viajan en sessionStorage (nunca en la URL).
          try {
            sessionStorage.setItem(PENDIENTE_KEY, JSON.stringify({ email: body.email || data.email, pendingId: body.pendingId ?? "", testLink: body.testLink }));
          } catch {
            /* sin almacenamiento: la página del video se abre sin el aviso */
          }
          window.location.assign(`/demostracion-en-video${location.search}`);
          return;
        }
        return setState({ kind: "sent", email: body.email || data.email, pendingId: body.pendingId ?? "", testLink: body.testLink });
      }
      if (body.error === "validation" && body.fields) {
        setErrors(body.fields);
        setState({ kind: "form" });
        if (Object.keys(body.fields).some((k) => (STEP1 as readonly string[]).includes(k))) setStep(1);
        return;
      }
      setState({ kind: "error", message: ERRORS[body.error ?? ""] ?? "No pudimos enviar el formulario. Inténtelo de nuevo en un momento." });
    } catch {
      setState({ kind: "error", message: "Sin conexión. Revise su internet e inténtelo de nuevo." });
    }
  }

  async function reenviar(pendingId: string) {
    setResend("Enviando…");
    const res = await fetch("/api/reenviar", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pendingId }) }).catch(() => null);
    const body = (await res?.json().catch(() => ({}))) as { ok?: boolean; waitSeconds?: number } | undefined;
    if (body?.ok) setResend("Listo: le enviamos un correo nuevo.");
    else if (body?.waitSeconds) setResend(`Espere ${body.waitSeconds} s para pedir otro.`);
    else setResend("No se pudo reenviar ahora. Inténtelo más tarde.");
  }

  if (state.kind === "sent") {
    return (
      <div className="lp-form lp-form--done" role="status" aria-live="polite">
        <div className="lp-mail" aria-hidden>
          <svg viewBox="0 0 48 48" width="48" height="48"><rect x="4" y="10" width="40" height="28" rx="5" fill="none" stroke="currentColor" strokeWidth="3" /><path d="M6 13l18 13 18-13" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
        </div>
        <h2>Revise su correo</h2>
        <p>Enviamos un enlace a <strong>{state.email}</strong>. {demo ? <>Ábralo para confirmar su solicitud de <strong>demostración</strong>; después un especialista le escribe para agendarla.</> : <>Ábralo para confirmar y descargar <strong>{oferta.titulo}</strong> al instante.</>}</p>
        <p className="lp-form__small">¿No lo ve? Revise la carpeta de correo no deseado o promociones. El enlace vale 24 horas.</p>
        {state.pendingId && <button type="button" className="lp-btn lp-btn--ghost" onClick={() => reenviar(state.pendingId)}>Reenviar el correo</button>}
        {resend && <p className="lp-form__small">{resend}</p>}
        {state.testLink && <p className="lp-form__test">Modo prueba (sin servidor de correo): <a href={state.testLink}>abrir el enlace de confirmación</a></p>}
      </div>
    );
  }

  const err = (k: string) => (errors[k] ? <span className="lp-err" id={`e-${k}`}>{errors[k]}</span> : null);
  const aria = (k: string) => (errors[k] ? { "aria-invalid": true as const, "aria-describedby": `e-${k}` } : {});
  const sending = state.kind === "sending";

  return (
    <form
      ref={formRef}
      className="lp-form"
      onSubmit={submit}
      noValidate
      // Al corregir un campo, su aviso desaparece.
      onChange={(e) => {
        const n = (e.target as unknown as { name?: string }).name ?? "";
        if (errors[n]) setErrors((x) => Object.fromEntries(Object.entries(x).filter(([k]) => k !== n)));
      }}
    >
      <div className="lp-form__head">
        <p className="lp-form__eyebrow"><span className="lp-live" aria-hidden />{demo ? oferta.detalle : "Descarga gratuita"}</p>
        <h2>{oferta.titulo}</h2>
        <div className="lp-progress" aria-label={`Paso ${step} de 2`}>
          <span className={step >= 1 ? "on" : ""} /><span className={step >= 2 ? "on" : ""} />
          <em>Paso {step} de 2</em>
        </div>
      </div>

      <div className="lp-hp" aria-hidden><label>Sitio web <input name="website" tabIndex={-1} autoComplete="off" /></label></div>

      <fieldset hidden={step !== 1} className="lp-fs">
        <legend className="lp-vh">Sus datos</legend>
        <div className="lp-row2">
          <label className="lp-field"><span>Nombre</span><input name="firstName" autoComplete="given-name" {...aria("firstName")} />{err("firstName")}</label>
          <label className="lp-field"><span>Apellido</span><input name="lastName" autoComplete="family-name" {...aria("lastName")} />{err("lastName")}</label>
        </div>
        <label className="lp-field">
          <span>Correo de trabajo</span>
          <input name="email" type="email" inputMode="email" autoComplete="email" {...aria("email")} onBlur={(e) => setFreeMail(FREE_EMAIL.test(e.currentTarget.value))} />
          {err("email")}
          {!errors.email && freeMail && <span className="lp-hint">Si puede, use el correo de su empresa: así le enviamos contenido de su sector.</span>}
        </label>
        <button type="button" className="lp-btn lp-btn--primary lp-btn--block" onClick={next}>Continuar <span aria-hidden>→</span></button>
      </fieldset>

      <fieldset hidden={step !== 2} className="lp-fs">
        <legend className="lp-vh">Su empresa</legend>
        <div className="lp-row2">
          <label className="lp-field"><span>Empresa u organización</span><input name="company" autoComplete="organization" {...aria("company")} />{err("company")}</label>
          <label className="lp-field"><span>Cargo</span><input name="jobTitle" autoComplete="organization-title" {...aria("jobTitle")} />{err("jobTitle")}</label>
        </div>
        <label className="lp-field">
          <span>Tipo de empresa</span>
          <select name="companyType" defaultValue="" {...aria("companyType")}><option value="" disabled>Elija una opción</option>{COMPANY_TYPES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
          {err("companyType")}
        </label>
        <div className="lp-row2">
          <label className="lp-field">
            <span>Mercado principal</span>
            <select name="market" defaultValue="" {...aria("market")}><option value="" disabled>Elija</option>{MARKETS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
            {err("market")}
          </label>
          <label className="lp-field">
            <span>Su trazabilidad hoy</span>
            <select name="traceabilityStatus" defaultValue="" {...aria("traceabilityStatus")}><option value="" disabled>Elija</option>{TRACEABILITY_STATUS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
            {err("traceabilityStatus")}
          </label>
        </div>
        {demo && (
          <label className="lp-field">
            <span>¿Qué le gustaría revisar? <em className="lp-opt">(opcional)</em></span>
            <textarea name="message" rows={2} maxLength={1000} placeholder="Por ejemplo: geolocalización de parcelas, lotes, expediente para mi comprador…" />
          </label>
        )}
        <label className="lp-check">
          <input type="checkbox" name="consent" {...aria("consent")} />
          <span>Acepto que AGRODEVEC trate mis datos para {oferta.para}, según la <a href={privacidad} target="_blank" rel="noopener">política de privacidad</a>.</span>
        </label>
        {err("consent")}
        <label className="lp-check">
          <input type="checkbox" name="marketingOptIn" />
          <span>Quiero recibir contenido útil sobre trazabilidad y EUDR (máximo uno cada 3 días; puede darse de baja cuando quiera).</span>
        </label>
        <div className="lp-actions">
          <button type="button" className="lp-btn lp-btn--ghost" onClick={() => setStep(1)} disabled={sending}>← Atrás</button>
          <button type="submit" className="lp-btn lp-btn--primary lp-btn--grow" disabled={sending}>{sending ? "Enviando…" : <>{cta} <span aria-hidden>→</span></>}</button>
        </div>
      </fieldset>

      {state.kind === "error" && <p className="lp-alert" role="alert">{state.message}</p>}
      <ul className="lp-guar">{garantias.map((g) => <li key={g}>{g}</li>)}</ul>
    </form>
  );
}
