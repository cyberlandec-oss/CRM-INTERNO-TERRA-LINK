/** Carga inicial de plantillas neutrales de marketing, ventas y operación CRM. */
import { eq } from "drizzle-orm";
import { db, getPool } from "@/db";
import { emailTemplates } from "@/db/schema";
import { ALL_DEFAULT_TEMPLATES } from "@/lib/engine/mailer";

const reset = process.argv.includes("--reset-templates");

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
  await getPool().end();
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
