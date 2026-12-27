import { parseLocalDateTime } from "@/lib/time/business";

/**
 * Fecha que envía el asistente: «aaaa-mm-dd» (9:00 de Ecuador), «aaaa-mm-ddThh:mm» (hora de Ecuador) o ISO con zona.
 * undefined = no vino; null = vino con un formato inválido.
 */
export function parseWhen(v: string | undefined): Date | undefined | null {
  if (!v) return undefined;
  // Fecha real: rechaza meses, días u horas imposibles (Date los «corre» en silencio: 2027-13-45 → feb. 2028).
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(v);
  if (!m) return null;
  const [y, mo, da, h = "0", mi = "0"] = m.slice(1).map((x) => x ?? "0");
  const probe = new Date(Date.UTC(+y, +mo - 1, +da));
  if (probe.getUTCMonth() !== +mo - 1 || probe.getUTCDate() !== +da || +h > 23 || +mi > 59) return null;
  let d: Date | null = null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) d = parseLocalDateTime(`${v}T09:00`);
  else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) d = parseLocalDateTime(v);
  else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/.test(v)) d = new Date(v);
  return d && !Number.isNaN(d.getTime()) ? d : null;
}
