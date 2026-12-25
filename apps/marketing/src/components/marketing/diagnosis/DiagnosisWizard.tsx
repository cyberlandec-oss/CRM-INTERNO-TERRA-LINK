"use client";

import { consentHeaders } from "@/lib/visitor/tracker";
import { useEffect, useRef, useState } from "react";
import { BLOCKS, type Answers } from "@/lib/diagnosis/questions";
import type { PublicResult } from "@/lib/diagnosis/present";
import { DiagnosisResult } from "./DiagnosisResult";
import { VerifyPending, type VerifiedData } from "@/components/marketing/VerifyPending";
import { ContactFields, readContact } from "@/components/marketing/ContactFields";
import { DEMO_TERMS_VERSION } from "@/lib/legal/demo-terms";
import { validateLead, type FieldErrors, type FieldName, type LeadInput } from "@/lib/leads/validation";
import { getAttribution } from "@/lib/attribution/utm";
import { track } from "@/lib/analytics/track";

const DRAFT_KEY = "agrodevec.diagnosis.draft";
const CONTACT_STEP = BLOCKS.length + 1;
const FIELD_ORDER: FieldName[] = ["firstName", "lastName", "company", "jobTitle", "email", "companyType", "market", "traceabilityStatus", "consent"];

/** WF-03 — Diagnóstico en pasos: introducción → bloques A–F → contacto → confirmar correo → resultado. */
export function DiagnosisWizard({ objetivo }: { objetivo?: "demo" } = {}) {
  const forDemo = objetivo === "demo";
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  // Pedir demo o piloto en f3 abre la demo de autoservicio (MKT-16): exige aceptar sus condiciones.
  const wantsDemo = answers.f3_siguiente === "demo" || answers.f3_siguiente === "piloto";
  const [blockError, setBlockError] = useState<string[]>([]);
  const [errors, setErrors] = useState<FieldErrors & { demoTerms?: string }>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [result, setResult] = useState<PublicResult | null>(null);
  const [downloadToken, setDownloadToken] = useState<string | undefined>(undefined);
  const [pending, setPending] = useState<{ pendingId: string; email: string; testLink?: string } | null>(null);
  const [contactInfo, setContactInfo] = useState<{ firstName: string; company: string } | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Borrador local de respuestas (no se envía nada hasta el final).
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(DRAFT_KEY);
      const draft = raw ? (JSON.parse(raw) as Answers) : {};
      // MKT-16: desde «Probar Terra Link 5 días» la pregunta f3 llega marcada («Ver una demostración»); se puede cambiar.
      setAnswers(forDemo && !draft.f3_siguiente ? { ...draft, f3_siguiente: "demo" } : draft);
    } catch { if (forDemo) setAnswers({ f3_siguiente: "demo" }); }
  }, [forDemo]);
  useEffect(() => {
    try { window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(answers)); } catch { /* sin almacenamiento */ }
  }, [answers]);

  // Cada paso (y el resultado) empieza arriba: el usuario pulsa «Siguiente» al final del bloque.
  useEffect(() => {
    if (step === 0 && !result) return;
    const h = headingRef.current;
    if (!h) return;
    h.scrollIntoView({ block: "start", behavior: "instant" });
    h.focus({ preventScroll: true });
  }, [step, result]);

  const block = step >= 1 && step <= BLOCKS.length ? BLOCKS[step - 1] : null;

  function setSingle(id: string, value: string) {
    setAnswers((current) => ({ ...current, [id]: value }));
    setBlockError((current) => current.filter((q) => q !== id));
  }
  function toggleMulti(id: string, value: string) {
    setAnswers((current) => {
      const list = Array.isArray(current[id]) ? (current[id] as string[]) : [];
      return { ...current, [id]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] };
    });
    setBlockError((current) => current.filter((q) => q !== id));
  }

  function start() {
    track("DIAGNOSIS_STARTED", { section: "diagnostico", cta_id: "diagnosis_start" });
    setStep(1);
  }

  function next() {
    if (!block) return;
    const missing = block.questions.filter((q) => {
      const value = answers[q.id];
      return Array.isArray(value) ? value.length === 0 : !value;
    }).map((q) => q.id);
    if (missing.length) {
      setBlockError(missing);
      document.getElementById(`q-${missing[0]}`)?.focus();
      return;
    }
    track("DIAGNOSIS_STEP_COMPLETED", { section: "diagnostico", cta_id: `diagnosis_block_${block.id}` });
    setStep(step + 1);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const contact = readContact(new FormData(event.currentTarget));
    const payloadContact: Partial<LeadInput> = { ...contact, type: "diagnosis" };
    const clientErrors: FieldErrors & { demoTerms?: string } = validateLead(payloadContact);
    const terms = new FormData(event.currentTarget).get("demoTerms") === "on";
    if (wantsDemo && !terms) clientErrors.demoTerms = "Acepte las condiciones de la demo para continuar, o cambie su respuesta a «¿Qué le gustaría hacer ahora?».";
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length) {
      const first = FIELD_ORDER.find((key) => clientErrors[key]) ?? (clientErrors.demoTerms ? "demoTerms" : undefined);
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus("submitting");
    try {
      const response = await fetch("/api/diagnosis", {
        method: "POST",
        headers: { "content-type": "application/json" , ...consentHeaders() },
        body: JSON.stringify({ contact: { ...contact, demoTerms: wantsDemo && terms ? DEMO_TERMS_VERSION : undefined }, answers, attribution: getAttribution() }),
      });
      const data = (await response.json()) as Partial<PublicResult> & { ok: boolean; fields?: FieldErrors; error?: string; pending?: boolean; pendingId?: string; email?: string; testLink?: string };
      setErrorCode(data.error ?? null);
      if (!response.ok || !data.ok) {
        if (data.fields) setErrors(data.fields);
        setStatus("error");
        return;
      }
      setContactInfo({ firstName: contact.firstName.trim(), company: contact.company.trim() });
      track("DIAGNOSIS_COMPLETED", { section: "diagnostico", cta_id: "diagnosis_submit" });
      setStatus("idle");
      if (data.pending && data.pendingId) {
        setPending({ pendingId: data.pendingId, email: data.email ?? contact.email, testLink: data.testLink });
        return;
      }
      if (data.maturity && data.plan) showResult(data as PublicResult);
    } catch {
      setStatus("error");
    }
  }

  function showResult(r: PublicResult) {
    setResult(r);
    setPending(null);
    try { window.sessionStorage.removeItem(DRAFT_KEY); } catch { /* */ }
    setStep(CONTACT_STEP + 1);
  }

  function onVerified(data: VerifiedData) {
    setDownloadToken(data.downloadToken);
    if (data.result) showResult(data.result);
  }

  // ---------- Confirmación del correo ----------
  // El formulario queda montado (oculto) para que «Corregir mi correo» conserve lo escrito.
  const verify = pending && !result
    ? <VerifyPending pendingId={pending.pendingId} email={pending.email} kind="diagnosis" testLink={pending.testLink} onVerified={onVerified} onEdit={() => { setPending(null); setTimeout(() => formRef.current?.querySelector<HTMLElement>('[name="email"]')?.focus(), 0); }} />
    : null;

  // ---------- Resultado ----------
  if (result && contactInfo) {
    return <DiagnosisResult result={result} firstName={contactInfo.firstName} company={contactInfo.company} headingRef={headingRef} downloadToken={downloadToken} />;
  }

  // ---------- Introducción ----------
  if (step === 0) {
    return (
      <div className="diag">
        <ol className="diag__blocks">
          {BLOCKS.map((b) => (
            <li key={b.id}><span className="diag__letter">{b.id}</span><div><strong>{b.title}</strong><span>{b.intro}</span></div></li>
          ))}
        </ol>
        <p className="diag__lead">20 preguntas · 6 a 8 minutos. Al final confirmará su correo y verá su resultado por bloque, por dónde empezar y el plan que mejor se ajusta a su operación.</p>
        <button type="button" className="btn btn--primary" onClick={start}>Empezar el diagnóstico</button>
      </div>
    );
  }

  const progress = Math.round(((step - 1) / (BLOCKS.length + 1)) * 100);

  return (
    <>
    {verify}
    <div className="diag" hidden={Boolean(verify)}>
      <div className="diag__progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label="Avance del diagnóstico">
        <span style={{ width: `${progress}%` }} />
      </div>
      <p className="diag__step">Paso {step} de {BLOCKS.length + 1}</p>

      {block ? (
        <div>
          <h2 ref={headingRef} tabIndex={-1}><span className="diag__letter">{block.id}</span> {block.title}</h2>
          <p className="diag__lead">{block.intro}</p>
          {block.questions.map((question) => {
            const invalid = blockError.includes(question.id);
            return (
              <fieldset key={question.id} id={`q-${question.id}`} tabIndex={-1} className={`diag__q ${invalid ? "is-invalid" : ""}`} aria-describedby={invalid ? `err-${question.id}` : undefined}>
                <legend>{question.label}</legend>
                <div className="diag__options">
                  {question.options.map((option) => {
                    const checked = question.type === "multi"
                      ? Array.isArray(answers[question.id]) && (answers[question.id] as string[]).includes(option.value)
                      : answers[question.id] === option.value;
                    return (
                      <label key={option.value} className={`diag__option ${checked ? "is-checked" : ""}`}>
                        <input
                          type={question.type === "multi" ? "checkbox" : "radio"}
                          name={question.id}
                          value={option.value}
                          checked={checked}
                          onChange={() => (question.type === "multi" ? toggleMulti(question.id, option.value) : setSingle(question.id, option.value))}
                        />
                        <span>{option.label}</span>
                      </label>
                    );
                  })}
                </div>
                {invalid && <span id={`err-${question.id}`} className="field__error">Seleccione una opción para continuar.</span>}
              </fieldset>
            );
          })}
          <div className="diag__nav">
            <button type="button" className="btn btn--secondary" onClick={() => setStep(step - 1)}>Atrás</button>
            <button type="button" className="btn btn--primary" onClick={next}>Continuar</button>
          </div>
        </div>
      ) : (
        <form ref={formRef} className="form diag__contact" noValidate onSubmit={submit}>
          <h2 ref={headingRef} tabIndex={-1}>¿A quién le enviamos el resultado?</h2>
          <p className="field__hint">Le enviaremos un enlace para confirmar su correo; al abrirlo verá su resultado en pantalla y lo recibirá por correo. Todos los campos son obligatorios salvo que se indique lo contrario.</p>
          <ContactFields errors={errors} />
          {wantsDemo && (
            <div className="field">
              <label className="check">
                <input type="checkbox" name="demoTerms" aria-invalid={!!errors.demoTerms} aria-describedby={errors.demoTerms ? "err-demoTerms" : undefined} />
                <span>
                  Acepto las <a href="/condiciones-demo" target="_blank" rel="noopener">condiciones de la demo<span className="visually-hidden"> (se abre en una pestaña nueva)</span></a>: datos de ejemplo, uso de evaluación por 3 a 5 días y cierre a los 30 días.
                </span>
              </label>
              {errors.demoTerms && <span id="err-demoTerms" className="field__error">{errors.demoTerms}</span>}
            </div>
          )}
          {status === "error" && <div className="alert alert--error" role="alert">{errorCode === "too_many" ? "Ya enviamos varios enlaces a este correo hoy. Revise su bandeja (y spam) o escríbanos por WhatsApp." : errorCode === "email_failed" ? "No pudimos enviar el correo de confirmación. Revise la dirección o inténtelo en unos minutos." : "No pudimos procesar el diagnóstico. Revise los campos marcados o inténtelo de nuevo."}</div>}
          <div className="diag__nav">
            <button type="button" className="btn btn--secondary" onClick={() => setStep(step - 1)}>Atrás</button>
            <button type="submit" className="btn btn--primary" disabled={status === "submitting"}>{status === "submitting" ? "Enviando…" : "Confirmar mi correo y ver el resultado"}</button>
          </div>
        </form>
      )}
    </div>
    </>
  );
}
