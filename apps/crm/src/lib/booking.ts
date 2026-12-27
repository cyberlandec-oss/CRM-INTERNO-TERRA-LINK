import "server-only";
import { createHash } from "node:crypto";
import { and, eq, gte, inArray, lte, ne } from "drizzle-orm";
import { db, getPool } from "@/db";
import { contacts, handoffs, users, type Contact } from "@/db/schema";
import { createHandoff, findOpenHandoff, pickOwner, scheduleDemo } from "@/lib/engine/handoff";
import { recordEvent } from "@/lib/engine/events";
import { notify } from "@/lib/engine/notify";
import { fmtDate } from "@/lib/time/business";
import { audit } from "@/lib/util/audit";

/**
 * Agenda de demostraciones guiadas (entrega 5, 2026-12-27).
 * Cada comercial publica su horario semanal y su sala de videollamada en «Mi agenda». El lead recibe un enlace personal
 * firmado (/agendar/<token>) en los correos que antes llevaban el calendario externo o un mailto, elige un horario libre
 * y la demo queda AGENDADA con la invitación de calendario (D2 + .ics) y el recordatorio D3 de siempre.
 * Horas en Ecuador (GMT-5, sin horario de verano). Dos leads no pueden tomar el mismo horario (bloqueo por comercial).
 */
export { DEFAULT_AGENDA, agendaOf, agendaReady, bookingToken, readBookingToken, bookingUrl } from "./booking-link";
import { agendaOf, agendaReady } from "./booking-link";

// ---------------------------------------------------------------- quién atiende y horarios libres

const OFFSET = -5 * 60 * 60_000;
const hm = (s: string) => { const [h, m] = s.split(":").map(Number); return h * 60 + (m || 0); };

/** Comercial que atiende al lead: su responsable si tiene agenda publicada; si no, el que asigna la regla; si no, cualquiera con agenda. */
export async function bookingOwner(contact: Contact) {
  const sellers = await db.select().from(users).where(and(eq(users.active, true), inArray(users.role, ["COMERCIAL", "SUPERADMIN"])));
  const ready = sellers.filter((u) => agendaReady(u.agenda));
  if (!ready.length) return null;
  const open = await findOpenHandoff(contact.id);
  for (const id of [open?.ownerId, contact.ownerId, await pickOwner(contact)]) {
    const u = ready.find((x) => x.id === id);
    if (u) return u;
  }
  return ready.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())[0];
}

export type Slot = { start: Date; label: string; day: string };

/** Horarios libres del comercial: franjas de su agenda menos demos ya agendadas, días bloqueados y la anticipación mínima. */
export async function freeSlots(ownerId: string, now = new Date(), excludeHandoffId?: string): Promise<Slot[]> {
  const [u] = await db.select().from(users).where(eq(users.id, ownerId));
  if (!u || !agendaReady(u.agenda)) return [];
  const a = agendaOf(u.agenda);
  const step = a.slotMinutes * 60_000;
  const horizon = new Date(now.getTime() + a.horizonDays * 86_400_000);
  const busy = await db.select({ at: handoffs.scheduledFor, id: handoffs.id }).from(handoffs)
    .where(and(eq(handoffs.ownerId, ownerId), eq(handoffs.status, "AGENDADA"), gte(handoffs.scheduledFor, new Date(now.getTime() - step)), lte(handoffs.scheduledFor, horizon), excludeHandoffId ? ne(handoffs.id, excludeHandoffId) : undefined));
  const taken = busy.filter((b) => b.at).map((b) => b.at!.getTime());
  const earliest = now.getTime() + a.minNoticeHours * 3_600_000;
  const out: Slot[] = [];
  const localNow = new Date(now.getTime() + OFFSET);
  for (let d = 0; d <= a.horizonDays; d++) {
    const day = new Date(Date.UTC(localNow.getUTCFullYear(), localNow.getUTCMonth(), localNow.getUTCDate() + d));
    const iso = day.toISOString().slice(0, 10);
    if (a.blocked.includes(iso)) continue;
    for (const [from, to] of a.days[String(day.getUTCDay())] ?? []) {
      for (let m = hm(from); m + a.slotMinutes <= hm(to); m += a.slotMinutes) {
        const start = new Date(day.getTime() + m * 60_000 - OFFSET);
        const t = start.getTime();
        if (t < earliest || t > horizon.getTime()) continue;
        if (taken.some((x) => Math.abs(x - t) < step)) continue;
        out.push({ start, day: iso, label: `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}` });
      }
    }
  }
  return out;
}

