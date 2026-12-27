/** Semanas del informe (hora de Ecuador, lunes a lunes). Funciones puras: tests/week.test.ts. */
const OFF = 5 * 3_600_000;

/** Lunes 00:00 de Ecuador de la semana que contiene `d`. */
export function weekStart(d: Date) {
  const local = new Date(d.getTime() - OFF);
  const dow = (local.getUTCDay() + 6) % 7; // 0 = lunes
  return new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() - dow) + OFF);
}
export const weekKey = (start: Date) => new Date(start.getTime() - OFF).toISOString().slice(0, 10);
/** El informe sale el lunes desde las 08:00 de Ecuador. */
export function isReportTime(d: Date) {
  const local = new Date(d.getTime() - OFF);
  return local.getUTCDay() === 1 && local.getUTCHours() >= 8;
}
