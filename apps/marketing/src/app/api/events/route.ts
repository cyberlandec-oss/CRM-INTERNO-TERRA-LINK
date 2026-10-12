import { NextResponse } from "next/server";
import { CRM_COOKIE, crmConfigured, sendToCrm } from "@/lib/crm/client";

/**
 * Eventos de navegación de contactos ya identificados (cookie del CRM). El navegador solo llama aquí si la persona
 * aceptó cookies analíticas. Sin cookie o sin CRM configurado no se envía nada.
 */
const ALLOWED = new Set(["SOLUTION_PAGE_VIEWED", "INTEGRATION_CTA_CLICKED", "WHATSAPP_CLICKED", "DIAGNOSIS_STARTED"]);

export async function POST(request: Request) {
  const token = request.headers.get("cookie")?.match(new RegExp(`(?:^|; )${CRM_COOKIE}=([^;]+)`))?.[1];
  if (!token || !crmConfigured()) return new NextResponse(null, { status: 204 });
  let body: { event?: string; page?: string; cta_id?: string };
  try {
    body = JSON.parse(await request.text());
  } catch {
    return new NextResponse(null, { status: 204 });
  }
  if (!body.event || !ALLOWED.has(body.event)) return new NextResponse(null, { status: 204 });
  await sendToCrm("/api/ingest/event", { contactToken: decodeURIComponent(token), event: body.event, page: String(body.page ?? "").slice(0, 300), cta_id: String(body.cta_id ?? "").slice(0, 120) }).catch(() => null);
  return new NextResponse(null, { status: 204 });
}
