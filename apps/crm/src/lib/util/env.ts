/** Variables de entorno del CRM con valores seguros por defecto para desarrollo. */
export const env = {
  publicUrl: (process.env.CRM_PUBLIC_URL ?? "http://localhost:3002").replace(/\/$/, ""),
  ingestSecret: process.env.CRM_INGEST_SECRET ?? "",
  cronSecret: process.env.CRM_CRON_SECRET ?? "",
  /** Dominio de las landings de campañas (apps/landings). Sin él, sus confirmaciones usan el sitio. */
  landingsUrl: (process.env.LANDINGS_URL ?? "").replace(/\/$/, ""),
  isProd: process.env.NODE_ENV === "production",
  whatsappNumber: "593987781303",
};

export function requireSecret(name: "CRM_INGEST_SECRET" | "CRM_CRON_SECRET"): string {
  const v = process.env[name];
  if (!v || v.length < 32) throw new Error(`${name} no está configurada o es demasiado corta (mínimo 32 caracteres)`);
  return v;
}
