import { NextResponse } from "next/server";
import { crmConfigured, limited, sendToCrm } from "@/lib/crm";
import { clientIp, readGuardedJson } from "@/lib/guard";

/** Decisión del aviso de cookies: solo un conteo anónimo en el CRM (MKT-15), sin identificadores. */
const DECISIONS = new Set(["todas", "rechazo", "personalizado", "revocado"]);

export async function POST(request: Request) {
  if (limited(`consent:${clientIp(request)}`, 30)) return new NextResponse(null, { status: 429 });
  const parsed = await readGuardedJson<{ decision?: string }>(request, { maxBytes: 500 });
  if (!parsed.ok) return parsed.response;
  if (crmConfigured() && DECISIONS.has(String(parsed.body.decision))) {
    await sendToCrm("/api/ingest/consent", { decision: parsed.body.decision }).catch(() => null);
  }
  return new NextResponse(null, { status: 204 });
}
