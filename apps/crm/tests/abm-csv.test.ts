import { describe, expect, it } from "vitest";
import { parseAbmCsv } from "@/lib/import/abm-csv";

describe("Importación CSV ABM", () => {
  it("acepta cuentas y contactos, conserva comas entrecomilladas y normaliza rubro", () => {
    const rows = parseAbmCsv('empresa,correo,nombre,apellido,cargo,rubro\n"Cooperativa, Norte",ana@example.ec,Ana,Pérez,Gerente,Café\nEmpresa sin contacto,,,,,cacao');
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ company: "Cooperativa, Norte", email: "ana@example.ec", firstName: "Ana", industry: "cafe" });
    expect(rows[1]).toMatchObject({ company: "Empresa sin contacto", email: "", industry: "cacao" });
  });
  it("rechaza estructura incompleta y correos inválidos", () => {
    expect(() => parseAbmCsv('nombre,correo\nA,a@b.ec')).toThrow("empresa");
    expect(() => parseAbmCsv('empresa,correo\nEmpresa,no-es-correo')).toThrow("Correo inválido");
  });
  it("rechaza comillas sin cerrar", () => {
    expect(() => parseAbmCsv('empresa,correo\n"Empresa,a@example.ec')).toThrow("comillas");
  });
});
