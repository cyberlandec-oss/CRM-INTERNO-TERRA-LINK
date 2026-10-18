/**
 * MKT-15 · Seguimiento web con cookies (solo con consentimiento de analítica).
 * Las reglas de páginas son editables por el superusuario (Configuración → Sitio web) porque el sitio cambia:
 * el CRM clasifica cada URL en un grupo y un tipo, y las señales comerciales dependen del tipo, no de la URL exacta.
 */
export type PageKind = "producto" | "contenido" | "conversion" | "institucional" | "otro";
export type PageRule = { prefix: string; group: string; kind: PageKind };

export type WebSettings = {
  enabled: boolean;
  /** Una regla por línea: prefijo | grupo | tipo. Gana el prefijo más largo; "*" al final = cualquier subpágina. */
  rules: string;
  /** Páginas de alta intención (prefijos). Dos o más días con visitas en 7 días → aviso al responsable. */
  highIntent: string[];
  /** Lectura de un artículo: segundos visibles o porcentaje de desplazamiento. */
  readSeconds: number;
  readScroll: number;
  /** Retención (LOPDP): páginas de visitantes anónimos, visitantes anónimos sin visitas y páginas de contactos. */
  anonymousEventsDays: number;
  anonymousVisitorDays: number;
  contactEventsDays: number;
  /** Aviso cuando un contacto con demo o contacto pendiente de primer contacto vuelve al sitio. */
  alertReturningHandoff: boolean;
};

export const DEFAULT_WEB: WebSettings = {
  enabled: true,
  rules: [
    "/ | Inicio | institucional",
    "/soluciones | Soluciones | producto",
    "/soluciones/* | Solución por segmento | producto",
    "/integraciones | Integraciones | producto",
    "/plataforma | Plataforma | producto",
    "/precios | Precios | producto",
    "/eudr | EUDR | producto",
    "/blog | Blog | contenido",
    "/blog/* | Artículo del blog | contenido",
    "/recursos | Recursos | contenido",
    "/recursos/* | Recurso descargable | contenido",
    "/diagnostico | Diagnóstico | conversion",
    "/demo | Demo | conversion",
    "/contacto | Contacto | conversion",
    "/nosotros | Nosotros | institucional",
  ].join("\n"),
  highIntent: ["/precios", "/demo", "/contacto", "/integraciones"],
  readSeconds: 45,
  readScroll: 60,
  anonymousEventsDays: 90,
  anonymousVisitorDays: 395,
  contactEventsDays: 365,
  alertReturningHandoff: true,
};

const KINDS: PageKind[] = ["producto", "contenido", "conversion", "institucional", "otro"];

export function parseRules(text: string): PageRule[] {
  return text
    .split("\n")
    .map((l) => l.split("|").map((x) => x.trim()))
    .filter((p) => p.length >= 3 && p[0].startsWith("/"))
    .map(([prefix, group, kind]) => ({ prefix, group: group.slice(0, 60), kind: (KINDS.includes(kind as PageKind) ? kind : "otro") as PageKind }));
}

/** Normaliza una ruta: sin dominio, sin consulta ni ancla, sin barra final, en minúsculas, máx. 300 caracteres. */
export function normalizePath(raw: string): string {
  let p = String(raw ?? "").trim();
  try { if (/^https?:\/\//i.test(p)) p = new URL(p).pathname; } catch { /* */ }
  p = p.split("?")[0].split("#")[0];
  if (!p.startsWith("/")) p = "/" + p;
  p = p.replace(/\/{2,}/g, "/");
  if (p.length > 1) p = p.replace(/\/$/, "");
  return p.toLowerCase().slice(0, 300);
}

/** Clasifica una ruta con las reglas: coincidencia exacta o prefijo con "*"; gana la más específica. */
export function classifyPath(path: string, rules: PageRule[]): { group: string; kind: PageKind } {
  const p = normalizePath(path);
  let best: { rule: PageRule; len: number } | null = null;
  for (const rule of rules) {
    const wild = rule.prefix.endsWith("/*");
    const base = wild ? rule.prefix.slice(0, -2) : rule.prefix;
    const hit = wild ? p.startsWith(base + "/") && p.length > base.length + 1 : p === base;
    const len = base.length + (wild ? 0 : 0.5); // la exacta gana a la comodín del mismo largo
    if (hit && (!best || len > best.len)) best = { rule, len };
  }
  return best ? { group: best.rule.group, kind: best.rule.kind } : { group: "Otras páginas", kind: "otro" };
}

export function isHighIntent(path: string, prefixes: string[]): boolean {
  const p = normalizePath(path);
  return prefixes.some((x) => { const b = normalizePath(x); return p === b || p.startsWith(b + "/"); });
}

/** Host de referencia sin subdominio www; descarta el propio sitio y valores raros. */
export function referrerHost(raw: string | undefined | null, ownHosts: string[] = []): string | null {
  if (!raw) return null;
  try {
    const h = new URL(raw).hostname.toLowerCase().replace(/^www\./, "");
    if (!h || ownHosts.some((o) => h === o.replace(/^www\./, ""))) return null;
    return h.slice(0, 120);
  } catch {
    return null;
  }
}

/** Canal a partir del primer toque: UTM → buscador/red social/sitio de referencia → directo. */
export function channelOf(t: { utms?: Record<string, string>; referrerHost?: string | null } | null | undefined): string {
  if (!t) return "directo";
  const src = t.utms?.utm_source;
  if (src) return src.toLowerCase();
  const h = t.referrerHost ?? "";
  if (!h) return "directo";
  if (/(^|\.)google\.|bing\.com|duckduckgo|yahoo\.|ecosia/.test(h)) return "buscador";
  if (/linkedin|lnkd\.in/.test(h)) return "linkedin (sin UTM)";
  if (/facebook|instagram|t\.co$|twitter|x\.com|youtube|tiktok|whatsapp/.test(h)) return "redes (sin UTM)";
  return `referido: ${h}`;
}
