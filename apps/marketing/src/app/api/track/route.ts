import { NextResponse } from "next/server";
import { clientIp, readGuardedJson, smallRecord } from "@/lib/http/guard";
import { CRM_COOKIE, crmConfigured, crmCookieOptions, LEGACY_CRM_COOKIE, sendToCrm } from "@/lib/crm/client";
import { gpcOn, LEGACY_VID_COOKIE, readCookie, readVisitorId, VID_COOKIE, vidCookieOptions } from "@/lib/visitor/server";

/**
 * MKT-15 · Actividad del sitio hacia el CRM. El navegador solo llama aquí con consentimiento de analítica.
 * Crea la cookie agrodevec_vid la primera vez y reenvía la visita firmada; si hay cookie de contacto (agrodevec_cid),
 * la visita queda en su ficha. Sin CRM configurado o con Global Privacy Control no se registra nada.
 */
const TYPES = new Set(["page_view", "page_engaged", "cta"]);
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 120;
}

export async function POST(request: Request) {
  const parsed = await readGuardedJson(request, { maxBytes: 4000 });
  if (!parsed.ok) return parsed.response;
  const body = parsed.body;
  if (gpcOn(request) || !crmConfigured()) return new NextResponse(null, { status: 204 });
  if (limited(clientIp(request))) return new NextResponse(null, { status: 429 });
  if (body.consent !== true || !TYPES.has(String(body.type))) return new NextResponse(null, { status: 204 });

  let visitorId = readVisitorId(request);
  const created = !visitorId;
  if (!visitorId) visitorId = crypto.randomUUID();
  const contactToken = readCookie(request, CRM_COOKIE) ?? readCookie(request, LEGACY_CRM_COOKIE);
  const s = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : undefined);
  await sendToCrm("/api/ingest/web", {
    visitorId,
    contactToken: contactToken ?? undefined,
    sessionId: s(body.sessionId, 80),
    type: body.type,
    path: s(body.path, 300) ?? "/",
    title: s(body.title, 160),
    referrer: s(body.referrer, 300),
    utms: smallRecord(body.utms, 10, 150) ?? undefined,
    seconds: typeof body.seconds === "number" ? body.seconds : undefined,
    scroll: typeof body.scroll === "number" ? body.scroll : undefined,
    device: s(body.device, 20),
    event: s(body.event, 60),
    ctaId: s(body.ctaId, 120),
  }).catch(() => null);

  const res = new NextResponse(null, { status: 204 });
  // Se renueva en cada visita para que caduque a los 12 meses sin visitas
  res.cookies.set(VID_COOKIE, visitorId, vidCookieOptions);
  // Migración a la marca AGRODEVEC: el identificador se conserva con el nombre nuevo y se retira el anterior
  if (readCookie(request, LEGACY_VID_COOKIE)) res.cookies.set(LEGACY_VID_COOKIE, "", { path: "/", maxAge: 0 });
  if (contactToken && !readCookie(request, CRM_COOKIE)) {
    res.cookies.set(CRM_COOKIE, contactToken, crmCookieOptions);
    res.cookies.set(LEGACY_CRM_COOKIE, "", { path: "/", maxAge: 0 });
  }
  void created;
  return res;
}
