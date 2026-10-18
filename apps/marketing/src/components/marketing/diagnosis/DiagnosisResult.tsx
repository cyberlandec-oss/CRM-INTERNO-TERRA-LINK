"use client";

import Link from "next/link";
import { LEVEL_LABEL } from "@/lib/diagnosis/score";
import type { PublicResult } from "@/lib/diagnosis/present";
import { PILOT_SUMMARY } from "@/lib/diagnosis/plan";
import { track } from "@/lib/analytics/track";
import { WHATSAPP, whatsappHref } from "@/lib/contact/whatsapp";

const NEXT_STEP_COPY: Record<PublicResult["nextStep"], { title: string; text: string }> = {
  pilot: { title: "Hablemos de su piloto", text: "Registramos su interés en un piloto. Nuestro equipo le contactará para revisar su operación y definir el alcance." },
  demo: { title: "Su demostración está solicitada", text: "Registramos su solicitud. Le contactaremos para coordinar una demostración centrada en las brechas de este diagnóstico." },
  conversation: { title: "Un especialista le contactará", text: "Registramos su interés en conversar. Revisaremos sus respuestas antes de llamarle." },
  info: { title: "Siga avanzando a su ritmo", text: "Cuando quiera ver cómo cerrar estas brechas con su propia operación, solicite una demostración." },
};

/** Resultado del diagnóstico: madurez, por dónde empezar, camino y plan recomendado. Se muestra tras confirmar el correo. */
export function DiagnosisResult({ result, firstName, company, headingRef }: { result: PublicResult; firstName: string; company: string; headingRef?: React.Ref<HTMLHeadingElement> }) {
  const copy = NEXT_STEP_COPY[result.nextStep];
  const plan = result.plan;
  const requested = result.nextStep === "pilot" || result.nextStep === "demo";
  const waHref = whatsappHref(result.nextStep === "info" ? "diagnosis" : "demo", { firstName, company, ctaId: `diagnosis_result_${result.nextStep}` });
  return (
    <div className="diag" aria-live="polite">
      <p className="eyebrow">Resultado del diagnóstico</p>
      <h2 ref={headingRef} tabIndex={-1}>{firstName}, este es el estado de su trazabilidad</h2>
      <p className="diag__lead">Lectura orientativa según sus respuestas. Mide qué tiene organizado hoy; no evalúa ni certifica el cumplimiento del EUDR. También le enviamos este resultado a su correo.</p>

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
            <p className="eyebrow">Plan recomendado para {company}</p>
            <h3 id="diag-plan-title">{plan.planName}</h3>
            <p className="diag__plan-reason">{plan.reason}{plan.note ? ` ${plan.note}` : ""}</p>
            {plan.pilot && <p className="diag__plan-pilot"><strong>Le sugerimos empezar con un {PILOT_SUMMARY.name}</strong> ({PILOT_SUMMARY.price} por proyecto) y continuar en {plan.planName} al terminarlo.</p>}
          </div>
          <p className="diag__plan-price"><strong>{plan.planId === "enterprise" ? `Desde ${plan.price}` : plan.price}</strong><span>{plan.planId === "enterprise" ? "USD / año" : plan.priceNote}</span></p>
        </div>
        <div className="grid grid--2 diag__plan-body">
          <div>
            <h4>El camino que le proponemos</h4>
            <ol className="diag__path">{plan.path.map((step) => <li key={step}>{step}</li>)}</ol>
          </div>
          <div>
            <h4>Lo que gana al trabajar con Terra Link</h4>
            <ul className="diag__benefits">{plan.benefits.map((b) => <li key={b}>{b}</li>)}</ul>
          </div>
        </div>
        <p className="diag__plan-links">
          <Link className="text-link" href="/precios" onClick={() => track("CTA_CLICKED", { section: "diagnosis_result_plan", cta_id: `diagnosis_plan_${plan.planId}_precios`, destination: "/precios" })}>Ver todos los planes y precios</Link>
        </p>
      </section>

      <div className="diag__next">
        <h3>{copy.title}</h3>
        <p>{copy.text}</p>
        <div className="cta-row">
          {!requested && (
            <Link className="btn btn--inverse" href={plan.demoHref} onClick={() => track("DEMO_CTA_CLICKED", { section: "diagnosis_result", cta_id: `diagnosis_result_demo_${plan.planId}`, destination: plan.demoHref })}>
              Solicitar una demostración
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
