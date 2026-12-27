import { NextResponse } from "next/server";
import { CAMPANAS } from "@/campanas";
import { crmConfigured, limited, sendToCrm } from "@/lib/crm";
import { clientIp, readGuardedJson, smallRecord } from "@/lib/guard";
import { domainAcceptsMail, MX_ERROR } from "@/lib/mx";
import { FREE_EMAIL, validateLead, type LeadFields } from "@/lib/opciones";

/** Versión de la política de privacidad del sitio (apps/marketing/src/lib/legal/privacy.ts). */
const PRIVACY_POLICY_VERSION = process.env.PRIVACY_POLICY_VERSION ?? "2026-12-27";

type Body = LeadFields & { campana?: unknown; marketingOptIn?: unknown; website?: unknown; attribution?: unknown; message?: unknown };

/**
 * Formulario de una landing → CRM (WF-01 con confirmación del correo).
 * El lead queda pendiente; entra al CRM (contacto, scoring, nurturing) cuando la persona abre el enlace,
 * que vuelve a esta misma landing (/confirmar) y entrega el recurso o registra la solicitud de demostración.
 */
export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  if (limited(`lead:${clientIp(request)}`, 5)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  const parsed = await readGuardedJson<Body>(request);
  if (!parsed.ok) return parsed.response;
  const b = parsed.body;

  // Honeypot: respuesta neutra, sin enviar nada.
  if (typeof b.website === "string" && b.website.length > 0) return NextResponse.json({ ok: true, pending: true, pendingId: "", email: "" }, { status: 202 });

  const campana = typeof b.campana === "string" ? CAMPANAS[b.campana] : undefined;
  if (!campana) return NextResponse.json({ ok: false, error: "invalid_campaign" }, { status: 400 });

  const fields = validateLead(b);
  if (Object.keys(fields).length) return NextResponse.json({ ok: false, error: "validation", fields }, { status: 422 });
  const email = String(b.email).trim().toLowerCase();
  if (!(await domainAcceptsMail(email))) return NextResponse.json({ ok: false, error: "validation", fields: { email: MX_ERROR } }, { status: 422 });
  if (!crmConfigured()) return NextResponse.json({ ok: false, error: "crm_not_configured" }, { status: 503 });

  const now = new Date().toISOString();
  const kind = campana.recurso ? "resource" : "demo";
  const message = kind === "demo" && typeof b.message === "string" && b.message.trim() ? b.message.trim().slice(0, 1000) : undefined;
  const lead = {
    requestId,
    receivedAt: now,
    type: kind,
    resourceId: campana.recurso?.id,
    message,
    origin: "landing",
    firstName: String(b.firstName).trim(),
    lastName: String(b.lastName).trim(),
    company: String(b.company).trim(),
    jobTitle: String(b.jobTitle).trim(),
    email,
    freeEmail: FREE_EMAIL.test(email),
    companyType: b.companyType,
    market: b.market,
    traceabilityStatus: b.traceabilityStatus,
    consent: true,
    consentAt: now,
    privacyPolicyVersion: PRIVACY_POLICY_VERSION,
    marketingOptIn: b.marketingOptIn === true,
    lead_source: "inbound",
    attribution: smallRecord(b.attribution),
  };

  try {
    const res = await sendToCrm<{ ok: boolean; pendingId?: string; status?: string; testLink?: string | null; fields?: Record<string, string> }>("/api/ingest/pending", { kind, requestId, contact: lead });
    if (res.status === 429) return NextResponse.json({ ok: false, error: "too_many" }, { status: 429 });
    if (res.status === 422) return NextResponse.json({ ok: false, error: "validation", fields: res.body?.fields }, { status: 422 });
    if (!res.ok || !res.body?.pendingId) throw new Error(`crm_${res.status}`);
    if (res.body.status === "FAILED") return NextResponse.json({ ok: false, error: "email_failed" }, { status: 502 });
    return NextResponse.json({ ok: true, pending: true, pendingId: res.body.pendingId, email, testLink: res.body.testLink ?? undefined }, { status: 202 });
  } catch (error) {
    console.error(JSON.stringify({ level: "error", msg: "landing_lead_failed", requestId, campana: campana.slug, error: String(error) }));
    return NextResponse.json({ ok: false, error: "delivery_failed" }, { status: 502 });
  }
}
