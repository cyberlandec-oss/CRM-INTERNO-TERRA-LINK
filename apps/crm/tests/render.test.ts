import { describe, expect, it } from "vitest";
import { fillVars, missingVars, renderEmail } from "@/lib/email/render";
import { PLAN_TEMPLATES } from "@/lib/email/templates-plan";
import { EXTRA_TEMPLATES } from "@/lib/email/templates-extra";

const opts = { token: "tok", publicUrl: "https://crm.agtech.ec", siteUrl: "https://agtech.ec", senderName: "Ana", senderTitle: "Comercial", companyLegalName: "AG TECH EC S.A.", preferencesUrl: "https://crm.agtech.ec/preferencias?t=abc" };

describe("Render de correos", () => {
  it("añade UTM a enlaces del sitio y los pasa por el seguimiento", () => {
    const r = renderEmail({ subject: "Hola {{nombre}}", body: "Texto", ctaLabel: "Ver", ctaUrl: "/diagnostico", utmCampaign: "in_nurturing_2026q4", utmContent: "email_n04" }, { ...opts, vars: { nombre: "Ana" }, kind: "marketing" });
    expect(r.subject).toBe("Hola Ana");
    expect(r.links[0].url).toBe("https://agtech.ec/diagnostico?utm_source=email&utm_medium=email&utm_campaign=in_nurturing_2026q4&utm_content=email_n04");
    expect(r.html).toContain("https://crm.agtech.ec/r/tok/0");
    expect(r.html).toContain("accion=baja");
  });
  it("escapa los valores de las variables (sin inyección de HTML)", () => {
    const r = renderEmail({ subject: "x", body: "Empresa: {{empresa}}" }, { ...opts, vars: { nombre: "<b>", empresa: "<script>alert(1)</script>" }, kind: "transaccional" });
    expect(r.html).not.toContain("<script>alert");
    expect(r.html).toContain("&lt;script&gt;");
  });
  it("los PDF no llevan UTM y los correos internos no tienen seguimiento", () => {
    const r = renderEmail({ subject: "x", body: "y", ctaLabel: "PDF", ctaUrl: "/recursos/archivos/a.pdf", utmCampaign: "c" }, { ...opts, vars: {}, kind: "marketing" });
    expect(r.links[0].url).toBe("https://agtech.ec/recursos/archivos/a.pdf");
    const i = renderEmail({ subject: "x", body: "y", ctaLabel: "Abrir", ctaUrl: "https://crm.agtech.ec/demos/1" }, { ...opts, vars: {}, kind: "interno" });
    expect(i.links).toHaveLength(0);
  });
  it("detecta variables sin dato", () => {
    expect(missingVars("{{fecha_demo}} {{nombre}}", { nombre: "A" })).toEqual(["fecha_demo"]);
    expect(fillVars("{{a}}-{{b}}", { a: 1 })).toBe("1-");
  });
  it("todas las plantillas tienen asunto y texto, y ninguna promete cumplimiento EUDR", () => {
    for (const t of [...PLAN_TEMPLATES, ...EXTRA_TEMPLATES]) {
      expect(t.subject.length, t.key).toBeGreaterThan(3);
      expect(t.body.length, t.key).toBeGreaterThan(5);
      expect(/(?<!no )(garantiza|certifica)(mos)? el cumplimiento/i.test(t.subject + t.body), t.key).toBe(false);
    }
  });
  it("hay módulo por segmento para los correos 2 y 6 (MKT-04 §4)", () => {
    for (const seg of ["exportador", "procesador", "acopiador", "cooperativa", "comprador", "enterprise"]) {
      expect(PLAN_TEMPLATES.some((t) => t.key === `n02_${seg}`)).toBe(true);
      expect(PLAN_TEMPLATES.some((t) => t.key === `n06_${seg}`)).toBe(true);
    }
  });
});

describe("Listas dentro de un párrafo", () => {
  it("una línea de texto seguida de líneas «- » genera párrafo y lista", () => {
    const r = renderEmail({ subject: "x", body: "Novedades:\n- Uno\n- Dos" }, { ...opts, vars: {}, kind: "marketing" });
    expect(r.html).toContain("<ul");
    expect(r.html).toMatch(/<p[^>]*>Novedades:<\/p>\s*<ul/);
  });
});
