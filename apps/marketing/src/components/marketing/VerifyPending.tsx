"use client";

import { consentHeaders } from "@/lib/visitor/tracker";
import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics/track";
import type { PublicResult } from "@/lib/diagnosis/present";

export type VerifiedData = { kind: "diagnosis" | "demo" | "contact" | "resource"; firstName: string; company: string; result?: PublicResult; downloadToken?: string; resourceId?: string };

const WHAT: Record<VerifiedData["kind"], string> = {
  diagnosis: "ver el resultado de su diagnóstico",
  demo: "confirmar su solicitud de demostración",
  contact: "enviar su mensaje al equipo",
  resource: "descargar el recurso",
};

/**
 * Pantalla «Revise su correo»: el envío espera a que la persona abra el enlace de confirmación.
 * Mientras tanto consulta cada 4 s si ya confirmó (por ejemplo desde el celular) y muestra el resultado aquí mismo.
 */
export function VerifyPending({ pendingId, email, kind, testLink, onVerified, onEdit }: { pendingId: string; email: string; kind: VerifiedData["kind"]; testLink?: string; onVerified: (data: VerifiedData) => void; onEdit: () => void }) {
  const [cooldown, setCooldown] = useState(60);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [link, setLink] = useState(testLink);
  const [expired, setExpired] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const done = useRef(false);

  useEffect(() => {
    rootRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
    headingRef.current?.focus({ preventScroll: true }); track("EMAIL_VERIFICATION_SENT", { section: `${kind}_verify`, cta_id: `${kind}_verify_sent` }); }, [kind]);

  useEffect(() => {
    const t = setInterval(() => setCooldown((c) => (c > 0 ? c - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let stop = false;
    async function check() {
      if (stop || done.current || document.visibilityState === "hidden") return;
      try {
        const res = await fetch("/api/verify/status", { method: "POST", headers: { "content-type": "application/json", ...consentHeaders() }, body: JSON.stringify({ pendingId }) });
        const data = (await res.json()) as { ok: boolean; confirmed?: boolean; expired?: boolean } & Partial<VerifiedData>;
        if (data.ok && data.confirmed && data.kind && !done.current) {
          done.current = true;
          track("EMAIL_VERIFIED", { section: `${kind}_verify`, cta_id: `${kind}_verified_same_tab` });
          onVerified({ kind: data.kind, firstName: data.firstName ?? "", company: data.company ?? "", result: data.result, downloadToken: data.downloadToken, resourceId: data.resourceId });
        } else if (data.ok && data.expired) setExpired(true);
      } catch { /* sin conexión: se reintenta */ }
    }
    const t = setInterval(check, 4000);
    const onVisible = () => { if (document.visibilityState === "visible") void check(); };
    document.addEventListener("visibilitychange", onVisible);
    const end = setTimeout(() => clearInterval(t), 30 * 60_000);
    return () => { stop = true; clearInterval(t); clearTimeout(end); document.removeEventListener("visibilitychange", onVisible); };
  }, [pendingId, kind, onVerified]);

  async function resend() {
    setNotice(null);
    try {
      const res = await fetch("/api/verify/resend", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pendingId }) });
      const data = (await res.json()) as { ok: boolean; error?: string; waitSeconds?: number; testLink?: string | null };
      if (data.ok) {
        setCooldown(60);
        setExpired(false);
        if (data.testLink) setLink(data.testLink);
        setNotice({ tone: "ok", text: "Le enviamos un nuevo enlace. El anterior ya no funciona." });
      } else if (data.error === "cooldown") {
        setCooldown(data.waitSeconds ?? 60);
      } else if (data.error === "already_confirmed") {
        setNotice({ tone: "ok", text: "Su correo ya está confirmado. Un momento…" });
      } else {
        setNotice({ tone: "error", text: "Alcanzó el máximo de reenvíos por hoy. Escríbanos por WhatsApp o inténtelo mañana." });
      }
    } catch {
      setNotice({ tone: "error", text: "No pudimos reenviar el enlace. Inténtelo de nuevo en unos minutos." });
    }
  }

  return (
    <div ref={rootRef} className="verify" role="status">
      <div className="verify__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
      </div>
      <h2 ref={headingRef} tabIndex={-1}>Revise su correo para {WHAT[kind]}</h2>
      <p>Enviamos un enlace de confirmación a <strong>{email}</strong>. Ábralo para continuar; así comprobamos que el correo es suyo.</p>
      <ul className="verify__tips">
        <li>El enlace vence en 24 horas.</li>
        <li>Si no lo ve en unos minutos, revise las carpetas de spam o promociones.</li>
        <li>Puede abrirlo en el celular: esta página se actualizará sola.</li>
      </ul>
      {expired && <div className="alert alert--error" role="alert">El enlace venció. Pida uno nuevo.</div>}
      {notice && <div className={`alert ${notice.tone === "ok" ? "alert--success" : "alert--error"}`} role="alert">{notice.text}</div>}
      {link && (
        <div className="verify__test">
          <strong>Modo prueba (sin servidor de correo).</strong> El correo quedó en la bandeja del CRM. Para probar el flujo, abra el enlace aquí:{" "}
          <a className="text-link" href={link}>abrir el enlace de confirmación</a>
        </div>
      )}
      <div className="cta-row">
        <button type="button" className="btn btn--secondary verify__resend" onClick={resend} disabled={cooldown > 0}>
          {cooldown > 0 ? `Reenviar el enlace (${cooldown} s)` : "Reenviar el enlace"}
        </button>
        <button type="button" className="btn btn--link" onClick={onEdit}>Corregir mi correo</button>
      </div>
    </div>
  );
}
