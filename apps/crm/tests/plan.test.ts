import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PLAN_SUMMARY, recommendPlan } from "@/lib/diagnosis/plan";

const base = { a1_volumen: "50_500", a2_proveedores: "lt50", a3_instalaciones: "1", b1_etapas: ["acopio"], b2_lotes: "no", b3_atras: "no", b4_adelante: "no", c1_cobertura: "parte", c2_almacen: "archivos", c3_deforestacion: "no", d1_ue: "gt50", d2_compradores: "mencion", d3_documentos: "no", d4_riesgo: "no", e1_herramienta: "excel", e2_integracion: "no", e3_evaluando: "considerando", f1_problema: "compradores", f2_plazo: "3_6", f3_siguiente: "info" };

describe("Plan recomendado por el diagnóstico", () => {
  it("cooperativa pequeña → Starter, sin piloto", () => {
    const r = recommendPlan(base, "cooperativa");
    expect(r.planId).toBe("starter");
    expect(r.pilot).toBe(false);
    expect(r.path.length).toBeGreaterThanOrEqual(3);
    expect(r.benefits.length).toBeGreaterThanOrEqual(3);
  });
  it("exportador mediano con madurez baja → Professional con piloto primero", () => {
    const r = recommendPlan({ ...base, a2_proveedores: "50_500" }, "exportador");
    expect(r.planId).toBe("professional");
    expect(r.pilot).toBe(true);
    expect(r.path[1]).toContain("Piloto EUDR");
  });
  it("integración con ERP sube de Starter a Professional", () => {
    expect(recommendPlan({ ...base, e2_integracion: "si" }, "acopiador").planId).toBe("professional");
  });
  it("exportador grande → Business; comprador europeo grande → Enterprise", () => {
    expect(recommendPlan({ ...base, a2_proveedores: "gt2000", a1_volumen: "gt2000" }, "exportador").planId).toBe("business");
    expect(recommendPlan({ ...base, a2_proveedores: "gt2000", a1_volumen: "gt2000" }, "importador").planId).toBe("enterprise");
  });
  it("nunca promete ni certifica cumplimiento", () => {
    const r = recommendPlan({ ...base, f3_siguiente: "piloto", e2_integracion: "si" }, "exportador");
    const all = [r.reason, r.note ?? "", ...r.path, ...r.benefits].join(" ");
    expect(all).not.toMatch(/garantiza|certifica|100 ?%/i);
  });
  const pricing = new URL("../../marketing/src/content/marketing/pricing.ts", import.meta.url);
  it.runIf(existsSync(pricing))("precios iguales a la página /precios", () => {
    const src = readFileSync(pricing, "utf8");
    for (const p of Object.values(PLAN_SUMMARY)) expect(src).toMatch(new RegExp(`name: "${p.name}"[\\s\\S]{0,200}price: "\\${p.price.replace(".", "\\.")}"`));
  });
});
