/**
 * Proyección de ventas (entrega 8, 2026-12-27). Funciones puras: tests/forecast.test.ts.
 * Valor ponderado = valor anual × probabilidad. La probabilidad por defecto sale de la etapa; el comercial puede fijar otra.
 * Es una estimación interna para planificar, no un compromiso del cliente.
 */
export const STAGE_PROBABILITY: Record<string, number> = { DESCUBRIMIENTO: 10, PROPUESTA: 30, SESION_TECNICA: 40, PILOTO: 60, NEGOCIACION: 80, GANADA: 100, PERDIDA: 0 };
export const probabilityOf = (o: { stage: string; probability: number | null }) =>
  o.stage === "GANADA" ? 100 : o.stage === "PERDIDA" ? 0 : o.probability ?? STAGE_PROBABILITY[o.stage] ?? 0;

export type ForecastOpp = { stage: string; probability: number | null; amountUsd: number | null; expectedCloseAt: Date | null; closedAt: Date | null };
const monthKey = (d: Date) => new Date(d.getTime() - 5 * 3_600_000).toISOString().slice(0, 7); // mes en hora de Ecuador

export function forecast(opps: ForecastOpp[], now = new Date(), months = 6) {
  const keys = Array.from({ length: months }, (_, i) => { const d = new Date(now); d.setUTCDate(15); d.setUTCMonth(d.getUTCMonth() + i); return monthKey(d); });
  const rows = new Map(keys.map((k) => [k, { month: k, open: 0, pipeline: 0, weighted: 0, won: 0 }]));
  let noDate = 0, noAmount = 0, overdue = 0, pipeline = 0, weighted = 0;
  for (const o of opps) {
    if (o.stage === "GANADA") {
      const r = o.closedAt && rows.get(monthKey(o.closedAt));
      if (r) r.won += o.amountUsd ?? 0;
      continue;
    }
    if (o.stage === "PERDIDA") continue;
    if (!o.amountUsd) noAmount++;
    const amount = o.amountUsd ?? 0;
    const w = (amount * probabilityOf(o)) / 100;
    pipeline += amount;
    weighted += w;
    if (!o.expectedCloseAt) { noDate++; continue; }
    // Fecha probable ya pasada sin cerrar: se proyecta en el mes actual y se marca para revisar.
    const k = o.expectedCloseAt < now ? keys[0] : monthKey(o.expectedCloseAt);
    if (o.expectedCloseAt < now) overdue++;
    const r = rows.get(k);
    if (!r) continue;
    r.open++;
    r.pipeline += amount;
    r.weighted += w;
  }
  return { months: [...rows.values()], pipeline, weighted: Math.round(weighted), noDate, noAmount, overdue };
}