// ---------------------------------------------------------------- reserva

export type BookResult = { ok: true; when: Date; ownerName: string; rescheduled: boolean } | { ok: false; error: string };

export async function bookSlot(contactId: string, startIso: string): Promise<BookResult> {
  const [contact] = await db.select().from(contacts).where(eq(contacts.id, contactId));
  if (!contact) return { ok: false, error: "El enlace ya no es válido." };
  if (contact.unsubscribedAt) return { ok: false, error: "Esta dirección pidió no recibir más comunicaciones. Escríbanos si quiere agendar." };
  const owner = await bookingOwner(contact);
  if (!owner) return { ok: false, error: "No hay horarios publicados en este momento. Responda al correo y le escribimos." };
  const when = new Date(startIso);
  if (Number.isNaN(when.getTime())) return { ok: false, error: "Elija un horario de la lista." };

  // Bloqueo por comercial: dos reservas simultáneas no pueden tomar el mismo horario.
  const lockId = Number.parseInt(createHash("sha256").update(`booking:${owner.id}`).digest("hex").slice(0, 12), 16);
  const client = await getPool().connect();
  try {
    await client.query("SELECT pg_advisory_lock($1)", [lockId]);
    const open = await findOpenHandoff(contact.id);
    const slots = await freeSlots(owner.id, new Date(), open?.id);
    if (!slots.some((s) => s.start.getTime() === when.getTime())) return { ok: false, error: "Ese horario acaba de ocuparse o ya no está disponible. Elija otro." };
    const handoff = open ?? (await createHandoff(contact, "demo", { sendConfirmation: false })).handoff;
    const rescheduled = handoff.status === "AGENDADA" && Boolean(handoff.scheduledFor);
    if (handoff.ownerId !== owner.id) await db.update(handoffs).set({ ownerId: owner.id }).where(eq(handoffs.id, handoff.id));
    if (contact.ownerId !== owner.id) await db.update(contacts).set({ ownerId: owner.id }).where(eq(contacts.id, contact.id));
    await scheduleDemo(handoff.id, when, agendaOf(owner.agenda).meetingUrl, owner.id);
    await recordEvent({ contactId: contact.id, accountId: contact.accountId, type: "DEMO_SELF_BOOKED", source: "site", data: { handoffId: handoff.id, scheduledFor: when.toISOString(), rescheduled } });
    await notify({
      kind: "demo", title: `${rescheduled ? "Demo reagendada" : "Demo agendada"} por el lead · ${contact.company ?? contact.email}`,
      body: `${contact.firstName} ${contact.lastName} eligió el ${fmtDate(when, true)} (hora de Ecuador). Se envió la invitación de calendario.`,
      href: `/demos/${handoff.id}`, userIds: [owner.id], dedupeKey: `booked:${handoff.id}:${when.toISOString()}`, email: true,
    });
    await audit("booking.self_booked", { entityType: "handoff", entityId: handoff.id, detail: { ownerId: owner.id, scheduledFor: when.toISOString(), rescheduled } });
    return { ok: true, when, ownerName: owner.name, rescheduled };
  } finally {
    await client.query("SELECT pg_advisory_unlock($1)", [lockId]).catch(() => undefined);
    client.release();
  }
}
