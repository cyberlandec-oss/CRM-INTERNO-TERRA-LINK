import { describe, expect, it } from "vitest";
import { forecast, probabilityOf } from "@/lib/forecast";

const now = new Date("2027-01-10T15:00:00Z");
describe("forecast", () => {
  it("probabilidad por etapa o fijada", () => {
    expect(probabilityOf({ stage: "PROPUESTA", probability: null })).toBe(30);
    expect(probabilityOf({ stage: "PROPUESTA", probability: 55 })).toBe(55);
    expect(probabilityOf({ stage: "GANADA", probability: 10 })).toBe(100);
  });
  it("pondera por mes y separa lo que falta", () => {
    const f = forecast([
      { stage: "NEGOCIACION", probability: null, amountUsd: 10000, expectedCloseAt: new Date("2027-02-20T15:00:00Z"), closedAt: null },
      { stage: "PROPUESTA", probability: null, amountUsd: 5000, expectedCloseAt: new Date("2027-01-02T15:00:00Z"), closedAt: null },
      { stage: "PILOTO", probability: null, amountUsd: 3000, expectedCloseAt: null, closedAt: null },
      { stage: "DESCUBRIMIENTO", probability: null, amountUsd: null, expectedCloseAt: new Date("2027-03-01T15:00:00Z"), closedAt: null },
      { stage: "GANADA", probability: null, amountUsd: 7000, expectedCloseAt: null, closedAt: new Date("2027-01-05T15:00:00Z") },
      { stage: "PERDIDA", probability: null, amountUsd: 9000, expectedCloseAt: new Date("2027-01-20T15:00:00Z"), closedAt: null },
    ], now, 3);
    expect(f.months.map((m) => m.month)).toEqual(["2027-01", "2027-02", "2027-03"]);
    expect(f.months[0]).toMatchObject({ open: 1, pipeline: 5000, weighted: 1500, won: 7000 });
    expect(f.months[1]).toMatchObject({ open: 1, weighted: 8000 });
    expect(f.pipeline).toBe(18000);
    expect(f.weighted).toBe(11300);
    expect(f).toMatchObject({ noDate: 1, noAmount: 1, overdue: 1 });
  });
});
