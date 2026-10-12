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
  it("caso de prueba: una organización grande solicita contacto", () => {
    const r = computeDiagnosis({ a1_customers: "gt2000", a2_leads: "gt2000", a3_team_size: "2_5", b1_activities: ["lead_generation", "campaigns", "opportunities"], b2_shared_system: "parcial", b3_history: "lento", b4_ownership: "parcial", c1_audience: "some", c2_calendar: "archivos", c3_messaging: "no", d1_attribution: "most", d2_reporting: "regular", d3_channels: "parcial", d4_alignment: "informal", e1_tools: "excel", e2_connected_tools: "si", e3_evaluation: "activo", f1_priority: "leads", f2_timeline: "lt3", f3_next_step: "contacto" }, "tecnologia");
    expect(r.routing).toBe("WF-04");
    expect(r.leadScoreDelta.commercial).toBe(20);
    expect(r.crmEvents).toContain("DEMO_REQUESTED");
  });
});
