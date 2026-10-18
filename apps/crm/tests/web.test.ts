import { describe, expect, it } from "vitest";
import { channelOf, classifyPath, DEFAULT_WEB, isHighIntent, normalizePath, parseRules, referrerHost } from "@/lib/web/config";

const rules = parseRules(DEFAULT_WEB.rules);

describe("MKT-15 · clasificación de páginas", () => {
  it("normaliza rutas", () => {
    expect(normalizePath("https://agtech.ec/Blog/Mi-Articulo/?utm_source=x#a")).toBe("/blog/mi-articulo");
    expect(normalizePath("")).toBe("/");
  });
  it("gana la regla más específica y la exacta a la comodín", () => {
    expect(classifyPath("/", rules)).toEqual({ group: "Inicio", kind: "institucional" });
    expect(classifyPath("/blog", rules).group).toBe("Blog");
    expect(classifyPath("/blog/trazabilidad-por-lote", rules)).toEqual({ group: "Artículo del blog", kind: "contenido" });
    expect(classifyPath("/soluciones/exportadores", rules).kind).toBe("producto");
    expect(classifyPath("/demo", rules).kind).toBe("conversion");
    expect(classifyPath("/privacidad", rules)).toEqual({ group: "Otras páginas", kind: "otro" });
  });
  it("reglas inválidas se ignoran y tipos desconocidos pasan a 'otro'", () => {
    expect(parseRules("sin barra | X | producto\n/x | X | raro")).toEqual([{ prefix: "/x", group: "X", kind: "otro" }]);
  });
  it("alta intención por prefijo", () => {
    expect(isHighIntent("/precios", DEFAULT_WEB.highIntent)).toBe(true);
    expect(isHighIntent("/demo?plan=x", DEFAULT_WEB.highIntent)).toBe(true);
    expect(isHighIntent("/blog/precios", DEFAULT_WEB.highIntent)).toBe(false);
  });
  it("referencia y canal", () => {
    expect(referrerHost("https://www.google.com/search?q=x")).toBe("google.com");
    expect(referrerHost("https://agtech.ec/blog", ["agtech.ec"])).toBeNull();
    expect(channelOf({ referrerHost: "google.com" })).toBe("buscador");
    expect(channelOf({ utms: { utm_source: "LinkedIn" } })).toBe("linkedin");
    expect(channelOf({ referrerHost: "lnkd.in" })).toBe("linkedin (sin UTM)");
    expect(channelOf(null)).toBe("directo");
  });
});
