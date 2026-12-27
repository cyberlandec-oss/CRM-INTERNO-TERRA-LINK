import { eq } from "drizzle-orm";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { DEFAULT_SCORING, type ScoringConfig } from "@/lib/scoring/config";
import { DEFAULT_WEB, type WebSettings } from "@/lib/web/config";
import { DEFAULT_TRIAL_RULES, type TrialRules } from "@/lib/trial/evaluate";

/** Ajustes operativos. Valores por defecto según MKT-04 §1, MKT-06 §1.3, MKT-07 y MKT-08. Editables por el superusuario. */
export type GeneralSettings = {
  companyLegalName: string; // nombre de la empresa en el pie legal de los correos
  siteUrl: string; // sitio público (enlaces de los correos)
  senderName: string; // remitente de marketing: persona real del equipo (MKT-04 §1)
  senderTitle: string;
  replyTo: string;
  slaBusinessHours: number; // primer contacto humano ≤ 4 h hábiles
  reassignBusinessHours: number; // reasignar si pasan 8 h
  autoReassign: boolean;
  businessStart: string; // 08:30 (hora de Ecuador)
  businessEnd: string; // 17:30
  sendWindowStart: number; // hora local desde la que se envían correos automáticos
  sendWindowEnd: number;
  frequencyDays: number; // máx. 1 correo automatizado cada 3 días (suma de workflows)
  inactivityDays: number; // WF-06: 30 días sin engagement significativo
  abmNoActivityDays: number; // alerta ABM: 21 días
  bofuAfterDays: number; // días entre B1 y B2 del track MQL
  testDomains: string[]; // dominios del equipo: contactos de prueba excluidos de dashboards
  bookingUrl: string; // calendario de reservas (correo D4)
  goalLeads: number;
  goalMql: number;
  goalDemos: number;
  campaignStart: string; // inicio del periodo de 90 días (aaaa-mm-dd)
  /** Informe semanal por correo (entrega 11): lunes desde las 08:00 de Ecuador, a estos destinatarios. */
  weeklyReportEnabled: boolean;
  managementEmails: string[];
  /** Demo de autoservicio (MKT-16 §4): umbrales propuestos, a calibrar con las primeras 30 demos. */
  trial: TrialRules;
};

export const DEFAULT_GENERAL: GeneralSettings = {
  companyLegalName: "AGRODEVEC",
  siteUrl: process.env.SITE_URL ?? "https://agtech.ec",
  // Firma cuando el contacto no tiene comercial asignado; con responsable, firma esa persona (mailer.ts).
  senderName: "Equipo Terra Link",
  senderTitle: "Atención comercial",
  replyTo: process.env.SMTP_REPLY_TO ?? "",
  slaBusinessHours: 4,
  reassignBusinessHours: 8,
  autoReassign: false,
  businessStart: "08:30",
  businessEnd: "17:30",
  sendWindowStart: 8,
  sendWindowEnd: 18,
  frequencyDays: 3,
  inactivityDays: 30,
  abmNoActivityDays: 21,
  bofuAfterDays: 7,
  testDomains: ["agtech.ec"],
  bookingUrl: "",
  goalLeads: 100,
  goalMql: 20,
  goalDemos: 10,
  // Inicio previsto de operaciones y del plan maestro: finales de enero de 2027 (propietario, 2026-12-26).
  campaignStart: "2027-01-21",
  weeklyReportEnabled: false,
  managementEmails: [],
  trial: DEFAULT_TRIAL_RULES,
};

type SettingMap = { general: GeneralSettings; scoring: ScoringConfig; web: WebSettings };
const DEFAULTS: SettingMap = { general: DEFAULT_GENERAL, scoring: DEFAULT_SCORING, web: DEFAULT_WEB };

function merge<T>(base: T, override: unknown): T {
  if (!override || typeof override !== "object" || Array.isArray(override)) return base;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(override as Record<string, unknown>)) {
    const b = (base as Record<string, unknown>)[k];
    out[k] = b && typeof b === "object" && !Array.isArray(b) && v && typeof v === "object" && !Array.isArray(v) ? merge(b, v) : v;
  }
  return out as T;
}

const cache = new Map<string, { at: number; value: unknown }>();

export async function getSetting<K extends keyof SettingMap>(key: K): Promise<SettingMap[K]> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < 15_000) return hit.value as SettingMap[K];
  const [row] = await db.select().from(settings).where(eq(settings.key, key));
  const value = merge(DEFAULTS[key], row?.value);
  cache.set(key, { at: Date.now(), value });
  return value;
}

export async function saveSetting<K extends keyof SettingMap>(key: K, value: SettingMap[K], userId?: string) {
  await db
    .insert(settings)
    .values({ key, value: value as unknown as Record<string, unknown>, updatedBy: userId })
    .onConflictDoUpdate({ target: settings.key, set: { value: value as unknown as Record<string, unknown>, updatedBy: userId, updatedAt: new Date() } });
  cache.delete(key);
}

export function clearSettingsCache() {
  cache.clear();
}
