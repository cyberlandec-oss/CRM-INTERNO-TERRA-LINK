"use client";

import { consentHeaders } from "@/lib/visitor/tracker";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DiagnosisResult } from "@/components/marketing/diagnosis/DiagnosisResult";
import type { PublicResult } from "@/lib/diagnosis/present";
import { track } from "@/lib/analytics/track";
import { WHATSAPP, whatsappHref } from "@/lib/contact/whatsapp";
import { useWhatsappPage } from "@/lib/contact/useWhatsappPage";
import { resourceFiles } from "@/content/marketing/site";
import { VideoDemo } from "@/components/marketing/VideoDemo";

type Confirmed = { kind: "diagnosis" | "demo" | "contact" | "resource"; firstName: string; company: string; alreadyConfirmed: boolean; result?: PublicResult; downloadToken?: string; resourceId?: string };
type State = { phase: "loading" } | { phase: "done"; data: Confirmed } | { phase: "error"; error: string };

const LEAD_COPY = {
  demo: { title: "Su solicitud de demostración está confirmada", text: "Gracias por confirmar su correo. Un especialista le escribirá en horario laboral para agendar la sesión en vivo de 30 minutos. Mientras tanto, aquí tiene la demostración completa en video. Si aún no completó el diagnóstico de trazabilidad, hágalo: con él preparamos una demo de autoservicio de 3 a 5 días o una demostración guiada." },
  contact: { title: "Su mensaje está confirmado", text: "Gracias por confirmar su correo. El equipo de Terra Link le responderá en menos de 4 horas hábiles." },
};

/**
 * Lee el token del enlace, lo quita de la barra de direcciones y lo envía por POST.
 * (Un GET directo permitiría que los filtros antispam «confirmen» el correo sin la persona.)
 */
export function ConfirmView() {
  const [state, setState] = useState<State>({ phase: "loading" });
  const waPage = useWhatsappPage();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const token = new URLSearchParams(window.location.search).get("t");
    window.history.replaceState(null, "", "/confirmar");
    if (!token) { setState({ phase: "error", error: "invalid" }); return; }
    fetch("/api/verify/confirm", { method: "POST", headers: { "content-type": "application/json", ...consentHeaders() }, body: JSON.stringify({ token }) })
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
          <Link className="btn btn--primary" href="/diagnostico">Evaluar mi trazabilidad</Link>
          <Link className="btn btn--secondary" href="/demo">Solicitar una demostración</Link>
        </div>
      </div>
    );
  }

  const { data } = state;
  if (data.kind === "diagnosis" && data.result) {
    return <DiagnosisResult result={data.result} firstName={data.firstName} company={data.company} headingRef={headingRef} downloadToken={data.downloadToken} />;
  }
  if (data.kind === "resource") {
    const file = data.resourceId ? resourceFiles[data.resourceId] : undefined;
    return (
      <div className="form-success" role="status">
        <p className="eyebrow">Correo confirmado</p>
        <h1 ref={headingRef} tabIndex={-1} className="verify__title">Su recurso está listo</h1>
        <p>Gracias por confirmar su correo, {data.firstName}. También le enviamos el recurso y un correo de bienvenida.</p>
        <div className="cta-row">
          {file && (
            <a className="btn btn--primary" href={file.href} download onClick={() => track("RESOURCE_SELECTED", { section: "confirmar", cta_id: `download_${data.resourceId}`, resource_id: data.resourceId })}>
              Descargar PDF ({file.size})
            </a>
          )}
          <Link className="btn btn--secondary" href="/diagnostico">Evaluar mi trazabilidad (6 minutos)</Link>
        </div>
      </div>
    );
  }
  const copy = LEAD_COPY[data.kind === "contact" ? "contact" : "demo"];
  const waHref = whatsappHref(data.kind === "contact" ? "contact" : "demo", { firstName: data.firstName, company: data.company, ...waPage });
  return (
    <div className="form-success" role="status">
      <p className="eyebrow">Correo confirmado</p>
      <h1 ref={headingRef} tabIndex={-1} className="verify__title">{copy.title}</h1>
      <p>{copy.text}</p>
      <div className="cta-row">
        <a className="btn btn--primary" href={waHref} target="_blank" rel="noopener noreferrer" onClick={() => track("WHATSAPP_CLICKED", { section: "confirmar", cta_id: `${data.kind}_confirmed_whatsapp`, destination: "whatsapp" })}>
          Continuar por WhatsApp<span className="visually-hidden"> (abre WhatsApp)</span>
        </a>
        {data.kind === "demo" && <Link className="btn btn--secondary" href="/diagnostico?objetivo=demo">Completar el diagnóstico para mi demo</Link>}
      </div>
      <p className="field__hint">WhatsApp {WHATSAPP.display}</p>
      {data.kind === "demo" && <VideoDemo />}
    </div>
  );
}
