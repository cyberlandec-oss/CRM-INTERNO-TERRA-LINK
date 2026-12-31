"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { trackDownload } from "@/lib/pixels";
import { CAMPANA_EVENT } from "@/components/WhatsAppFloat";

type Ok = { ok: true; kind: "demo" | "resource"; campana: string | null; firstName: string; alreadyConfirmed: boolean; recurso: { titulo: string; href: string; detalle: string } | null };
type St = { k: "loading" } | { k: "ok"; d: Ok } | { k: "error"; msg: string };

const MSG: Record<string, string> = {
  expired: "El enlace venció. Vuelva a llenar el formulario del anuncio y le enviaremos uno nuevo.",
  invalid: "Este enlace no es válido o ya no se puede usar. Revise que lo haya copiado completo.",
  rate_limited: "Demasiados intentos. Espere unos minutos.",
};

/** Confirma el correo (POST con el token) y entrega el recurso en la misma página. */
export function ConfirmView({ site }: { site: string }) {
  const token = useSearchParams().get("t") ?? "";
  const [st, setSt] = useState<St>({ k: "loading" });
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    // El código del enlace no queda en la barra de direcciones (ni en lo que puedan leer los medidores de campañas).
    if (token) history.replaceState(null, "", "/confirmar");
    if (!token) return setSt({ k: "error", msg: MSG.invalid });
    fetch("/api/confirmar", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token }) })
      .then(async (r) => {
        const b = (await r.json().catch(() => ({}))) as Ok | { ok: false; error?: string };
        if (b.ok) {
          setSt({ k: "ok", d: b });
          // El botón de WhatsApp sabrá de qué landing venía la confirmación.
          if (b.campana) window.dispatchEvent(new CustomEvent(CAMPANA_EVENT, { detail: b.campana }));
          if (b.recurso) {
            const titulo = b.recurso.titulo;
            // Los píxeles se cargan al aceptar las cookies; se espera un momento por si la página recién abrió.
            setTimeout(() => trackDownload(titulo), 1200);
            const a = document.createElement("a");
            a.href = b.recurso.href;
            a.download = "";
            setTimeout(() => a.click(), 700);
          }
          // Demostración guiada: confirmado el correo (y registrada en el CRM), se abre de inmediato el video completo.
          if (b.kind === "demo") setTimeout(() => window.location.replace("/demostracion-en-video?confirmado=1"), 1500);
        } else setSt({ k: "error", msg: MSG[(b as { error?: string }).error ?? ""] ?? "No pudimos confirmar su correo. Inténtelo de nuevo en un momento." });
      })
      .catch(() => setSt({ k: "error", msg: "Sin conexión. Revise su internet y recargue la página." }));
  }, [token]);

  if (st.k === "loading") return <div className="lp-confirm__body" aria-live="polite"><div className="lp-spinner" aria-hidden /><p>Confirmando su correo…</p></div>;
  if (st.k === "error") return <div className="lp-confirm__body" role="alert"><h1>No pudimos confirmar</h1><p>{st.msg}</p></div>;
  const { d } = st;
  return (
    <div className="lp-confirm__body" aria-live="polite">
      <div className="lp-okmark" aria-hidden>✓</div>
      <h1>¡Listo{d.firstName ? `, ${d.firstName}` : ""}!</h1>
      {d.recurso ? (
        <>
          <p>Su correo está confirmado. La descarga de <strong>{d.recurso.titulo}</strong> empieza sola; si no, use el botón.</p>
          <a className="lp-btn lp-btn--primary lp-btn--lg lp-btn--block" href={d.recurso.href} download>Descargar ahora <span className="lp-btn__meta">{d.recurso.detalle}</span></a>
        </>
      ) : d.kind === "demo" ? (
        <p>Su solicitud de <strong>demostración</strong> está registrada. Le llevamos ahora a la demostración completa en video; un especialista le escribirá en horario laboral para agendar la reunión de 30 minutos.</p>
      ) : (
        <p>Su correo está confirmado. Gracias.</p>
      )}
      {d.kind === "demo" ? (
        <div className="lp-next">
          <p><strong>Aproveche mejor esos 30 minutos:</strong> complete antes la evaluación de trazabilidad (6 minutos) y el especialista llegará con su resultado.</p>
          <a className="lp-btn lp-btn--primary" href="/demostracion-en-video">Ver la demostración completa en video</a>
          {site && <a className="lp-btn lp-btn--ghost" href={`${site}/diagnostico?objetivo=demo`}>Completar la evaluación</a>}
        </div>
      ) : (
        <div className="lp-next">
          <p><strong>¿Y después?</strong> Le mostramos en 30 minutos cómo Terra Link organiza parcelas, lotes y evidencia para su comprador.</p>
          {site && <a className="lp-btn lp-btn--ghost" href={`${site}/demo`}>Solicitar una demo</a>}
        </div>
      )}
    </div>
  );
}
