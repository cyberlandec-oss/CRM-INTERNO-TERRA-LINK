import { describe, expect, it } from "vitest";
import { contactToken, readContactToken, signBody, verifyBody } from "@/lib/util/sign";

const secret = "s".repeat(64);
describe("Firma sitio → CRM", () => {
  it("acepta una firma válida y rechaza cuerpo alterado, clave distinta o fecha vieja", () => {
    const { timestamp, signature } = signBody(secret, '{"a":1}');
    expect(verifyBody(secret, '{"a":1}', timestamp, signature)).toBe(true);
    expect(verifyBody(secret, '{"a":2}', timestamp, signature)).toBe(false);
    expect(verifyBody("x".repeat(64), '{"a":1}', timestamp, signature)).toBe(false);
    const old = signBody(secret, "{}", String(Date.now() - 10 * 60_000));
    expect(verifyBody(secret, "{}", old.timestamp, old.signature)).toBe(false);
  });
  it("el token de contacto no se puede falsificar", () => {
    const t = contactToken(secret, "abc");
    expect(readContactToken(secret, t)).toBe("abc");
    expect(readContactToken(secret, t.replace("abc", "abd"))).toBeNull();
  });
});
