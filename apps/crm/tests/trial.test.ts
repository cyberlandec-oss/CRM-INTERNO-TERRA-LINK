import { describe, expect, it } from "vitest";
import { DEFAULT_TRIAL_RULES, evaluateTrial, focusBlocksOf, profileOf, type TrialInput } from "@/lib/trial/evaluate";
import { signTl, verifyTl } from "@/lib/trial/terralink";

// MKT-16 §3–§4: regla de otorgamiento de la demo de autoservicio y firma del contrato con Terra Link.
const base: TrialInput = {
  email: "ana@exportadora.ec", emailVerified: true, freeEmail: false, companyType: "exportador", icpValid: true,
  leadScore: 72, scoreFit: 30, answers: { b1_etapas: ["acopio", "exportacion"], f3_siguiente: "demo" },
  maturity: [{ blockId: "A", ratio: 0.1 }, { blockId: "B", ratio: 0.5 }, { blockId: "C", ratio: 0.2 }, { blockId: "D", ratio: 0.8 }, { blockId: "E", ratio: 0.3 }],
  accountScore: 40, accountTier: "NONE", recentTrialsSameDomainOrAccount: 0, trialsLast24h: 0,
};
const ev = (over: Partial<TrialInput> = {}) => evaluateTrial({ ...base, ...over });

describe("perfil de la demo (formulario + b1)", () => {
  it("exportador, acopio y comprador según el formulario", () => {
    expect(profileOf("exportador", null).profile).toBe("EXPORTER");
    expect(profileOf("cooperativa", null).profile).toBe("COOP");
    expect(profileOf("importador", null).profile).toBe("BUYER");
    expect(profileOf("fabricante", null).profile).toBe("BUYER");
  });
  it("b1 corrige al formulario y queda anotado", () => {
    const r = profileOf("acopiador", { b1_etapas: ["acopio", "exportacion"] });
    expect(r.profile).toBe("EXPORTER");
    expect(r.note).toMatch(/corrige/);
  });
  it("productor y otro no tienen demo de autoservicio", () => {
    expect(profileOf("productor", { b1_etapas: ["acopio"] }).profile).toBeNull();
    expect(profileOf("otro", null).profile).toBeNull();
  });
  it("bloques de enfoque: los dos más débiles entre B y E (A y F no cuentan)", () => {
    expect(focusBlocksOf(base.maturity)).toEqual(["C", "E"]);
  });
});

describe("regla A / B / ABM / C", () => {
  it("A · 5 días con Lead Score ≥ 70 e ICP", () => {
    expect(ev()).toMatchObject({ decision: "A", durationDays: 5, profile: "EXPORTER", automatic: true });
  });
  it("A · 5 días también por intención (f3 demo/piloto) con Fit ≥ 20 aunque el score sea bajo", () => {
    expect(ev({ leadScore: 45, scoreFit: 22, answers: { b1_etapas: ["exportacion"], f3_siguiente: "piloto" } })).toMatchObject({ decision: "A", durationDays: 5 });
  });
  it("B · 3 días con score 40–69, f3 demo y Fit bajo", () => {
    expect(ev({ leadScore: 55, scoreFit: 15 })).toMatchObject({ decision: "B", durationDays: 3, automatic: true });
  });
  it("C · score < 40 va a revisión, no se rechaza", () => {
    expect(ev({ leadScore: 30, scoreFit: 10 })).toMatchObject({ decision: "C", automatic: false });
  });
  it("C · sin pedir demo en f3 y score bajo el MQL", () => {
    expect(ev({ leadScore: 50, scoreFit: 15, answers: { b1_etapas: ["exportacion"], f3_siguiente: "info" } }).decision).toBe("C");
  });
  it("ABM · Tier 1 o Account Score ≥ 80: un clic, nunca automática", () => {
    expect(ev({ accountTier: "TIER_1" })).toMatchObject({ decision: "ABM", durationDays: 5, automatic: false });
    expect(ev({ accountScore: 85 })).toMatchObject({ decision: "ABM", automatic: false });
  });
  it("bloqueos → C con motivo: correo gratuito, sin confirmar, competidor, enfriamiento, cupo, sin diagnóstico", () => {
    const motivos = (o: Partial<TrialInput>, rules = DEFAULT_TRIAL_RULES) => evaluateTrial({ ...base, ...o }, rules);
    expect(motivos({ freeEmail: true }).reasons.join()).toMatch(/correo gratuito/);
    expect(motivos({ emailVerified: false }).reasons.join()).toMatch(/no confirmado/);
    expect(motivos({}, { ...DEFAULT_TRIAL_RULES, competitorDomains: ["exportadora.ec"] }).reasons.join()).toMatch(/competidor/);
    expect(motivos({ recentTrialsSameDomainOrAccount: 1 }).reasons.join()).toMatch(/90 días/);
    expect(motivos({ trialsLast24h: 20 }).reasons.join()).toMatch(/cupo/);
    expect(motivos({ answers: null }).reasons.join()).toMatch(/diagnóstico/);
    for (const o of [{ freeEmail: true }, { emailVerified: false }, { trialsLast24h: 99 }]) expect(motivos(o).decision).toBe("C");
  });
  it("sin aceptar las condiciones de la demo → revisión; sin el dato (no aplica) no bloquea", () => {
    expect(ev({ demoTermsAccepted: false })).toMatchObject({ decision: "C", automatic: false });
    expect(ev({ demoTermsAccepted: false }).reasons.join()).toMatch(/condiciones/);
    expect(ev({ demoTermsAccepted: true }).decision).toBe("A");
  });
  it("un bloqueo también frena una cuenta ABM (primero los bloqueos)", () => {
    expect(ev({ accountTier: "TIER_1", freeEmail: true }).decision).toBe("C");
  });
  it("productor → C con su motivo (demo guiada)", () => {
    const r = ev({ companyType: "productor", answers: { b1_etapas: ["acopio"], f3_siguiente: "demo" } });
    expect(r).toMatchObject({ decision: "C", profile: null });
    expect(r.reasons.join()).toMatch(/guiada/);
  });
  it("interruptor general apagado: todo va a revisión", () => {
    expect(evaluateTrial(base, { ...DEFAULT_TRIAL_RULES, autoEnabled: false }).decision).toBe("C");
  });
  it("muchas brechas no suben de categoría (gap ≠ oportunidad)", () => {
    const flojo = base.maturity.map((m) => ({ ...m, ratio: 0 }));
    expect(ev({ leadScore: 30, scoreFit: 10, maturity: flojo }).decision).toBe("C");
  });
});

describe("firma CRM ↔ Terra Link (segundos, ventana 5 min)", () => {
  const secret = "k".repeat(40);
  it("válida, alterada, vencida y con formato incorrecto", () => {
    const body = JSON.stringify({ trial_ref: "trl_x", event: "TRIAL_STARTED" });
    const { timestamp, signature } = signTl(secret, body);
    expect(timestamp).toMatch(/^\d{10}$/);
    expect(verifyTl(secret, body, timestamp, signature)).toBe(true);
    expect(verifyTl(secret, body + " ", timestamp, signature)).toBe(false);
    const old = String(Math.floor(Date.now() / 1000) - 600);
    expect(verifyTl(secret, body, old, signTl(secret, body, old).signature)).toBe(false);
    expect(verifyTl(secret, body, `${timestamp}000`, signature)).toBe(false); // milisegundos: rechazado
    expect(verifyTl("corto", body, timestamp, signTl("corto", body, timestamp).signature)).toBe(false);
  });
});
