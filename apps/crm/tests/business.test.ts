import { describe, expect, it } from "vitest";
import { addBusinessHours, businessHoursBetween, nextSendWindow, parseLocalDateTime } from "@/lib/time/business";

const ec = (s: string) => parseLocalDateTime(s)!; // hora de Ecuador

describe("Horario hábil de Ecuador (MKT-06 §1.3)", () => {
  it("4 h hábiles desde las 15:00 de un miércoles vencen el jueves a las 10:00", () => {
    expect(addBusinessHours(ec("2026-10-07T15:00"), 4).toISOString()).toBe(ec("2026-10-08T10:00").toISOString());
  });
  it("una solicitud del viernes a las 20:00 vence el lunes a las 12:30", () => {
    expect(addBusinessHours(ec("2026-10-09T20:00"), 4).toISOString()).toBe(ec("2026-10-12T12:30").toISOString());
  });
  it("cuenta solo horas hábiles entre dos fechas", () => {
    expect(businessHoursBetween(ec("2026-10-09T16:30"), ec("2026-10-12T09:30"))).toBe(2);
  });
  it("la ventana de envío mueve los correos nocturnos a las 08:00", () => {
    expect(nextSendWindow(ec("2026-10-07T22:15")).toISOString()).toBe(ec("2026-10-08T08:00").toISOString());
    expect(nextSendWindow(ec("2026-10-07T10:00")).toISOString()).toBe(ec("2026-10-07T10:00").toISOString());
  });
});
