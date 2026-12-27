import { NextResponse } from "next/server";
import { readGuardedJson } from "@/lib/http/guard";
import { crmConfigured, sendToCrm } from "@/lib/crm/client";
import { clientIp, limited } from "@/lib/crm/verify";
import { resourceFiles } from "@/content/marketing/site";

/**
 * Descarga de un recurso por un contacto ya identificado (resultado del diagnóstico).
 * No pide el formulario otra vez: con el token firmado que entregó el CRM al confirmar el correo,
 * registra CONTENT_DOWNLOADED en su ficha (scoring y nurturing) y devuelve el enlace del PDF.
 */
export async function POST(request: Request) {
  if (limited(`download:${clientIp(request)}`, 30)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  const parsed = await readGuardedJson<{ token?: string; resourceId?: string; ctaId?: string }>(request, { maxBytes: 2000 });
  if (!parsed.ok) return parsed.response;
  const { token, resourceId, ctaId } = parsed.body;
  const file = typeof resourceId === "string" ? resourceFiles[resourceId] : undefined;
  if (!file) return NextResponse.json({ ok: false, error: "unknown_resource" }, { status: 404 });
  let recorded = false;
  if (crmConfigured() && typeof token === "string" && token.length > 10 && token.length < 600) {
    try {
      const res = await sendToCrm("/api/ingest/content", { contactToken: token, resourceId, cta_id: typeof ctaId === "string" ? ctaId.slice(0, 120) : undefined });
      recorded = res.ok;
    } catch {
      /* la descarga nunca se bloquea por el CRM */
    }
  }
  return NextResponse.json({ ok: true, href: file.href, recorded });
}
