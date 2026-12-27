import { describe, expect, it } from "vitest";
import { authorsOf, parseWhatsappExport } from "@/lib/whatsapp/parse";

const ANDROID = `27/12/26, 09:15 - Los mensajes y las llamadas están cifrados de extremo a extremo.
27/12/26, 09:15 - Ana Pérez: Hola, vi su video en YouTube
¿Tienen demo?
27/12/26, 09:20 - Carlos (Terra Link): Claro, le envío el enlace
27/12/26, 09:21 - Ana Pérez: <Multimedia omitido>
27/12/26, 21:05 - Ana Pérez: Gracias: lo reviso mañana`;
const IOS = `[27/12/26, 9:15:03 a. m.] Ana Pérez: Hola
[27/12/26, 12:30:00 p. m.] Carlos: Buenas tardes
[27/12/26, 12:05:00 a. m.] Ana Pérez: medianoche`;

describe("parseWhatsappExport", () => {
  it("lee Android con líneas que continúan y omite avisos del sistema", () => {
    const m = parseWhatsappExport(ANDROID);
    expect(m).toHaveLength(4);
    expect(m[0]).toMatchObject({ author: "Ana Pérez", body: "Hola, vi su video en YouTube\n¿Tienen demo?", media: false });
    expect(m[0].at.toISOString()).toBe("2026-12-27T14:15:00.000Z"); // 09:15 en Ecuador
    expect(m[1].author).toBe("Carlos (Terra Link)");
    expect(m[2].media).toBe(true);
    expect(m[3].body).toBe("Gracias: lo reviso mañana");
  });
  it("lee iPhone con a. m. / p. m.", () => {
    const m = parseWhatsappExport(IOS);
    expect(m.map((x) => x.at.toISOString())).toEqual(["2026-12-27T14:15:03.000Z", "2026-12-27T17:30:00.000Z", "2026-12-27T05:05:00.000Z"]);
  });
  it("la clave es estable para no duplicar al reimportar", () => {
    expect(parseWhatsappExport(ANDROID).map((x) => x.key)).toEqual(parseWhatsappExport(ANDROID).map((x) => x.key));
  });
  it("cuenta autores", () => {
    expect(authorsOf(parseWhatsappExport(ANDROID))).toEqual([{ name: "Ana Pérez", n: 3 }, { name: "Carlos (Terra Link)", n: 1 }]);
  });
  it("texto que no es un chat no produce mensajes", () => {
    expect(parseWhatsappExport("hola\nmundo")).toEqual([]);
  });
});
