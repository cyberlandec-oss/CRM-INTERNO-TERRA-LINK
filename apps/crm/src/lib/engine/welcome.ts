import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { diagnoses, events, type Contact } from "@/db/schema";
import { RESOURCES } from "@/lib/options";
import { getSetting } from "@/lib/settings";
import { recordEvent } from "./events";
import { sendTemplateToContact, whatsappUrl, type SendResult } from "./mailer";

export type WelcomeKind = "demo" | "contact" | "resource" | "diagnosis";

/** ¿Ya recibió la bienvenida (w0 o dg1)? Una sola por contacto, venga del formulario que venga. */
export async function welcomed(contactId: string) {
  const [row] = await db.select({ id: events.id }).from(events).where(and(eq(events.contactId, contactId), eq(events.type, "WELCOME_SENT"))).limit(1);
  return Boolean(row);
}

/** Marca la bienvenida como enviada (dg1 del diagnóstico cuenta como bienvenida). */
export async function markWelcomed(contact: Pick<Contact, "id" | "accountId">, via: string) {
  await recordEvent({ contactId: contact.id, accountId: contact.accountId, type: "WELCOME_SENT", source: "engine", dedupeKey: `welcome:${contact.id}`, data: { via } });
}

/**
 * Bienvenida al confirmar el correo (WF-01): siempre, una vez por contacto, con los datos del formulario. Explica qué
 * pasa ahora según lo que pidió y en qué parte del embudo queda (MKT-00 §7): demo/contacto → equipo comercial (WF-04),
 * recurso → nurturing educativo (WF-02) si aceptó recibir contenido. Sin opt-in no hay marketing: solo se le ofrece.
 */
export async function sendWelcome(contact: Contact, kind: Exclude<WelcomeKind, "diagnosis">, opts: { resourceId?: string } = {}): Promise<SendResult | null> {
  if (await welcomed(contact.id)) return null;
  const general = await getSetting("general");
  const site = general.siteUrl.replace(/\/$/, "");
  const [diag] = await db.select({ id: diagnoses.id }).from(diagnoses).where(eq(diagnoses.contactId, contact.id)).limit(1);
  const resource = opts.resourceId ? RESOURCES[opts.resourceId] : undefined;

  const next: Record<typeof kind, string> = {
    demo: diag
      ? "Recibimos su solicitud de demostración. Con su diagnóstico ya completo, revisamos si corresponde una demo de autoservicio de 3 a 5 días o una demostración guiada, y le escribimos en menos de 4 horas hábiles."
      : "Recibimos su solicitud de demostración. Para prepararla según su tipo de operación necesitamos su **diagnóstico de trazabilidad** (unos 6 minutos): con él decidimos si le corresponde una demo de autoservicio de 3 a 5 días o una demostración guiada.",
    contact: "Recibimos su mensaje. Una persona del equipo le responde en menos de 4 horas hábiles (lunes a viernes, 08:30–17:30, hora de Ecuador).",
    resource: resource ? `Aquí tiene ${resource.title.startsWith("Guía") ? "la" : "el"} **${resource.title}** que solicitó; también le llegará en un correo aparte.` : "Le enviamos el recurso que solicitó en un correo aparte.",
  };
  const wa = whatsappUrl(contact, kind === "demo" ? "Acabo de solicitar una demostración de Terra Link." : "Acabo de escribirles desde el sitio de Terra Link.");
  const cta: Record<typeof kind, { label: string; url: string }> = {
    demo: diag ? { label: "Continuar por WhatsApp", url: wa } : { label: "Completar el diagnóstico", url: "/diagnostico?objetivo=demo" },
    contact: { label: "Continuar por WhatsApp", url: wa },
    resource: resource ? { label: "Descargar el recurso", url: `${site}${resource.pdf}` } : { label: "Evaluar mi trazabilidad", url: "/diagnostico" },
  };
  const suscripcion = contact.marketingOptIn
    ? `Como aceptó recibir contenido, en las próximas semanas le enviaremos guías y casos pensados para ${contact.companyType === "otro" ? "su operación" : "su tipo de empresa"}, como máximo uno por semana. Puede cambiarlo cuando quiera desde sus preferencias.`
    : "No le enviaremos contenido de marketing porque no lo pidió. Si más adelante quiere recibir guías sobre trazabilidad y EUDR, puede activarlo en sus preferencias.";

  const res = await sendTemplateToContact(contact, "w0_bienvenida", {
    workflow: "WF-01",
    vars: { siguiente_paso: next[kind], suscripcion, cta_label: cta[kind].label, cta_url: cta[kind].url, resource_id: opts.resourceId },
  });
  if (res.status === "SENT" || res.status === "OUTBOX") await markWelcomed(contact, `w0:${kind}`);
  return res;
}
