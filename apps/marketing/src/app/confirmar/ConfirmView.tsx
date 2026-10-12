"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DiagnosisResult } from "@/components/marketing/diagnosis/DiagnosisResult";
import type { PublicResult } from "@/lib/diagnosis/present";
import { track } from "@/lib/analytics/track";
import { WHATSAPP, whatsappHref } from "@/lib/contact/whatsapp";

type Confirmed = { kind: "diagnosis" | "demo" | "contact"; firstName: string; company: string; alreadyConfirmed: boolean; result?: PublicResult };
type State = { phase: "loading" } | { phase: "done"; data: Confirmed } | { phase: "error"; error: string };

const LEAD_COPY = {
  demo: { title: "Su solicitud está confirmada", text: "Gracias por confirmar su correo. Nuestro equipo le contactará para conocer sus objetivos y coordinar los próximos pasos." },
  contact: { title: "Su mensaje está confirmado", text: "Gracias por confirmar su correo. El equipo de AG TECH EC revisará su solicitud y se pondrá en contacto." },
};

/**
 * Lee el token del enlace, lo quita de la barra de direcciones y lo envía por POST.
 * (Un GET directo permitiría que los filtros antispam «confirmen» el correo sin la persona.)
 */
export function ConfirmView() {
  const [state, setState] = useState<State>({ phase: "loading" });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const token = new URLSearchParams(window.location.search).get("t");
    window.history.replaceState(null, "", "/confirmar");
    if (!token) { setState({ phase: "error", error: "invalid" }); return; }
    fetch("/api/verify/confirm", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token }) })
      .then(async (res) => {
        const data = (await res.json()) as { ok: boolean; error?: string } & Partial<Confirmed>;
        if (!data.ok || !data.kind) { setState({ phase: "error", error: data.error ?? "invalid" }); return; }
        if (!data.alreadyConfirmed) track("EMAIL_VERIFIED", { section: "confirmar", cta_id: `${data.kind}_verified_link` });
        setState({ phase: "done", data: data as Confirmed });
      })
      .catch(() => setState({ phase: "error", error: "network" }));
  }, []);

  useEffect(() => { if (state.phase !== "loading") headingRef.current?.focus(); }, [state.phase]);

  if (state.phase === "loading") {
    return <div className="verify" role="status"><h1 className="verify__title">Confirmando su correo…</h1><p>Un momento, estamos preparando su resultado.</p></div>;
  }

  if (state.phase === "error") {
    const expired = state.error === "expired";
    return (
      <div className="verify" role="alert">
        <h1 ref={headingRef} tabIndex={-1} className="verify__title">{expired ? "El enlace venció" : state.error === "network" || state.error === "delivery_failed" ? "No pudimos confirmar su correo" : "El enlace no es válido"}</h1>
        <p>{expired
          ? "Los enlaces de confirmación vencen a las 24 horas. Vuelva a enviar el formulario y le llegará uno nuevo."
          : state.error === "network" || state.error === "delivery_failed"
            ? "Hubo un problema de conexión. Vuelva a abrir el enlace del correo en unos minutos."
            : "Puede que ya se haya usado un enlace más reciente. Use el último correo que recibió o vuelva a enviar el formulario."}</p>
        <div className="cta-row">
          <Link className="btn btn--primary" href="/diagnostico">Revisar prioridades</Link>
          <Link className="btn btn--secondary" href="/contacto">Contactar al equipo</Link>
        </div>
      </div>
    );
  }

  const { data } = state;
  if (data.kind === "diagnosis" && data.result) {
    return <DiagnosisResult result={data.result} firstName={data.firstName} company={data.company} headingRef={headingRef} />;
  }
  const copy = LEAD_COPY[data.kind === "contact" ? "contact" : "demo"];
  const waHref = whatsappHref(data.kind === "contact" ? "contact" : "demo", { firstName: data.firstName, company: data.company, ctaId: `${data.kind}_confirmed` });
  return (
    <div className="form-success" role="status">
      <p className="eyebrow">Correo confirmado</p>
      <h1 ref={headingRef} tabIndex={-1} className="verify__title">{copy.title}</h1>
      <p>{copy.text}</p>
      <div className="cta-row">
        <a className="btn btn--primary" href={waHref} target="_blank" rel="noopener noreferrer" onClick={() => track("WHATSAPP_CLICKED", { section: "confirmar", cta_id: `${data.kind}_confirmed_whatsapp`, destination: "whatsapp" })}>
          Continuar por WhatsApp<span className="visually-hidden"> (abre WhatsApp)</span>
        </a>
        {data.kind === "demo" && <Link className="btn btn--secondary" href="/diagnostico">Revisar prioridades</Link>}
      </div>
      <p className="field__hint">WhatsApp {WHATSAPP.display}</p>
    </div>
  );
}
