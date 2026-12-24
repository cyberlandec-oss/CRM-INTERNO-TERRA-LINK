"use server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { trials } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { extendTrial, offerGuided, provisionTrial, rejectTrial } from "@/lib/trial/engine";
import { TerraLinkError, terraLink } from "@/lib/trial/terralink";
import { audit } from "@/lib/util/audit";
import { back, s } from "@/lib/util/form";

const path = (id: string) => `/demos/autoservicio?abrir=${id}`;

async function load(id: string) {
  const [t] = await db.select().from(trials).where(eq(trials.id, id));
  if (!t) back("/demos/autoservicio", { error: "Demo inexistente." });
  return t;
}

/** Aprobar (C o ABM) u otorgar de nuevo tras un error: crea la demo en Terra Link y envía T0. */
export async function approveAction(id: string, fd: FormData) {
  const user = await requireUser(["COMERCIAL"]);
  const t = await load(id);
  const days = s(fd, "days") === "3" ? 3 : 5;
  if (!t.profile) back(path(id), { error: "Sin perfil de autoservicio (productor u otro): ofrezca una demo guiada." });
  const r = await provisionTrial(id, { durationDays: days, userId: user.id });
  await audit("trial.approve", { userId: user.id, entityType: "trial", entityId: id, detail: { days, decision: t.decision, result: r.status } });
  back(path(id), r.status === "PROVISIONADA" ? { ok: `Demo otorgada por ${days} días. Se envió el acceso (T0).` } : { error: `No se pudo otorgar: ${r.error ?? r.status}` });
}

export async function rejectAction(id: string, fd: FormData) {
  const user = await requireUser(["COMERCIAL"]);
  const reason = s(fd, "reason", 300);
  if (reason.length < 3) back(path(id), { error: "Indique el motivo del rechazo." });
  await rejectTrial(id, reason, user.id);
  await audit("trial.reject", { userId: user.id, entityType: "trial", entityId: id, detail: { reason } });
  back(path(id), { ok: "Demo rechazada. El handoff sigue abierto para el contacto humano." });
}

export async function guidedAction(id: string) {
  const user = await requireUser(["COMERCIAL"]);
  await offerGuided(id, user.id);
  await audit("trial.guided", { userId: user.id, entityType: "trial", entityId: id });
  back(path(id), { ok: "Marcada como demo guiada: agéndela desde el handoff." });
}

export async function extendAction(id: string, fd: FormData) {
  const user = await requireUser(["COMERCIAL"]);
  const days = Math.min(5, Math.max(1, Number(s(fd, "days")) || 2));
  try {
    await extendTrial(id, days, user.id);
  } catch (e) {
    back(path(id), { error: e instanceof TerraLinkError ? e.message : "No se pudo extender." });
  }
  await audit("trial.extend", { userId: user.id, entityType: "trial", entityId: id, detail: { days } });
  back(path(id), { ok: `Demo extendida ${days} día(s).` });
}

export async function suspendAction(id: string, fd: FormData) {
  const user = await requireUser(["SUPERADMIN"]);
  const t = await load(id);
  const reason = s(fd, "reason", 300);
  if (reason.length < 3) back(path(id), { error: "Indique el motivo de la suspensión." });
  try {
    await terraLink.suspend(t.trialRef, reason);
  } catch (e) {
    back(path(id), { error: e instanceof TerraLinkError ? e.message : "No se pudo suspender." });
  }
  await audit("trial.suspend", { userId: user.id, entityType: "trial", entityId: id, detail: { reason } });
  back(path(id), { ok: "Demo suspendida en Terra Link." });
}
