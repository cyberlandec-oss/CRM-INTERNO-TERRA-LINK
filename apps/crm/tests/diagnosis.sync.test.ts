import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { computeDiagnosis } from "@/lib/diagnosis/score";

const strip = (s: string) => s.split("\n").filter((l) => !l.startsWith("// COPIA SINCRONIZADA")).join("\n");
const site = new URL("../../marketing/src/lib/diagnosis/", import.meta.url);

describe("Diagnóstico: el CRM usa la misma lógica que el sitio", () => {
  it.runIf(existsSync(new URL("score.ts", site)))("score.ts, questions.ts y plan.ts son idénticos", () => {
    for (const f of ["score.ts", "questions.ts", "plan.ts"]) {
      expect(strip(readFileSync(new URL(`../src/lib/diagnosis/${f}`, import.meta.url), "utf8"))).toBe(readFileSync(new URL(f, site), "utf8"));
    }
  });
  it("caso de prueba de MKT-05: exportador grande que pide demo", () => {
    const r = computeDiagnosis({ a1_volumen: "gt2000", a2_proveedores: "gt2000", a3_instalaciones: "2_5", b1_etapas: ["acopio", "exportacion"], b2_lotes: "parcial", b3_atras: "lento", b4_adelante: "parcial", c1_cobertura: "parte", c2_almacen: "archivos", c3_deforestacion: "no", d1_ue: "gt50", d2_compradores: "si_plazo", d3_documentos: "parcial", d4_riesgo: "informal", e1_herramienta: "excel", e2_integracion: "si", e3_evaluando: "activo", f1_problema: "compradores", f2_plazo: "lt3", f3_siguiente: "demo" }, "exportador");
    expect(r.routing).toBe("WF-04");
    expect(r.leadScoreDelta.commercial).toBe(20);
    expect(r.crmEvents).toContain("DEMO_REQUESTED");
  });
});
