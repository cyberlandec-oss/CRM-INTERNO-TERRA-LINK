import { describe, expect, it } from "vitest";
import { maskEmail, maskPhone, thirdPartyText } from "@/lib/assistant/mask";
import { parseWhen } from "@/lib/assistant/when";

describe("asistente IA · minimización", () => {
  it("oculta correo y teléfono", () => {
    expect(maskEmail("ana.perez@exportadora.ec")).toBe("a***@exportadora.ec");
    expect(maskEmail(null)).toBeNull();
    expect(maskPhone("+593 99 123 4567")).toBe("***567");
    expect(maskPhone("12")).toBe("***");
  });
  it("recorta texto de terceros y quita saltos", () => {
    expect(thirdPartyText("hola\n\nmundo")).toBe("hola mundo");
    expect(thirdPartyText("x".repeat(500), 10)).toBe(`${"x".repeat(10)}…`);
  });
});

describe("asistente IA · fechas", () => {
  it("interpreta fechas en hora de Ecuador", () => {
    expect(parseWhen("2027-01-15")?.toISOString()).toBe("2027-01-15T14:00:00.000Z");
    expect(parseWhen("2027-01-15T16:30")?.toISOString()).toBe("2027-01-15T21:30:00.000Z");
    expect(parseWhen("2027-01-15T16:30:00Z")?.toISOString()).toBe("2027-01-15T16:30:00.000Z");
    expect(parseWhen(undefined)).toBeUndefined();
    expect(parseWhen("mañana")).toBeNull();
    expect(parseWhen("2027-13-45")).toBeNull();
    expect(parseWhen("2027-02-30")).toBeNull();
    expect(parseWhen("2027-01-15T25:00")).toBeNull();
  });
});
