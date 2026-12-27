import { createHmac, timingSafeEqual } from "node:crypto";
import type { Agenda } from "@/db/schema";
import { env } from "@/lib/util/env";

/** Enlace personal de reserva y agenda por defecto (sin dependencias del motor, para usarlo desde el mailer). */
export const DEFAULT_AGENDA: Agenda = {
  enabled: false,
  meetingUrl: "",
  slotMinutes: 30,
  minNoticeHours: 4,
  horizonDays: 14,
  days: { "1": [["09:00", "12:00"], ["14:00", "17:00"]], "2": [["09:00", "12:00"], ["14:00", "17:00"]], "3": [["09:00", "12:00"], ["14:00", "17:00"]], "4": [["09:00", "12:00"], ["14:00", "17:00"]], "5": [["09:00", "12:00"], ["14:00", "16:00"]] },
  blocked: [],
};
export const agendaOf = (a: Agenda | null | undefined): Agenda => ({ ...DEFAULT_AGENDA, ...(a ?? {}), days: a?.days ?? DEFAULT_AGENDA.days, blocked: a?.blocked ?? [] });
export const agendaReady = (a: Agenda | null | undefined) => Boolean(a?.enabled && /^https:\/\//.test(a.meetingUrl ?? "") && Object.values(a.days ?? {}).some((r) => r.length));

// ---------------------------------------------------------------- enlace personal firmado

export function bookingToken(contactId: string) {
  return `${contactId}.${createHmac("sha256", env.ingestSecret).update(`booking.${contactId}`).digest("base64url").slice(0, 32)}`;
}
export function readBookingToken(token: string | null | undefined): string | null {
  if (!token || !env.ingestSecret) return null;
  const i = token.lastIndexOf(".");
  if (i < 1) return null;
  const a = Buffer.from(bookingToken(token.slice(0, i)));
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b) ? token.slice(0, i) : null;
}
export const bookingUrl = (contactId: string) => `${env.publicUrl}/agendar/${encodeURIComponent(bookingToken(contactId))}`;

