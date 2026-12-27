import type { Touch } from "@/db/schema";

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** El sitio envía cada toque ya acotado y serializado como texto (smallRecord); también se aceptan objetos. */
function asObject(v: unknown): Record<string, unknown> | null {
  if (typeof v === "string" && v.length <= 4000) {
    try { v = JSON.parse(v); } catch { return null; }
  }
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
}

export function cleanTouch(t: unknown): Touch | null {
  const o = asObject(t);
  if (!o) return null;
  const utms: Record<string, string> = {};
  const raw = asObject(o.utms) ?? {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content"]) if (typeof raw[k] === "string") utms[k] = (raw[k] as string).slice(0, 120).toLowerCase();
  return { utms, page: str(o.page, 300) || undefined, section: str(o.section, 80) || undefined, cta_id: str(o.cta_id, 120) || undefined, at: str(o.at, 40) || undefined };
}
