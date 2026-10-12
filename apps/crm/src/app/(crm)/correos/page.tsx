import type { Metadata } from "next";
import Link from "next/link";
import { asc, sql } from "drizzle-orm";
import { db } from "@/db";
import { emailMessages, emailTemplates } from "@/db/schema";
import { Badge, Flash, PageHead } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { WORKFLOW_LABEL } from "@/lib/options";

export const metadata: Metadata = { title: "Plantillas de correo" };

export default async function TemplatesPage({ searchParams }: PageProps<"/correos">) {
  await requireUser();
  const sp = await searchParams;
  const rows = await db.select().from(emailTemplates).orderBy(asc(emailTemplates.workflow), asc(emailTemplates.dayOffset), asc(emailTemplates.key));
  const stats = await db.select({ k: emailMessages.templateKey, sent: sql<number>`count(*)::int`, clicked: sql<number>`count(*) FILTER (WHERE ${emailMessages.firstClickAt} IS NOT NULL)::int` }).from(emailMessages).groupBy(emailMessages.templateKey);
  const groups = [...new Set(rows.map((r) => r.workflow))];
  return (
    <>
      <PageHead title="Plantillas de correo" sub="Textos de MKT-04 (nurturing y re-engagement) y MKT-06 (conversión), más las plantillas nuevas que el plan requería. Las marcadas «Revisar» las redactó el CRM y Marketing debe aprobarlas." />
      <Flash sp={sp} />
      {groups.map((g) => (
        <section className="card" key={g} style={{ marginBottom: 16 }}>
          <h2>{WORKFLOW_LABEL[g] ?? g}</h2>
          <div className="table-wrap mt">
            <table className="t">
              <thead><tr><th>Clave</th><th>Nombre</th><th>Asunto</th><th>Tipo</th><th className="num">Día</th><th className="num">Enviados</th><th className="num">Clic</th><th>Estado</th></tr></thead>
              <tbody>
                {rows.filter((r) => r.workflow === g).map((t) => {
                  const st = stats.find((x) => x.k === t.key);
                  return (
                    <tr key={t.key}>
                      <td className="mono"><Link href={`/correos/plantillas/${t.key}`}>{t.key}</Link></td>
                      <td>{t.name}</td>
                      <td className="small">{t.subject}</td>
                      <td className="small">{t.kind === "auto" ? "Automático" : t.kind === "manual" ? "Manual" : "Interno"}{t.transactional ? " · transaccional" : " · marketing"}</td>
                      <td className="num">{t.dayOffset ?? "—"}</td>
                      <td className="num">{st?.sent ?? 0}</td>
                      <td className="num">{st?.sent ? `${Math.round((st.clicked / st.sent) * 100)} %` : "—"}</td>
                      <td>{!t.active ? <Badge tone="bad">Inactiva</Badge> : t.needsReview ? <Badge tone="warn">Revisar</Badge> : <Badge tone="ok">Activa</Badge>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </>
  );
}
