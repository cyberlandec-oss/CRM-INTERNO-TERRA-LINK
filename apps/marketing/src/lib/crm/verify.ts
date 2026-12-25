import { NextResponse } from "next/server";
import { publicResult } from "@/lib/diagnosis/present";
import type { Answers } from "@/lib/diagnosis/questions";
import { CRM_COOKIE, crmCookieOptions } from "./client";
import { resourceFiles } from "@/content/marketing/site";

/** Respuesta del CRM al confirmar (o al consultar una confirmación ya hecha). */
export type CrmConfirmed = { ok: true; kind: "diagnosis" | "demo" | "contact" | "resource"; firstName: string; company: string; companyType: string; answers?: Answers; resourceId?: string; contactToken?: string; alreadyConfirmed?: boolean };

/** Arma lo que ve la persona: resultado del diagnóstico o confirmación de demo/contacto. Guarda la cookie del contacto. */
export function confirmedResponse(body: CrmConfirmed, allowTracking = false) {
  const data = {
    ok: true,
    confirmed: true,
    kind: body.kind,
    firstName: body.firstName,
    company: body.company,
    alreadyConfirmed: Boolean(body.alreadyConfirmed),
    result: body.kind === "diagnosis" && body.answers ? publicResult(body.answers, body.companyType) : undefined,
    // Recurso: se entrega al confirmar el correo (solo correos que existen y funcionan reciben el PDF).
    resourceId: body.kind === "resource" && body.resourceId && resourceFiles[body.resourceId] ? body.resourceId : undefined,
    // Permite descargar los recursos desde el resultado sin volver a pedir el formulario (el CRM registra la descarga).
    downloadToken: body.kind === "diagnosis" ? body.contactToken : undefined,
  };
  const res = NextResponse.json(data);
  // agrodevec_cid solo con consentimiento de analítica (MKT-15)
  if (body.contactToken && allowTracking) res.cookies.set(CRM_COOKIE, body.contactToken, crmCookieOptions);
  return res;
}

const hits = new Map<string, number[]>();
export function limited(key: string, max: number, windowMs = 10 * 60_000): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > max;
}

export const clientIp = (request: Request) => request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
