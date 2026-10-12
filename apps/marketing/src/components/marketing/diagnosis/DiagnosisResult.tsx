"use client";

import Link from "next/link";
import { LEVEL_LABEL } from "@/lib/diagnosis/score";
import type { PublicResult } from "@/lib/diagnosis/present";
import { track } from "@/lib/analytics/track";
import { WHATSAPP, whatsappHref } from "@/lib/contact/whatsapp";

const NEXT_STEP_COPY: Record<PublicResult["nextStep"], { title: string; text: string }> = {
  project: { title: "Conversemos sobre un proyecto", text: "Registramos su interés. El equipo revisará sus respuestas y confirmará opciones y alcance." },
  contact: { title: "Conversemos sobre sus objetivos", text: "Registramos su solicitud. El equipo se pondrá en contacto para coordinar los próximos pasos." },
  conversation: { title: "Un integrante del equipo le contactará", text: "Revisaremos sus respuestas antes de conversar sobre sus prioridades." },
  info: { title: "Su resumen está listo", text: "Puede contactar al equipo cuando quiera conversar sobre sus objetivos comerciales." },
};

/** Resultado del cuestionario: temas prioritarios y siguiente paso. */
export function DiagnosisResult({ result, firstName, company, headingRef }: { result: PublicResult; firstName: string; company: string; headingRef?: React.Ref<HTMLHeadingElement> }) {
  const copy = NEXT_STEP_COPY[result.nextStep];
  const plan = result.plan;
  const requested = result.nextStep === "project" || result.nextStep === "contact";
  const waHref = whatsappHref(result.nextStep === "info" ? "diagnosis" : "contact", { firstName, company, ctaId: `diagnosis_result_${result.nextStep}` });
  return (
    <div className="diag" aria-live="polite">
      <p className="eyebrow">Resultado del diagnóstico</p>
      <h2 ref={headingRef} tabIndex={-1}>{firstName}, este es su resumen comercial</h2>
      <p className="diag__lead">Resumen orientativo basado en sus respuestas. También le enviamos este resultado a su correo.</p>

      <ul className="diag__maturity">
        {result.maturity.map((item) => (
          <li key={item.blockId} className={`diag__bar diag__bar--${item.level}`}>
            <div className="diag__bar-head"><span>{item.label}</span><strong>{LEVEL_LABEL[item.level]}</strong></div>
            <div className="diag__track" aria-hidden="true"><span style={{ width: `${Math.max(6, Math.round(item.ratio * 100))}%` }} /></div>
          </li>
        ))}
      </ul>

      {result.recommendations.length > 0 && (
        <>
          <h3 className="diag__subtitle">Por dónde empezar</h3>
          <div className={result.recommendations.length > 1 ? "grid grid--2" : "grid"}>
            {result.recommendations.map((rec) => (
              <div key={rec.blockId} className="card">
                <h4>{rec.title}</h4>
                <p>{rec.text}</p>
                <Link className="text-link" href={rec.href}>{rec.linkLabel}</Link>
              </div>
            ))}
          </div>
        </>
      )}

      <section className="diag__plan" aria-labelledby="diag-plan-title">
        <div className="diag__plan-head">
          <div>
            <p className="eyebrow">Siguiente paso para {company}</p>
            <h3 id="diag-plan-title">{plan.planName}</h3>
            <p className="diag__plan-reason">{plan.reason}{plan.note ? ` ${plan.note}` : ""}</p>
          </div>
        </div>
        <div className="grid grid--2 diag__plan-body">
          <div>
            <h4>El camino que le proponemos</h4>
            <ol className="diag__path">{plan.path.map((step) => <li key={step}>{step}</li>)}</ol>
          </div>
          <div>
            <h4>Temas para conversar</h4>
            <ul className="diag__benefits">{plan.benefits.map((b) => <li key={b}>{b}</li>)}</ul>
          </div>
        </div>
      </section>

      <div className="diag__next">
        <h3>{copy.title}</h3>
        <p>{copy.text}</p>
        <div className="cta-row">
          {!requested && (
            <Link className="btn btn--inverse" href={plan.demoHref} onClick={() => track("DEMO_CTA_CLICKED", { section: "diagnosis_result", cta_id: `diagnosis_result_demo_${plan.planId}`, destination: plan.demoHref })}>
              Contactar al equipo
            </Link>
          )}
          <a className={`btn ${requested ? "btn--inverse" : "btn--outline-inverse"}`} href={waHref} target="_blank" rel="noopener noreferrer"
            onClick={() => track("WHATSAPP_CLICKED", { section: "diagnosis_result", cta_id: "diagnosis_result_whatsapp", destination: "whatsapp" })}>
            Continuar por WhatsApp<span className="visually-hidden"> (abre WhatsApp)</span>
          </a>
        </div>
        <p className="diag__wa">WhatsApp {WHATSAPP.display}</p>
      </div>
    </div>
  );
}
