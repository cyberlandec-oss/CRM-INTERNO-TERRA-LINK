import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { emailMessages, type EmailStatus } from "@/db/schema";
import { Badge, PageHead } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { smtpConfigured } from "@/lib/email/transport";
import { fmtDate } from "@/lib/time/business";

export const metadata: Metadata = { title: "Bandeja de envíos" };

export default async function OutboxPage({ searchParams }: PageProps<"/correos/bandeja">) {
  await requireUser(["MARKETING", "COMERCIAL"]);
  const sp = await searchParams;
  const conds: SQL[] = [];
  if (typeof sp.estado === "string" && sp.estado) conds.push(eq(emailMessages.status, sp.estado as EmailStatus));
  if (typeof sp.workflow === "string" && sp.workflow) conds.push(eq(emailMessages.workflow, sp.workflow));
  const rows = await db.select({ id: emailMessages.id, to: emailMessages.toEmail, subject: emailMessages.subject, key: emailMessages.templateKey, wf: emailMessages.workflow, status: emailMessages.status, at: emailMessages.createdAt, clicks: emailMessages.clicks, error: emailMessages.error }).from(emailMessages).where(conds.length ? and(...conds) : undefined).orderBy(desc(emailMessages.createdAt)).limit(300);
  return (
    <>
      <PageHead title="Bandeja de envíos" sub={smtpConfigured() ? "Todos los correos generados por los workflows, el equipo y las campañas." : "Modo prueba: sin SMTP, los correos se generan aquí y no salen. Configure SMTP en el servidor para activar el envío real."} />
      <form className="filters card" method="get">
        <div className="field"><label htmlFor="estado">Estado</label><select id="estado" name="estado" defaultValue={typeof sp.estado === "string" ? sp.estado : ""}><option value="">Todos</option><option value="SENT">Enviado</option><option value="OUTBOX">Modo prueba</option><option value="FAILED">Fallido</option></select></div>
        <div className="field"><label htmlFor="workflow">Workflow</label><select id="workflow" name="workflow" defaultValue={typeof sp.workflow === "string" ? sp.workflow : ""}><option value="">Todos</option>{["WF-02", "WF-03", "WF-04", "WF-06", "CAMPAÑA", "INTERNO"].map((w) => <option key={w}>{w}</option>)}</select></div>
        <button className="btn btn-secondary" type="submit">Filtrar</button>
      </form>
      <div className="table-wrap">
        <table className="t">
          <thead><tr><th>Fecha</th><th>Para</th><th>Asunto</th><th>Plantilla</th><th>Estado</th><th className="num">Clics</th></tr></thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.id}>
                <td className="small">{fmtDate(m.at, true)}</td>
                <td className="small">{m.to}</td>
                <td><Link href={`/correos/mensajes/${m.id}`}>{m.subject}</Link></td>
                <td className="small mono">{m.key} · {m.wf}</td>
                <td><Badge tone={m.status === "SENT" ? "ok" : m.status === "FAILED" ? "bad" : "info"}>{m.status === "OUTBOX" ? "Modo prueba" : m.status === "SENT" ? "Enviado" : m.status === "FAILED" ? "Fallido" : m.status}</Badge>{m.error && <div className="small" style={{ color: "var(--grave)" }}>{m.error.slice(0, 80)}</div>}</td>
                <td className="num">{m.clicks}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={6} className="empty">Sin correos.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
