import { NextResponse } from "next/server";
import { DEMO_TERMS_VERSION } from "@/lib/legal/demo-terms";
import { readVisitorId } from "@/lib/visitor/server";
import { isFreeEmail, SEGMENT_BY_COMPANY_TYPE, validateLead, type LeadInput } from "@/lib/leads/validation";
import { computeDiagnosis, validateAnswers } from "@/lib/diagnosis/score";
import { publicResult } from "@/lib/diagnosis/present";
import { domainAcceptsMail, MX_ERROR } from "@/lib/leads/mx";
import { PRIVACY_POLICY_VERSION } from "@/lib/legal/privacy";
import { crmConfigured, sendToCrm } from "@/lib/crm/client";

/**
 * WF-03 — Recepción del diagnóstico. El servidor recalcula todo: nunca confía en puntajes del cliente.
 * Con CRM: el diagnóstico queda pendiente y el CRM envía un enlace de confirmación. Los resultados se muestran
 * solo al abrir ese enlace (/confirmar) o cuando la pestaña del test detecta la confirmación; entonces el lead
 * entra al CRM (scoring, correo de bienvenida con resultados, plan sugerido, aviso al equipo).
 * Sin CRM (desarrollo o vista previa): se muestran los resultados de inmediato y el envío queda en el log.
 */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(ip)) return NextResponse.json({ ok: false, error: "rate_limited", requestId }, { status: 429 });

  let body: { contact?: Partial<LeadInput>; answers?: unknown; attribution?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json", requestId }, { status: 400 });
  }

  const contact = { ...(body.contact ?? {}), type: "diagnosis" as const };
  if (typeof contact.website === "string" && contact.website.length > 0) return NextResponse.json({ ok: true, requestId }, { status: 202 });

  const fieldErrors = validateLead(contact);
  if (Object.keys(fieldErrors).length) return NextResponse.json({ ok: false, error: "validation", fields: fieldErrors, requestId }, { status: 422 });

  const checked = validateAnswers(body.answers);
  if (!checked.ok) return NextResponse.json({ ok: false, error: "incomplete", missing: checked.missing, requestId }, { status: 422 });

  const companyType = String(contact.companyType);
  const email = String(contact.email).trim().toLowerCase();
  if (!(await domainAcceptsMail(email))) return NextResponse.json({ ok: false, error: "validation", fields: { email: MX_ERROR }, requestId }, { status: 422 });

  const crmContact = {
    visitorId: readVisitorId(request) ?? undefined, // MKT-15: une el recorrido previo al confirmar
    firstName: String(contact.firstName).trim(),
    lastName: String(contact.lastName).trim(),
    company: String(contact.company).trim(),
    jobTitle: String(contact.jobTitle).trim(),
    email,
    freeEmail: isFreeEmail(email),
    companyType,
    contentSegment: SEGMENT_BY_COMPANY_TYPE[companyType] ?? null,
    market: contact.market,
    traceabilityStatus: contact.traceabilityStatus,
    consent: true,
    consentAt: new Date().toISOString(),
    privacyPolicyVersion: PRIVACY_POLICY_VERSION,
    marketingOptIn: contact.marketingOptIn === true,
    attribution: body.attribution ?? null,
    // MKT-16: versión de las condiciones de la demo aceptadas (solo la vigente).
    demoTermsVersion: (contact as { demoTerms?: unknown }).demoTerms === DEMO_TERMS_VERSION ? DEMO_TERMS_VERSION : undefined,
  };

  if (crmConfigured()) {
    try {
      // El CRM recalcula el diagnóstico desde las respuestas: no se le envían puntajes.
      const res = await sendToCrm<{ ok: boolean; pendingId?: string; status?: string; testLink?: string | null; error?: string; fields?: Record<string, string> }>("/api/ingest/pending", { kind: "diagnosis", requestId, contact: crmContact, answers: checked.answers });
      if (res.status === 429) return NextResponse.json({ ok: false, error: "too_many", requestId }, { status: 429 });
      if (res.status === 422) return NextResponse.json({ ok: false, error: "validation", fields: res.body?.fields, requestId }, { status: 422 });
      if (!res.ok || !res.body?.pendingId) throw new Error(`crm_${res.status}`);
      if (res.body.status === "FAILED") return NextResponse.json({ ok: false, error: "email_failed", requestId }, { status: 502 });
      return NextResponse.json({ ok: true, pending: true, pendingId: res.body.pendingId, email, testLink: res.body.testLink ?? undefined, requestId }, { status: 202 });
    } catch (error) {
      console.error(JSON.stringify({ level: "error", msg: "diagnosis_delivery_failed", requestId, error: String(error) }));
      return NextResponse.json({ ok: false, error: "delivery_failed", requestId }, { status: 502 });
    }
  }

  // Sin CRM: comportamiento de vista previa.
  const result = computeDiagnosis(checked.answers, companyType);
  const safe = process.env.NODE_ENV === "production" ? { ...crmContact, firstName: "[redactado]", lastName: "[redactado]", email: email.replace(/^(.).*(@.*)$/, "$1***$2") } : crmContact;
  console.info(JSON.stringify({ level: "info", msg: "diagnosis_received", requestId, contact: safe, routing: result.routing, crmEvents: ["FORM_SUBMITTED", ...result.crmEvents] }));
  return NextResponse.json({ ok: true, pending: false, requestId, ...publicResult(checked.answers, companyType) }, { status: 201 });
}
