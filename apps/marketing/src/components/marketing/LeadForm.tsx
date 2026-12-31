"use client";

import { consentHeaders } from "@/lib/visitor/tracker";
import { useEffect, useRef, useState } from "react";
import { ContactFields, readContact } from "./ContactFields";
import { VideoDemo } from "./VideoDemo";
import {
  COMPANY_TYPE_BY_SEGMENT,
  SEGMENT_BY_COMPANY_TYPE,
  validateLead,
  type FieldErrors,
  type FieldName,
  type LeadInput,
  type LeadType,
} from "@/lib/leads/validation";
import { getAttribution } from "@/lib/attribution/utm";
import { track } from "@/lib/analytics/track";
import { WHATSAPP, whatsappHref, type WhatsAppIntent } from "@/lib/contact/whatsapp";
import { useWhatsappPage } from "@/lib/contact/useWhatsappPage";
import { resourceFiles } from "@/content/marketing/site";
import { VerifyPending } from "./VerifyPending";
import { trackDemo } from "@/lib/pixels/pixels";

const PLAN_NAME: Record<string, string> = { starter: "Starter", professional: "Professional", business: "Business", enterprise: "Enterprise" };

type Status = "idle" | "submitting" | "pending" | "success" | "error";

const FIELD_ORDER: FieldName[] = ["firstName", "lastName", "company", "jobTitle", "email", "companyType", "market", "traceabilityStatus", "message", "consent"];

const INTENT: Record<LeadType, WhatsAppIntent> = { demo: "demo", diagnosis: "diagnosis", resource: "resource", contact: "contact" };

const SUCCESS: Record<LeadType, { title: string; text: string }> = {
  demo: { title: "Gracias. Su solicitud de demostración está confirmada.", text: "Le enviamos un correo de bienvenida. Para preparar su demo según su operación, complete el diagnóstico de trazabilidad (6 minutos): con él le ofrecemos una demo de autoservicio de 3 a 5 días o una demostración guiada." },
  diagnosis: { title: "Gracias. Recibimos su interés en el diagnóstico.", text: "Le contactaremos con los siguientes pasos para evaluar la trazabilidad de su operación. También puede escribirnos por WhatsApp." },
  resource: { title: "Correo confirmado: su recurso está disponible.", text: "Descárguelo ahora; también se lo enviamos por correo junto con la bienvenida. Si quiere comentarlo con nuestro equipo, escríbanos por WhatsApp." },
  contact: { title: "Gracias. Su mensaje está confirmado.", text: "El equipo de Terra Link le responderá en menos de 4 horas hábiles. Si prefiere, continúe la conversación por WhatsApp." },
};

/**
 * Formulario inicial de 8 campos (MKT-00 §5) para demo, diagnóstico, recursos y contacto.
 * Opción B (MKT-01 §3.2): tras el envío, la confirmación ofrece continuar por WhatsApp.
 */
