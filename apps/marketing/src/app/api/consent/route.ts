import { NextResponse } from "next/server";
import { clientIp, readGuardedJson } from "@/lib/http/guard";
import { limited } from "@/lib/crm/verify";
import { CRM_COOKIE, crmConfigured, LEGACY_CRM_COOKIE, sendToCrm } from "@/lib/crm/client";
import { LEGACY_VID_COOKIE, readVisitorId, VID_COOKIE } from "@/lib/visitor/server";

/**
 * Decisión del banner de cookies (MKT-15).
 * - Siempre: conteo anónimo de la decisión en el CRM (todas / rechazo / personalizado / revocado), sin identificadores.
 * - Sin analítica: se borran las cookies agrodevec_vid y agrodevec_cid (y sus nombres anteriores agtech_vid y agtech_cid) y, si existía visitante, su recorrido en el CRM.
 */
const DECISIONS = new Set(["todas", "rechazo", "personalizado", "revocado"]);

export async function POST(request: Request) {
  if (limited(`consent:${clientIp(request)}`, 30)) return new NextResponse(null, { status: 429 });
  const parsed = await readGuardedJson<{ analytics?: boolean; decision?: string }>(request, { maxBytes: 1000 });
  if (!parsed.ok) return parsed.response;
  const body = parsed.body;
  const res = new NextResponse(null, { status: 204 });
  if (crmConfigured() && DECISIONS.has(String(body.decision))) {
    await sendToCrm("/api/ingest/consent", { decision: body.decision }).catch(() => null);
  }
  if (body.analytics !== true) {
    const vid = readVisitorId(request);
    if (vid && crmConfigured()) await sendToCrm("/api/ingest/web/forget", { visitorId: vid }).catch(() => null);
    res.cookies.set(VID_COOKIE, "", { path: "/", maxAge: 0 });
    res.cookies.set(CRM_COOKIE, "", { path: "/", maxAge: 0 });
    res.cookies.set(LEGACY_VID_COOKIE, "", { path: "/", maxAge: 0 });
    res.cookies.set(LEGACY_CRM_COOKIE, "", { path: "/", maxAge: 0 });
  }
  return res;
}
