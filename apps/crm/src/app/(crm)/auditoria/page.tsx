import type { Metadata } from "next";
import { desc, eq, like } from "drizzle-orm";
import { db } from "@/db";
import { auditLog, users } from "@/db/schema";
import { PageHead } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { fmtDate } from "@/lib/time/business";

export const metadata: Metadata = { title: "Auditoría" };

export default async function AuditPage({ searchParams }: PageProps<"/auditoria">) {
  await requireUser(["SUPERADMIN"]);
  const sp = await searchParams;
  const filter = typeof sp.accion === "string" && sp.accion ? sp.accion : "";
  const rows = await db.select({ a: auditLog, user: users.email }).from(auditLog).leftJoin(users, eq(users.id, auditLog.userId)).where(filter ? like(auditLog.action, `${filter.replace(/[%_]/g, "")}%`) : undefined).orderBy(desc(auditLog.at)).limit(500);
  return (
    <>
      <PageHead title="Auditoría" sub="Registro de accesos y cambios: ingresos, usuarios, ajustes, plantillas, bajas, exportaciones y eliminaciones. Solo superusuario." />
      <form className="filters card" method="get">
        <div className="field"><label htmlFor="accion">Acción</label><select id="accion" name="accion" defaultValue={filter}><option value="">Todas</option>{["login", "user", "settings", "template", "contact", "handoff", "opportunity", "account", "campaign", "engine", "lopdp", "superadmin"].map((a) => <option key={a}>{a}</option>)}</select></div>
        <button className="btn btn-secondary" type="submit">Filtrar</button>
      </form>
      <div className="table-wrap">
        <table className="t">
          <thead><tr><th>Fecha</th><th>Usuario</th><th>Acción</th><th>Objeto</th><th>Detalle</th><th>IP</th></tr></thead>
          <tbody>
            {rows.map(({ a, user }) => (
              <tr key={a.id}>
                <td className="small">{fmtDate(a.at, true)}</td>
                <td className="small">{user ?? "—"}</td>
                <td className="mono small">{a.action}</td>
                <td className="small">{a.entityType ? `${a.entityType} ${a.entityId?.slice(0, 8) ?? ""}` : "—"}</td>
                <td className="small mono" style={{ maxWidth: 360, overflowWrap: "anywhere" }}>{a.detail ? JSON.stringify(a.detail).slice(0, 220) : ""}</td>
                <td className="small">{a.ip ?? ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
