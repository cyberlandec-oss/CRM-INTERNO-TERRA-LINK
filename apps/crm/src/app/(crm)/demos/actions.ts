"use server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { contacts, handoffs } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { logActivity, scheduleDemo, setHandoffStatus } from "@/lib/engine/handoff";
import { afterChange } from "@/lib/engine/lifecycle";
import { sendTemplateToContact } from "@/lib/engine/mailer";
import { syncWorkflows } from "@/lib/engine/workflows";
import { parseLocalDateTime } from "@/lib/time/business";
import { audit } from "@/lib/util/audit";
import { back, bool, opt, s } from "@/lib/util/form";

const path = (id: string) => `/demos/${id}`;

async function load(id: string) {
  const [h] = await db.select().from(handoffs).where(eq(handoffs.id, id));
  if (!h) back("/demos", { error: "Registro inexistente." });
  return h;
}

export async function attemptAction(id: string, fd: FormData) {
  const user = await requireUser(["COMERCIAL"]);
  const h = await load(id);
  await logActivity({ contactId: h.contactId, handoffId: id, type: s(fd, "type") || "llamada", outcome: s(fd, "outcome") || "sin_respuesta", body: opt(fd, "body", 2000), userId: user.id });
  await afterChange(h.contactId);
  back(path(id), { ok: "Intento registrado." });
}

export async function scheduleAction(id: string, fd: FormData) {
  const user = await requireUser(["COMERCIAL"]);
  const when = parseLocalDateTime(s(fd, "when"));
  const url = s(fd, "meetingUrl", 600);
  if (!when || when < new Date()) back(path(id), { error: "Indique una fecha y hora futuras (hora de Ecuador)." });
  if (!/^https:\/\//.test(url)) back(path(id), { error: "Indique el enlace de la reunión (https://…)." });
  const res = await scheduleDemo(id, when!, url, user.id, bool(fd, "sendD2"));
  await audit("handoff.schedule", { userId: user.id, entityType: "handoff", entityId: id });
  back(path(id), { ok: res ? (res.status === "OUTBOX" ? "Demo agendada. D2 generado en modo prueba." : res.status === "SENT" ? "Demo agendada y D2 enviado con la invitación." : `Demo agendada. D2 no enviado: ${res.reason}`) : "Demo agendada." });
}

export async function statusAction(id: string, fd: FormData) {
  const user = await requireUser(["COMERCIAL"]);
  const h = await load(id);
  const status = s(fd, "status") as "REALIZADA" | "NO_ASISTIO" | "CERRADA_SIN_RESPUESTA" | "DESCARTADA";
  if (!["REALIZADA", "NO_ASISTIO", "CERRADA_SIN_RESPUESTA", "DESCARTADA"].includes(status)) back(path(id), { error: "Estado inválido." });
  await setHandoffStatus(id, status, user.id, opt(fd, "notes", 2000) ?? undefined);
  const [c] = await db.select().from(contacts).where(eq(contacts.id, h.contactId));
  let note = "";
  if (status === "NO_ASISTIO" && bool(fd, "sendEmail")) {
    const r = await sendTemplateToContact({ ...c, ownerId: h.ownerId ?? c.ownerId }, "d4", { workflow: "WF-04", userId: user.id });
    note = ` D4: ${r.status}.`;
  }
  if (status === "CERRADA_SIN_RESPUESTA" && bool(fd, "sendEmail")) {
    const r = await sendTemplateToContact({ ...c, ownerId: h.ownerId ?? c.ownerId }, "cierre", { workflow: "WF-04", userId: user.id });
    note = ` Correo de cierre: ${r.status}.`;
  }
  await audit("handoff.status", { userId: user.id, entityType: "handoff", entityId: id, detail: { status } });
  await afterChange(h.contactId);
  await syncWorkflows(h.contactId); // cerrado → vuelve a nurturing (MKT-06 §1.3)
  back(path(id), { ok: `Estado actualizado.${note}` });
}

export async function discoveryAction(id: string, fd: FormData) {
  const user = await requireUser(["COMERCIAL"]);
  const discovery = {
    organizationSize: s(fd, "organizationSize", 300),
    teamSize: s(fd, "teamSize", 300),
    audience: s(fd, "audience", 500),
    decide: s(fd, "decide", 300),
    usa: s(fd, "usa", 300),
    paga: s(fd, "paga", 300),
    plazo: s(fd, "plazo", 300),
    proximo_paso: s(fd, "proximo_paso", 500),
  };
  await db.update(handoffs).set({ discovery }).where(eq(handoffs.id, id));
  await audit("handoff.discovery", { userId: user.id, entityType: "handoff", entityId: id });
  back(path(id), { ok: "Descubrimiento guardado." });
}

export async function reassignAction(id: string, fd: FormData) {
  const user = await requireUser(["COMERCIAL"]);
  const h = await load(id);
  const ownerId = opt(fd, "ownerId");
  await db.update(handoffs).set({ ownerId }).where(eq(handoffs.id, id));
  await db.update(contacts).set({ ownerId }).where(eq(contacts.id, h.contactId));
  await audit("handoff.reassign", { userId: user.id, entityType: "handoff", entityId: id, detail: { ownerId } });
  back(path(id), { ok: "Responsable actualizado." });
}
