import type { Metadata } from "next";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { Badge, Flash, PageHead } from "@/components/ui";
import { can, requireUser } from "@/lib/auth/session";
import { fmtDate } from "@/lib/time/business";

export const metadata: Metadata = { title: "Campañas" };

export default async function CampaignsPage({ searchParams }: PageProps<"/correos/campanas">) {
  const user = await requireUser();
  const sp = await searchParams;
  const rows = await db.select().from(campaigns).orderBy(desc(campaigns.createdAt));
  return (
    <>
      <PageHead title="Campañas (contenido mensual)" sub="Para quienes terminaron el nurturing o eligieron «solo recursos»: un recurso nuevo, el webinar, el boletín. Solo contactos con opt-in, sin suprimidos ni inactivos." actions={can(user, ["MARKETING"]) ? <Link className="btn btn-primary" href="/correos/campanas/nueva">Nueva campaña</Link> : null} />
      <Flash sp={sp} />
      <div className="table-wrap">
        <table className="t">
          <thead><tr><th>Campaña</th><th>utm_campaign</th><th>Estado</th><th>Creada</th><th>Enviada</th><th>Resultado</th></tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id}>
                <td><Link className="rowlink" href={`/correos/campanas/${c.id}`}>{c.name}</Link><div className="small muted">{c.subject}</div></td>
                <td className="mono small">{c.utmCampaign}</td>
                <td><Badge tone={c.status === "ENVIADA" ? "ok" : "warn"}>{c.status}</Badge></td>
                <td className="small">{fmtDate(c.createdAt)}</td>
                <td className="small">{fmtDate(c.sentAt)}</td>
                <td className="small">{c.stats ? Object.entries(c.stats).map(([k, v]) => `${k.replace("_", " ")} ${v}`).join(" · ") : "—"}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={6} className="empty">Aún no hay campañas.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
