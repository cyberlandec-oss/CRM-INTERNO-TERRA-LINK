import { describe, expect, it } from "vitest";
import { originOf, taggedLink } from "@/lib/origin";

describe("originOf", () => {
  it("usa la marca de origen del primer toque", () => {
    expect(originOf({ firstUtmSource: "youtube" }).channel).toBe("youtube");
    expect(originOf({ firstUtmSource: "ig", firstUtmMedium: "social" }).channel).toBe("instagram");
    expect(originOf({ firstUtmSource: "LinkedIn" }).channel).toBe("linkedin");
    expect(originOf({ firstUtmMedium: "email" }).channel).toBe("correo");
  });
  it("el canal fijado a mano manda", () => {
    expect(originOf({ originChannel: "whatsapp", firstUtmSource: "youtube" }).channel).toBe("whatsapp");
  });
  it("sin utm usa el sitio de procedencia", () => {
    expect(originOf({ visitorTouch: { referrerHost: "www.google.com" } }).channel).toBe("buscador");
    expect(originOf({ visitorTouch: { referrerHost: "l.instagram.com" } }).channel).toBe("instagram");
    expect(originOf({ visitorTouch: { referrerHost: "revista-cacao.ec" } }).channel).toBe("referido");
  });
  it("detecta el artículo del blog de la página de entrada", () => {
    const o = originOf({ visitorTouch: { landing: "https://agtech.ec/blog/como-solicitar-su-demo?x=1" } });
    expect(o).toEqual({ channel: "blog", article: "como-solicitar-su-demo" });
    expect(originOf({ firstUtmSource: "linkedin", firstTouch: { page: "/blog/eudr-cacao" } })).toEqual({ channel: "linkedin", article: "eudr-cacao" });
  });
  it("sin datos queda como directo o desconocido", () => {
    expect(originOf({})).toEqual({ channel: "directo", article: null });
    expect(originOf({ visitorTouch: { referrerHost: "localhost" } }).channel).toBe("directo");
  });
});

describe("taggedLink", () => {
  it("arma el enlace con la marca de origen", () => {
    const u = new URL(taggedLink("https://agtech.ec", "/blog/eudr", "instagram", "lanzamiento_2027", "post_1"));
    expect(u.searchParams.get("utm_source")).toBe("instagram");
    expect(u.searchParams.get("utm_medium")).toBe("social");
    expect(u.searchParams.get("utm_campaign")).toBe("lanzamiento_2027");
    expect(u.pathname).toBe("/blog/eudr");
  });
});
