import { describe, expect, it } from "vitest";
import { cleanTouch } from "@/lib/engine/touch";

describe("atribución · toques de formularios y landings", () => {
  it("acepta el toque serializado que envía el sitio (smallRecord) y conserva los UTM", () => {
    // Así llega desde apps/marketing y apps/landings: cada toque es texto JSON y utms también.
    const sent = JSON.stringify({ utms: JSON.stringify({ utm_source: "LinkedIn", utm_medium: "pagado", utm_campaign: "in_eudr_checklist_2027q1" }), page: "lp:/checklist-eudr", section: "landing", at: "2027-01-05T10:00:00Z" });
    const t = cleanTouch(sent);
    expect(t?.utms).toEqual({ utm_source: "linkedin", utm_medium: "pagado", utm_campaign: "in_eudr_checklist_2027q1" });
    expect(t?.page).toBe("lp:/checklist-eudr");
  });
  it("acepta objetos y descarta basura", () => {
    expect(cleanTouch({ utms: { utm_source: "facebook", otro: "x" }, page: "/" })?.utms).toEqual({ utm_source: "facebook" });
    expect(cleanTouch("no es json")).toBeNull();
    expect(cleanTouch(["a"])).toBeNull();
    expect(cleanTouch(null)).toBeNull();
    expect(cleanTouch("x".repeat(5000))).toBeNull();
  });
});
