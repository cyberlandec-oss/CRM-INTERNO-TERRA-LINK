import { describe, expect, it } from "vitest";
import { isReportTime, weekKey, weekStart } from "@/lib/reports/week";

describe("semana del informe", () => {
  it("lunes 00:00 de Ecuador", () => {
    expect(weekStart(new Date("2026-12-27T20:00:00Z")).toISOString()).toBe("2026-12-21T05:00:00.000Z"); // domingo → lunes 21
    expect(weekStart(new Date("2026-12-28T04:59:00Z")).toISOString()).toBe("2026-12-21T05:00:00.000Z"); // domingo 23:59 en Ecuador
    expect(weekStart(new Date("2026-12-28T05:00:00Z")).toISOString()).toBe("2026-12-28T05:00:00.000Z");
    expect(weekKey(weekStart(new Date("2026-12-30T12:00:00Z")))).toBe("2026-12-28");
  });
  it("sale el lunes desde las 08:00", () => {
    expect(isReportTime(new Date("2026-12-28T12:59:00Z"))).toBe(false); // 07:59
    expect(isReportTime(new Date("2026-12-28T13:00:00Z"))).toBe(true); // 08:00
    expect(isReportTime(new Date("2026-12-29T13:00:00Z"))).toBe(false); // martes
  });
});