export function LeadForm({ type, submitLabel, resourceId, showMessage }: { type: LeadType; submitLabel: string; resourceId?: string; showMessage?: boolean }) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const waPage = useWhatsappPage();
  const [status, setStatus] = useState<Status>("idle");
  const successRef = useRef<HTMLDivElement>(null);
  // Al confirmar, el mensaje de éxito queda arriba y visible (el botón de envío está al final del formulario).
  useEffect(() => {
    if (status !== "success") return;
    successRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
    successRef.current?.focus({ preventScroll: true });
  }, [status]);
  const [requestId, setRequestId] = useState<string | null>(null);
  const [lead, setLead] = useState<{ firstName: string; company: string; segment?: string; refCta: string } | null>(null);
  const [pending, setPending] = useState<{ pendingId: string; email: string; testLink?: string } | null>(null);
  const [plan, setPlan] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const withMessage = showMessage ?? (type === "demo" || type === "contact");

  // Preselección desde las landings de solución: ?segmento=exportadores
  useEffect(() => {
    const segmento = new URLSearchParams(window.location.search).get("segmento");
    const companyType = segmento ? COMPANY_TYPE_BY_SEGMENT[segmento] : undefined;
    const select = formRef.current?.querySelector<HTMLSelectElement>("#companyType");
    if (companyType && select) select.value = companyType;
    // Desde /precios: ?plan=professional queda registrado en el mensaje para el comercial
    const p = new URLSearchParams(window.location.search).get("plan");
    if (p && PLAN_NAME[p]) setPlan(PLAN_NAME[p]);
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const attribution = getAttribution();
    const payload: Partial<LeadInput> = { type, resourceId, ...readContact(data), attribution };
    if (plan && type === "demo") payload.message = `[Plan de interés: ${plan}] ${payload.message ?? ""}`.trim();

    const clientErrors = validateLead(payload);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) {
      const first = FIELD_ORDER.find((key) => clientErrors[key]);
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus("submitting");
    try {
      const response = await fetch("/api/leads", { method: "POST", headers: { "content-type": "application/json", ...consentHeaders() }, body: JSON.stringify(payload) });
      const result = (await response.json()) as { ok: boolean; fields?: FieldErrors; requestId?: string; pending?: boolean; pendingId?: string; email?: string; testLink?: string; error?: string };
      setErrorCode(result.error ?? null);
      setRequestId(result.requestId ?? null);
      if (!response.ok || !result.ok) {
        if (result.fields) setErrors(result.fields);
        setStatus("error");
        return;
      }
      const segment = SEGMENT_BY_COMPANY_TYPE[payload.companyType ?? ""] ?? undefined;
      setLead({
        firstName: payload.firstName!.trim(),
        company: payload.company!.trim(),
        segment,
        refCta: attribution.last_touch?.cta_id ?? `${type}_form`,
      });
      track("LEAD_SUBMITTED", { section: `${type}_form`, cta_id: `${type}_submit`, resource_id: resourceId, segment_id: segment });
      // Conversión «Solicitud de demostración» (LinkedIn) y «Lead» (Meta): solo si los medidores están cargados.
      if (type === "demo") trackDemo("sitio", result.pendingId ?? result.requestId ?? crypto.randomUUID());
      if (result.pending && result.pendingId) {
        setPending({ pendingId: result.pendingId, email: result.email ?? payload.email!, testLink: result.testLink });
        setStatus("pending");
        return;
      }
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success" && lead) {
    const waHref = whatsappHref(INTENT[type], { firstName: lead.firstName, company: lead.company, segmentId: lead.segment, resourceId, ...waPage });
    const file = resourceId ? resourceFiles[resourceId] : undefined;
    const onWhatsApp = () => track("WHATSAPP_CLICKED", { section: `${type}_success`, cta_id: `${type}_success_whatsapp`, destination: "whatsapp", resource_id: resourceId });
    return (
      <div className="form-success" role="status" ref={successRef} tabIndex={-1}>
        <h2>{SUCCESS[type].title}</h2>
        <p>{SUCCESS[type].text}</p>
        <div className="cta-row">
          {file && (
            <a className="btn btn--primary" href={file.href} download onClick={() => track("RESOURCE_SELECTED", { section: "resource_success", cta_id: `download_${resourceId}`, resource_id: resourceId })}>
              Descargar PDF ({file.size})
            </a>
          )}
          <a className={`btn ${file ? "btn--secondary" : "btn--primary"}`} href={waHref} target="_blank" rel="noopener noreferrer" onClick={onWhatsApp}>
            Continuar por WhatsApp<span className="visually-hidden"> (abre WhatsApp)</span>
          </a>
        </div>
        <p className="field__hint">WhatsApp {WHATSAPP.display}</p>
        {type === "demo" && (
          <p className="form-success__next">
            <a className="text-link" href="/diagnostico?objetivo=demo" onClick={() => track("DIAGNOSIS_CTA_CLICKED", { section: "demo_success", cta_id: "demo_success_diagnosis", destination: "/diagnostico?objetivo=demo" })}>
              Completar el diagnóstico para mi demo (6 minutos)
            </a>
          </p>
        )}
        {/* Correo confirmado en otra pestaña: la demostración en video también aparece aquí. */}
        {type === "demo" && <VideoDemo />}
        {type === "resource" && (
          <p className="form-success__next">
            ¿Quiere saber en qué punto está su operación?{" "}
            <a className="text-link" href="/diagnostico" onClick={() => track("DIAGNOSIS_CTA_CLICKED", { section: "resource_success", cta_id: "resource_success_diagnosis", destination: "/diagnostico", resource_id: resourceId })}>
              Evaluar mi trazabilidad (6 minutos)
            </a>
          </p>
        )}
      </div>
    );
  }

  return (
    <>
    {status === "pending" && pending && (
      <VerifyPending
        pendingId={pending.pendingId}
        email={pending.email}
        kind={type === "contact" ? "contact" : type === "resource" ? "resource" : "demo"}
        testLink={pending.testLink}
        onVerified={() => setStatus("success")}
        onEdit={() => { setStatus("idle"); setPending(null); setTimeout(() => formRef.current?.querySelector<HTMLElement>('[name="email"]')?.focus(), 0); }}
      />
    )}
    <form ref={formRef} hidden={status === "pending"} className="form" noValidate onSubmit={onSubmit} aria-describedby="form-required">
      <p id="form-required" className="field__hint">Todos los campos son obligatorios salvo que se indique lo contrario.</p>

      <ContactFields errors={errors} withMessage={withMessage} messageLabel={type === "demo" ? "¿Qué le gustaría revisar en la demostración?" : "Mensaje"} />

      {status === "error" && (
        <div className="alert alert--error" role="alert">
          {errorCode === "too_many"
            ? "Ya enviamos varios enlaces a este correo hoy. Revise su bandeja (y spam) o escríbanos por WhatsApp."
            : errorCode === "email_failed"
              ? "No pudimos enviar el correo de confirmación. Revise la dirección o inténtelo en unos minutos."
              : "No pudimos enviar su solicitud. Revise los campos marcados o inténtelo de nuevo en unos minutos."}
          {requestId && <><br /><small>Referencia: {requestId}</small></>}
        </div>
      )}

      {plan && type === "demo" && <p className="field__hint">Plan de interés: <strong>{plan}</strong>. Lo revisaremos en la demostración.</p>}
      {(type === "demo" || type === "contact") && <p className="field__hint">Le enviaremos un enlace para confirmar su correo antes de registrar la solicitud.</p>}

      <button type="submit" className="btn btn--primary" disabled={status === "submitting"}>
        {status === "submitting" ? "Enviando…" : submitLabel}
      </button>
    </form>
    </>
  );
}
