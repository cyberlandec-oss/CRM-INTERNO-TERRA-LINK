"use server";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { contacts, tasks, users } from "@/db/schema";
import { requireUser, type SessionUser } from "@/lib/auth/session";
import { completeTask, createManualTask, postponeTask, reopenTask } from "@/lib/tasks";
import { addBusinessHours, parseLocalDateTime } from "@/lib/time/business";
import { audit } from "@/lib/util/audit";

const back = (to: string, msg: Record<string, string>) => redirect(`${to}${to.includes("?") ? "&" : "?"}${new URLSearchParams(msg)}`);
const safeBack = (v: FormDataEntryValue | null) => { const s = String(v ?? "/tareas"); return s.startsWith("/") && !s.startsWith("//") ? s : "/tareas"; };

/** Solo el responsable de la tarea o el superusuario la cierran o posponen (autorización en el servidor). */
async function ownTask(id: string, user: SessionUser) {
  const [t] = await db.select().from(tasks).where(eq(tasks.id, id));
  if (!t || (t.ownerId !== user.id && user.role !== "SUPERADMIN")) return null;
  return t;
}

export async function createTaskAction(fd: FormData) {
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  const to = safeBack(fd.get("back"));
  const title = String(fd.get("title") ?? "").trim().slice(0, 200);
  const dueAt = parseLocalDateTime(String(fd.get("dueAt") ?? ""));
  if (!title || !dueAt) back(to, { error: "Escriba qué hay que hacer y para cuándo." });
  let ownerId = String(fd.get("ownerId") ?? "") || user.id;
  if (ownerId !== user.id) {
    // Asignar a otra persona: solo a usuarios activos; Marketing y Comercial pueden pasarse tareas entre sí.
    const [o] = await db.select({ id: users.id, active: users.active }).from(users).where(eq(users.id, ownerId));
    if (!o?.active) ownerId = user.id;
  }
  const contactId = String(fd.get("contactId") ?? "") || null;
  if (contactId) {
    const [c] = await db.select({ id: contacts.id }).from(contacts).where(eq(contacts.id, contactId));
    if (!c) back(to, { error: "El contacto no existe." });
  }
  const t = await createManualTask({ title, dueAt: dueAt!, ownerId, contactId, notes: String(fd.get("notes") ?? "").trim().slice(0, 2000) || null, createdById: user.id });
  await audit("task.created", { userId: user.id, entityType: "task", entityId: t.id, detail: { ownerId, contactId } });
  back(to, { ok: "Tarea creada." });
}

export async function completeTaskAction(id: string, fd: FormData) {
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  const to = safeBack(fd.get("back"));
  const t = await ownTask(id, user);
  if (!t) back(to, { error: "Solo su responsable puede cerrar esta tarea." });
  await completeTask(id, user.id, fd.get("discard") ? "descartada" : "hecha");
  await audit("task.completed", { userId: user.id, entityType: "task", entityId: id, detail: { discard: Boolean(fd.get("discard")) } });
  back(to, { ok: fd.get("discard") ? "Tarea descartada." : "Tarea hecha." });
}

export async function postponeTaskAction(id: string, fd: FormData) {
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  const to = safeBack(fd.get("back"));
  const t = await ownTask(id, user);
  if (!t) back(to, { error: "Solo su responsable puede posponer esta tarea." });
  const hours = Number(fd.get("hours")) || 24;
  // Se cuenta desde el vencimiento actual (o desde ahora si ya venció): posponer nunca adelanta una tarea.
  const base = new Date(Math.max(Date.now(), t!.dueAt.getTime()));
  const until = addBusinessHours(base, hours >= 24 ? 9 * (hours / 24) : hours);
  await postponeTask(id, until);
  await audit("task.postponed", { userId: user.id, entityType: "task", entityId: id, detail: { until: until.toISOString() } });
  back(to, { ok: "Tarea pospuesta." });
}

export async function reopenTaskAction(id: string, fd: FormData) {
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  const to = safeBack(fd.get("back"));
  if (!(await ownTask(id, user))) back(to, { error: "Solo su responsable puede reabrir esta tarea." });
  await reopenTask(id);
  back(to, { ok: "Tarea reabierta." });
}
