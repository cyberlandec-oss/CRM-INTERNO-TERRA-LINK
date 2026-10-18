import { NextResponse } from "next/server";
import { CRM_COOKIE, crmConfigured, sendToCrm } from "@/lib/crm/client";
import { readVisitorId, VID_COOKIE } from "@/lib/visitor/server";

/**
 * Decisión del banner de cookies (MKT-15).
 * - Siempre: conteo anónimo de la decisión en el CRM (todas / rechazo / personalizado / revocado), sin identificadores.
 * - Sin analítica: se borran las cookies agtech_vid y agtech_cid y, si existía visitante, su recorrido en el CRM.
 */
const DECISIONS = new Set(["todas", "rechazo", "personalizado", "revocado"]);

export async function POST(request: Request) {
  let body: { analytics?: boolean; decision?: string };
  try {
    body = JSON.parse(await request.text());
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const res = new NextResponse(null, { status: 204 });
  if (crmConfigured() && DECISIONS.has(String(body.decision))) {
    await sendToCrm("/api/ingest/consent", { decision: body.decision }).catch(() => null);
  }
  if (body.analytics !== true) {
    const vid = readVisitorId(request);
    if (vid && crmConfigured()) await sendToCrm("/api/ingest/web/forget", { visitorId: vid }).catch(() => null);
    res.cookies.set(VID_COOKIE, "", { path: "/", maxAge: 0 });
    res.cookies.set(CRM_COOKIE, "", { path: "/", maxAge: 0 });
  }
  return res;
}
