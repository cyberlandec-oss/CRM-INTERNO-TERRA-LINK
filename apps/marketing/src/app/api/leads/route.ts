import { NextResponse } from "next/server";
import { analyticsAllowed, readVisitorId } from "@/lib/visitor/server";
import { isFreeEmail, SEGMENT_BY_COMPANY_TYPE, validateLead, type LeadInput, type LeadType } from "@/lib/leads/validation";
import { resourcePages } from "@/content/marketing/site";
import { PRIVACY_POLICY_VERSION } from "@/lib/legal/privacy";
import { CRM_COOKIE, crmConfigured, crmCookieOptions, sendToCrm } from "@/lib/crm/client";
import { domainAcceptsMail, MX_ERROR } from "@/lib/leads/mx";

const LEAD_TYPES: LeadType[] = ["demo", "diagnosis", "resource", "contact"];

/** Eventos de CRM que produce cada envío (MKT-02 §3). */
const CRM_EVENTS: Record<LeadType, string[]> = {
  demo: ["FORM_SUBMITTED", "DEMO_REQUESTED"],
  diagnosis: ["FORM_SUBMITTED"],
  resource: ["FORM_SUBMITTED", "CONTENT_DOWNLOADED"],
  contact: ["FORM_SUBMITTED", "COMMERCIAL_INTENT_DETECTED"],
};

/**
 * Endpoint público de leads (H01-T033).
 * - Demo, contacto y recursos: el CRM envía un enlace de confirmación; el lead entra al CRM (bienvenida WF-01, luego
 *   WF-04 o WF-02 según MKT-00 §7) cuando la persona confirma su correo en /confirmar. El recurso se entrega al confirmar.
 * - Validación server-side, honeypot y límite de frecuencia por IP.
 * - Con CRM_URL y CRM_INGEST_SECRET: se envía firmado al CRM interno (apps/crm, WF-01) y el sitio guarda la
 *   cookie del contacto para registrar después sus visitas a soluciones y plataforma (solo con consentimiento).
 * - Sin CRM configurado: el lead se registra en el log del servidor (datos personales redactados en producción).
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

async function deliverLead(lead: Record<string, unknown>): Promise<string | null> {
  if (crmConfigured()) {
    const res = await sendToCrm<{ contactToken?: string }>("/api/ingest/lead", lead);
    if (!res.ok) throw new Error(`crm_${res.status}`);
    return res.body?.contactToken ?? null;
  }
  const safe =
    process.env.NODE_ENV === "production"
      ? { ...lead, firstName: "[redactado]", lastName: "[redactado]", email: String(lead.email).replace(/^(.).*(@.*)$/, "$1***$2"), message: lead.message ? "[redactado]" : undefined }
      : lead;
  console.info(JSON.stringify({ level: "info", msg: "lead_received", ...safe }));
  return null;
}

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";

  if (rateLimited(ip)) {
    return NextResponse.json({ ok: false, error: "rate_limited", requestId }, { status: 429 });
  }

  let body: Partial<LeadInput>;
  try {
    body = (await request.json()) as Partial<LeadInput>;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json", requestId }, { status: 400 });
  }

  // Honeypot: respuesta neutra, sin persistir
  if (typeof body.website === "string" && body.website.length > 0) {
    return NextResponse.json({ ok: true, requestId }, { status: 202 });
  }

  if (!body.type || !LEAD_TYPES.includes(body.type)) {
    return NextResponse.json({ ok: false, error: "invalid_type", requestId }, { status: 400 });
  }
  if (body.type === "resource" && !(body.resourceId && resourcePages[body.resourceId])) {
    return NextResponse.json({ ok: false, error: "invalid_resource", requestId }, { status: 400 });
  }

  const errors = validateLead(body);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ ok: false, error: "validation", fields: errors, requestId }, { status: 422 });
  }

  const email = String(body.email).trim().toLowerCase();
  if (!(await domainAcceptsMail(email))) {
    return NextResponse.json({ ok: false, error: "validation", fields: { email: MX_ERROR }, requestId }, { status: 422 });
  }
  const lead = {
    requestId,
    visitorId: readVisitorId(request) ?? undefined, // MKT-15: une el recorrido previo al confirmar
    receivedAt: new Date().toISOString(),
    type: body.type,
    crmEvents: CRM_EVENTS[body.type],
    resourceId: body.type === "resource" ? body.resourceId : undefined,
    firstName: String(body.firstName).trim(),
    lastName: String(body.lastName).trim(),
    company: String(body.company).trim(),
    jobTitle: String(body.jobTitle).trim(),
    email,
    freeEmail: isFreeEmail(email),
    companyType: body.companyType,
    contentSegment: SEGMENT_BY_COMPANY_TYPE[String(body.companyType)] ?? null,
    market: body.market,
    traceabilityStatus: body.traceabilityStatus,
    message: body.message ? String(body.message).trim().slice(0, 1000) : undefined,
    consent: true,
    consentAt: new Date().toISOString(),
    privacyPolicyVersion: PRIVACY_POLICY_VERSION,
    marketingOptIn: body.marketingOptIn === true,
    lead_source: "inbound",
    attribution: body.attribution ?? null,
  };

  // Demo, contacto y recursos: confirmar el correo antes de ingresar al CRM (solo correos que existen y funcionan;
  // el recurso se entrega al confirmar). Sin CRM configurado, el recurso se sigue entregando de inmediato.
  if ((body.type === "demo" || body.type === "contact" || body.type === "resource") && crmConfigured()) {
    try {
      const res = await sendToCrm<{ ok: boolean; pendingId?: string; status?: string; testLink?: string | null; fields?: Record<string, string> }>("/api/ingest/pending", { kind: body.type, requestId, contact: lead });
      if (res.status === 429) return NextResponse.json({ ok: false, error: "too_many", requestId }, { status: 429 });
      if (res.status === 422) return NextResponse.json({ ok: false, error: "validation", fields: res.body?.fields, requestId }, { status: 422 });
      if (!res.ok || !res.body?.pendingId) throw new Error(`crm_${res.status}`);
      if (res.body.status === "FAILED") return NextResponse.json({ ok: false, error: "email_failed", requestId }, { status: 502 });
      return NextResponse.json({ ok: true, pending: true, pendingId: res.body.pendingId, email, testLink: res.body.testLink ?? undefined, requestId }, { status: 202 });
    } catch (error) {
      console.error(JSON.stringify({ level: "error", msg: "lead_delivery_failed", requestId, error: String(error) }));
      return NextResponse.json({ ok: false, error: "delivery_failed", requestId }, { status: 502 });
    }
  }

  let contactToken: string | null = null;
  try {
    contactToken = await deliverLead(lead);
  } catch (error) {
    console.error(JSON.stringify({ level: "error", msg: "lead_delivery_failed", requestId, error: String(error) }));
    return NextResponse.json({ ok: false, error: "delivery_failed", requestId }, { status: 502 });
  }

  const response = NextResponse.json({ ok: true, requestId }, { status: 201 });
  if (contactToken && analyticsAllowed(request)) response.cookies.set(CRM_COOKIE, contactToken, crmCookieOptions);
  return response;
}
