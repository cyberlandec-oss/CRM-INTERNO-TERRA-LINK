import { describe, expect, it } from "vitest";
import { recommendPlan } from "@/lib/diagnosis/plan";

const base = { a1_customers: "50_500", a2_leads: "lt50", a3_team_size: "1", b1_activities: ["lead_generation"], b2_shared_system: "no", b3_history: "no", b4_ownership: "no", c1_audience: "some", c2_calendar: "archivos", c3_messaging: "no", d1_attribution: "most", d2_reporting: "sometimes", d3_channels: "no", d4_alignment: "no", e1_tools: "excel", e2_connected_tools: "no", e3_evaluation: "considerando", f1_priority: "leads", f2_timeline: "3_6", f3_next_step: "info" };

describe("Siguiente paso del diagnóstico", () => {
  it("recomienda una revisión comercial sin proponer paquetes", () => {
    const r = recommendPlan(base, "servicios");
    expect(r.planId).toBe("consultation");
    expect(r.path.length).toBeGreaterThanOrEqual(3);
    expect(r.benefits.length).toBeGreaterThanOrEqual(3);
    expect(r.demoHref).toBe("/contacto");
  });
  it("no inventa una tarifa ni recomienda un piloto", () => {
    const r = recommendPlan({ ...base, a2_leads: "50_500", f3_next_step: "proyecto" }, "tecnologia");
    expect(r.price).toBe("A convenir");
    expect(r.path.join(" ")).not.toMatch(/piloto|productores|parcelas/i);
  });
  it("incluye los temas prioritarios y deja el alcance para conversar", () => {
    const r = recommendPlan({ ...base, f3_next_step: "conversacion" });
    expect(r.reason).toContain("antes de definir servicios");
    expect(r.path.join(" ")).toContain("alcance");
  });
  it("no hace promesas comerciales no confirmadas", () => {
    const r = recommendPlan({ ...base, f3_next_step: "proyecto", e2_connected_tools: "si" }, "servicios");
    const all = [r.reason, r.note ?? "", ...r.path, ...r.benefits].join(" ");
    expect(all).not.toMatch(/garantiza|certifica|\$\d|100 ?%|EUDR|cacao/i);
  });
});
