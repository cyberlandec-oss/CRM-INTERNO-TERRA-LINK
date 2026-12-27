import { NextResponse } from "next/server";
import { AssistantError, HANDLERS } from "@/lib/assistant/handlers";
import { assistantLimited, userForKey } from "@/lib/assistant/key";
import { audit } from "@/lib/util/audit";

export const dynamic = "force-dynamic";

const err = (status: number, codigo: string, mensaje: string) => NextResponse.json({ ok: false, error: { codigo, mensaje } }, { status, headers: { "Cache-Control": "no-store" } });

/**
 * Servicio del conector MCP del CRM (uso personal del superusuario). POST /api/asistente/<herramienta> con JSON.
 * Autenticación: «Authorization: Bearer crm_…» (Configuración › Asistente IA). Sin sesión de navegador, sin cookies:
 * no aplica CSRF. Cada acción queda en Auditoría; los errores no revelan detalles internos.
 */
export async function POST(request: Request, ctx: RouteContext<"/api/asistente/[accion]">) {
  const { accion } = await ctx.params;
  const user = await userForKey(request.headers.get("authorization"));
  if (!user) {
    await audit("assistant.denied", { detail: { accion: accion.slice(0, 40) }, ip: request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? null });
    return err(401, "NO_AUTORIZADO", "La clave del asistente no es válida o fue revocada. Genere una nueva en Configuración › Asistente IA.");
  }
  if (assistantLimited(user.id)) return err(429, "DEMASIADAS_SOLICITUDES", "Demasiadas consultas en un minuto. Espere un momento.");
  const h = Object.prototype.hasOwnProperty.call(HANDLERS, accion) ? HANDLERS[accion] : undefined;
  if (!h) return err(404, "HERRAMIENTA_DESCONOCIDA", "Esa herramienta no existe.");
  const raw = await request.text();
  if (raw.length > 32_000) return err(413, "DEMASIADO_GRANDE", "La solicitud es demasiado grande.");
  let args: Record<string, unknown> = {};
  if (raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
      args = parsed;
    } catch {
      return err(400, "JSON_INVALIDO", "El cuerpo debe ser un objeto JSON.");
    }
  }
  try {
    const datos = await h.run(args, user);
    return NextResponse.json({ ok: true, datos }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof AssistantError) return err(e.status, e.code, e.message);
    console.error(JSON.stringify({ level: "error", msg: "assistant_failed", accion, error: String(e) }));
    return err(500, "ERROR_INTERNO", "El CRM tuvo un error al procesar la solicitud. Reintente.");
  }
}
