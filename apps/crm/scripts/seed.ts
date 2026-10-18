/**
 * Carga inicial (idempotente):
 *  - Plantillas de correo de MKT-04 / MKT-06 y las nuevas del CRM (no sobrescribe las editadas, salvo --reset-templates).
 *  - Las 18 cuentas investigadas para ABM (MKT-07 / MKT-12, 5-10-2026) con sus 12 criterios y Tier propuesto.
 */
import { readFileSync } from "node:fs";
import { eq, ilike } from "drizzle-orm";
import { db, getPool } from "@/db";
import { accounts, emailTemplates, type AbmTier } from "@/db/schema";
import { recomputeAccount } from "@/lib/engine/accounts";
import { ALL_DEFAULT_TEMPLATES } from "@/lib/engine/mailer";
import { ACCOUNT_CRITERIA } from "@/lib/scoring/config";

const reset = process.argv.includes("--reset-templates");
const SEG: Record<string, string> = { Exportador: "exportador", Procesador: "procesador", Cooperativa: "cooperativa", "Comprador UE": "comprador_ue", Fabricante: "fabricante", Acopiador: "acopiador", Enterprise: "enterprise" };
const TIER: Record<string, AbmTier> = { "Tier 1": "TIER_1", "Tier 2": "TIER_2", "Tier 3": "TIER_3" };

async function main() {
  let tpl = 0;
  for (const t of ALL_DEFAULT_TEMPLATES) {
    const values = { key: t.key, workflow: t.workflow, name: t.name, kind: t.kind, transactional: t.transactional, dayOffset: t.dayOffset, subject: t.subject, preheader: t.preheader, body: t.body, ctaLabel: t.ctaLabel, ctaUrl: t.ctaUrl, cta2Label: t.cta2Label, cta2Url: t.cta2Url, utmCampaign: t.utmCampaign, utmContent: t.utmContent, needsReview: t.needsReview, updatedBy: "seed" };
    const res = reset
      ? await db.insert(emailTemplates).values(values).onConflictDoUpdate({ target: emailTemplates.key, set: values }).returning()
      : // Las plantillas que nadie editó (updatedBy = "seed") se actualizan al texto por defecto vigente; las editadas se respetan.
        await db.insert(emailTemplates).values(values).onConflictDoUpdate({ target: emailTemplates.key, set: values, setWhere: eq(emailTemplates.updatedBy, "seed") }).returning();
    tpl += res.length;
  }
  console.log(`Plantillas ${reset ? "restablecidas" : "nuevas o actualizadas"}: ${tpl} de ${ALL_DEFAULT_TEMPLATES.length}`);

  const data = JSON.parse(readFileSync(new URL("./data/abm-tier1.json", import.meta.url), "utf8")) as Record<string, unknown>[];
  let acc = 0;
  for (const a of data) {
    const name = String(a.nombre);
    const [exists] = await db.select({ id: accounts.id }).from(accounts).where(ilike(accounts.name, name));
    if (exists) continue;
    const niv = a.niv as string[];
    const criteria = Object.fromEntries(ACCOUNT_CRITERIA.map((c, i) => [c.code, niv[i] ?? "Sin dato"]));
    const web = String(a.web ?? "").replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    const [row] = await db
      .insert(accounts)
      .values({
        name,
        domain: web && !web.includes(" ") ? web.replace(/^www\./, "") : null,
        website: web || null,
        segment: SEG[String(a.seg)] ?? "otro",
        country: String(a.pais ?? ""),
        source: String(a.fuente ?? ""),
        criteria,
        tier: TIER[String(a.tier)] ?? "NONE",
        tierReason: `Propuesta inicial (5-10-2026), validar en el dossier: ${a.just}`,
        abmStatus: "INVESTIGADA",
        research: { volumen: String(a.volumen ?? ""), productores: String(a.productores ?? ""), mercados: String(a.mercados ?? ""), certificaciones: String(a.cert ?? ""), senal: String(a.senal ?? ""), fuentes: String(a.urls ?? "") },
      })
      .onConflictDoNothing()
      .returning({ id: accounts.id });
    if (row) {
      await recomputeAccount(row.id);
      acc++;
    }
  }
  console.log(`Cuentas ABM nuevas: ${acc} de ${data.length}`);
  await getPool().end();
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
