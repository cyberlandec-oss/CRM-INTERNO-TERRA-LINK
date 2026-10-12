/**
 * Horario hábil de Ecuador (GMT-5, sin horario de verano): lunes a viernes, 08:30–17:30 (MKT-06 §1.3).
 * Feriados: no se consideran en V1 (ajustar manualmente si cae un feriado).
 */
const OFFSET_MIN = -5 * 60;
const MS_MIN = 60_000;

const toLocal = (d: Date) => new Date(d.getTime() + OFFSET_MIN * MS_MIN); // "reloj" de Ecuador en campos UTC
const fromLocal = (d: Date) => new Date(d.getTime() - OFFSET_MIN * MS_MIN);
const hm = (s: string) => {
  const [h, m] = s.split(":").map(Number);
  return h * 60 + (m || 0);
};

function isBusinessDay(local: Date) {
  const day = local.getUTCDay();
  return day >= 1 && day <= 5;
}

/** Suma horas hábiles a una fecha. */
export function addBusinessHours(from: Date, hours: number, start = "08:30", end = "17:30"): Date {
  const startMin = hm(start);
  const endMin = hm(end);
  let remaining = Math.round(hours * 60);
  let local = toLocal(from);
  for (let guard = 0; guard < 400 && remaining > 0; guard++) {
    const minutes = local.getUTCHours() * 60 + local.getUTCMinutes();
    if (!isBusinessDay(local) || minutes >= endMin) {
      local = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + 1, 0, startMin));
      continue;
    }
    if (minutes < startMin) {
      local = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), 0, startMin));
      continue;
    }
    const available = endMin - minutes;
    const used = Math.min(available, remaining);
    local = new Date(local.getTime() + used * MS_MIN);
    remaining -= used;
  }
  return fromLocal(local);
}

/** Horas hábiles transcurridas entre dos fechas (para la mediana del SLA). */
export function businessHoursBetween(a: Date, b: Date, start = "08:30", end = "17:30"): number {
  if (b <= a) return 0;
  const startMin = hm(start);
  const endMin = hm(end);
  let total = 0;
  let cursor = toLocal(a);
  const stop = toLocal(b);
  for (let guard = 0; guard < 2000 && cursor < stop; guard++) {
    const dayStart = Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth(), cursor.getUTCDate());
    if (isBusinessDay(cursor)) {
      const winStart = Math.max(cursor.getTime(), dayStart + startMin * MS_MIN);
      const winEnd = Math.min(stop.getTime(), dayStart + endMin * MS_MIN);
      if (winEnd > winStart) total += (winEnd - winStart) / MS_MIN;
    }
    cursor = new Date(dayStart + 24 * 60 * MS_MIN);
  }
  return total / 60;
}

/** Si la fecha cae fuera de la ventana de envío (hora de Ecuador), la mueve al siguiente inicio de ventana. */
export function nextSendWindow(date: Date, startHour = 8, endHour = 18): Date {
  const local = toLocal(date);
  const h = local.getUTCHours();
  if (h >= startHour && h < endHour) return date;
  const base = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + (h >= endHour ? 1 : 0), startHour, 0));
  return fromLocal(base);
}

export const addDays = (d: Date, days: number) => new Date(d.getTime() + days * 86_400_000);

/** Formato de fecha y hora en Ecuador para la interfaz y los correos. */
export function fmtDate(d: Date | string | null | undefined, withTime = false): string {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("es-EC", {
    timeZone: "America/Guayaquil",
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit", hour12: false } : {}),
  }).format(date);
}

export function fmtTime(d: Date): string {
  return new Intl.DateTimeFormat("es-EC", { timeZone: "America/Guayaquil", hour: "2-digit", minute: "2-digit", hour12: false }).format(d);
}

export function fmtLongDate(d: Date): string {
  return new Intl.DateTimeFormat("es-EC", { timeZone: "America/Guayaquil", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(d);
}

/** Interpreta "aaaa-mm-ddThh:mm" ingresado en la interfaz como hora de Ecuador. */
export function parseLocalDateTime(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!m) return null;
  return fromLocal(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5])));
}

export function toLocalInput(d: Date | null | undefined): string {
  if (!d) return "";
  const l = toLocal(d);
  return l.toISOString().slice(0, 16);
}

export function relative(d: Date | null | undefined, now = new Date()): string {
  if (!d) return "—";
  const diff = d.getTime() - now.getTime();
  const abs = Math.abs(diff);
  const rtf = new Intl.RelativeTimeFormat("es", { numeric: "auto" });
  if (abs < 3_600_000) return rtf.format(Math.round(diff / 60_000), "minute");
  if (abs < 86_400_000) return rtf.format(Math.round(diff / 3_600_000), "hour");
  return rtf.format(Math.round(diff / 86_400_000), "day");
}
