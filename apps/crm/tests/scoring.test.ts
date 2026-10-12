import { describe, expect, it } from "vitest";
import { accountScoreFromCriteria, combineLeadScore, formFit, isIcp, scoreBand, seniorityOf, DEFAULT_SCORING } from "@/lib/scoring/config";

describe("Lead Score", () => {
  it("respeta los topes Fit 40 + Engagement 40 + Comercial 20", () => {
    const s = combineLeadScore({ fitForm: 40, fitDiag: 25, engagement: 70, commercialEvents: 18, commercialDiag: 20 });
    expect(s).toEqual({ fit: 40, engagement: 40, commercial: 20, total: 100 });
  });
  it("el Fit del diagnóstico se limita a 25", () => {
    expect(combineLeadScore({ fitForm: 0, fitDiag: 30, engagement: 0, commercialEvents: 0, commercialDiag: 0 }).fit).toBe(25);
  });
  it("Fit del formulario: empresa global, decisor, correo corporativo y necesidad clara = 40", () => {
    expect(formFit({ companyType: "servicios", market: "global", jobTitle: "Gerente comercial", freeEmail: false, businessNeed: "mejorar_seguimiento" }).total).toBe(40);
  });
  it("Fit del formulario: otra organización local con correo gratuito", () => {
    const f = formFit({ companyType: "otro", market: "ecuador", jobTitle: "Asistente", freeEmail: true, businessNeed: "generar_contactos" });
    expect(f.parts).toEqual({ companyType: 0, market: 2, seniority: 1, corporateEmail: 0, businessNeed: 4 });
  });
  it("seniority detecta cargos de decisión", () => {
    expect(seniorityOf("Jefe de acopio")).toBe("senior");
    expect(seniorityOf("Coordinadora de calidad")).toBe("mid");
    expect(seniorityOf("Asistente")).toBe("other");
  });
  it("ICP: una organización general queda fuera salvo cuenta Enterprise", () => {
    expect(isIcp("otro", false)).toBe(false);
    expect(isIcp("otro", true)).toBe(true);
    expect(isIcp("tecnologia", false)).toBe(true);
  });
  it("rangos 0–39 frío · 40–69 nurturing · 70–84 MQL · 85+ alta", () => {
    expect([39, 40, 70, 85].map((v) => scoreBand(v).tone)).toEqual(["cold", "nurture", "mql", "high"]);
  });
  it("la suma de máximos por dimensión de MKT-07 es 25", () => {
    const all = Object.fromEntries(["D1.1", "D1.2", "D1.3", "D2.1", "D2.2", "D2.3", "D3.1", "D3.2", "D3.3", "D4.1", "D4.2", "D4.3"].map((k) => [k, "Alto"]));
    expect(accountScoreFromCriteria(all)).toMatchObject({ relevance: 25, scale: 25, exposure: 25, strategic: 25, total: 100, missing: 0 });
  });
  it("Account Score toma el mayor entre criterios y diagnóstico por dimensión", () => {
    const s = accountScoreFromCriteria({ "D1.1": "Bajo" }, { relevance: 20, scale: 0, exposure: 0, strategic: 0 });
    expect(s.relevance).toBe(20);
    expect(s.missing).toBe(11);
  });
  it("el máximo del formulario por partes suma 40", () => {
    const f = DEFAULT_SCORING.fitForm;
    const max = Math.max(...Object.values(f.companyType)) + Math.max(...Object.values(f.market)) + f.seniority.senior + f.corporateEmail + Math.max(...Object.values(f.businessNeed));
    expect(max).toBe(40);
  });
});
