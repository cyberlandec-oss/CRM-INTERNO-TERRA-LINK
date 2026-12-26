import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PLAN_TEMPLATES } from "@/lib/email/templates-plan";
import { EXTRA_TEMPLATES } from "@/lib/email/templates-extra";
import { SEGMENT_BY_COMPANY_TYPE } from "@/lib/options";

/**
 * Garantía de que el CRM tiene todas las plantillas que usa y que cada {{variable}} se llena sola con los datos del
 * formulario, del diagnóstico o del proceso (pedido del propietario 2026-12-25). Si falla: falta una plantilla, o una
 * plantilla usa una variable que ningún envío rellena (saldría «{{x}}» al cliente).
 */
const ALL = [...PLAN_TEMPLATES, ...EXTRA_TEMPLATES];
const KEYS = new Set(ALL.map((t) => t.key));

// Variables de contactVars() (lib/engine/mailer.ts): disponibles en todas las plantillas.
const BASE = ["nombre", "apellido", "empresa", "cargo", "email", "tipo_empresa", "mercado", "estado_trazabilidad", "segmento", "solucion", "recurso", "el_recurso", "url_recurso", "url_preferencias", "url_whatsapp", "responsable", "lead_score", "enlace_reservas"];
// Variables que agrega cada envío (vars: {...} en el código que la manda).
const TRIAL = ["duracion", "fecha_fin", "perfil", "recorrido", "bloque_enfoque", "hitos", "dias_activos", "url_condiciones", "url_extension"];
const EXTRAS: Record<string, string[]> = {
  d2: ["fecha_demo", "hora_demo", "enlace_reunion"],
  d3: ["fecha_demo", "hora_demo", "enlace_reunion"],
  b1_demo: ["bloque_debil"],
  dg1: ["resumen_madurez", "recomendacion", "recomendacion_cta", "recomendacion_url", "camino", "plan_nombre", "plan_precio", "plan_motivo", "beneficios", "plan_demo_url"],
  vf1: ["accion", "accion_corta", "url_confirmacion"],
  w0_bienvenida: ["siguiente_paso", "suscripcion", "cta_label", "cta_url"],
  int_handoff: ["vencimiento_sla", "disparador", "resumen_diagnostico", "utm_source", "utm_campaign", "cta_id", "url_crm"],
  int_alerta: ["titulo", "detalle", "url_crm"],
  int_demo: ["novedad", "perfil", "decision", "vence", "estado", "dias_activos", "hitos", "url_crm"],
  campana: ["asunto", "cuerpo"],
  t0_demo_acceso: [...TRIAL, "enlace_acceso", "url_ingreso"],
  t1_demo_recorrido: TRIAL, t1_demo_recordatorio: TRIAL, t2_demo_caso: TRIAL, t3_demo_vence: TRIAL, t4_demo_fin: TRIAL,
};

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx)$/.test(f) && !p.includes("templates-") ? [p] : [];
  });
}

describe("plantillas del CRM", () => {
  it("cada plantilla que el código envía existe (envíos, workflows, serie de demo)", () => {
    const used = new Set<string>();
    for (const f of files(join(__dirname, "../src"))) {
      const s = readFileSync(f, "utf8");
      for (const m of s.matchAll(/(?:sendTemplateToContact|sendInternal)\([^,]+,\s*"([a-z0-9_]+)"/g)) used.add(m[1]);
      for (const m of s.matchAll(/getTemplate\("([a-z0-9_]+)"\)/g)) used.add(m[1]);
      if (f.endsWith("workflows.ts")) for (const m of s.matchAll(/(?:=>|\?|:)\s*\(?"([a-z]\d{1,2}[a-z0-9_]*)"/g)) used.add(m[1]);
      if (f.endsWith("trial/engine.ts")) for (const m of s.matchAll(/"(t\d_demo_[a-z_]+)"/g)) used.add(m[1]);
    }
    expect(used.size).toBeGreaterThan(25);
    expect([...used].filter((k) => !KEYS.has(k))).toEqual([]);
  });

  it("nurturing por segmento: hay módulo 2 y 6 para cada segmento posible (incluido enterprise)", () => {
    const segments = new Set([...Object.values(SEGMENT_BY_COMPANY_TYPE), "enterprise"]);
    for (const s of segments) {
      expect(KEYS.has(`n02_${s}`), `n02_${s}`).toBe(true);
      expect(KEYS.has(`n06_${s}`), `n06_${s}`).toBe(true);
    }
  });

  it("cada {{variable}} de cada plantilla se rellena automáticamente", () => {
    const missing: string[] = [];
    for (const t of ALL) {
      const text = [t.subject, t.preheader, t.body, t.ctaLabel, t.ctaUrl, t.cta2Label, t.cta2Url].filter(Boolean).join(" ");
      const allowed = new Set([...BASE, ...(EXTRAS[t.key] ?? [])]);
      for (const m of text.matchAll(/\{\{\s*([a-z0-9_]+)\s*\}\}/g)) if (!allowed.has(m[1])) missing.push(`${t.key}: {{${m[1]}}}`);
    }
    expect(missing).toEqual([]);
  });

  it("claves únicas, con asunto y cuerpo", () => {
    expect(KEYS.size).toBe(ALL.length);
    for (const t of ALL) {
      expect(t.subject.trim().length, t.key).toBeGreaterThan(5);
      expect(t.body.trim().length, t.key).toBeGreaterThan(5);
    }
  });
});
