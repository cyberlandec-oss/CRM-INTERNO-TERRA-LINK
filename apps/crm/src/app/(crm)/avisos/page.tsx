import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { SubmitButton } from "@/components/SubmitButton";
import { Badge, Flash, PageHead } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { fmtDate } from "@/lib/time/business";
import { back } from "@/lib/util/form";

export const metadata: Metadata = { title: "Avisos" };

const KIND: Record<string, { label: string; tone: "bad" | "warn" | "info" | "ok" | "brand" }> = {
  handoff_nuevo: { label: "Nuevo lead WF-04", tone: "info" },
  sla_vencido: { label: "SLA vencido", tone: "bad" },
  reasignar: { label: "Reasignar", tone: "bad" },
  mql: { label: "Nuevo MQL", tone: "ok" },
  abm_eligible: { label: "ABM eligible", tone: "info" },
  abm_sin_actividad: { label: "Tier 1 sin actividad", tone: "warn" },
  demo_sin_cierre: { label: "Demo sin resultado", tone: "warn" },
  opp_vencida: { label: "Próximo paso vencido", tone: "warn" },
  interes_web: { label: "Interés alto en el sitio", tone: "brand" },
  en_el_sitio: { label: "Está en el sitio ahora", tone: "info" },
  respuesta: { label: "Respuesta", tone: "info" },
  sistema: { label: "Sistema", tone: "info" },
  tarea_asignada: { label: "Tarea asignada", tone: "brand" },
  aviso_gerencia: { label: "Aviso de gerencia", tone: "warn" },
};

async function markAll() {
  "use server";
  const user = await requireUser();
  await db.update(notifications).set({ readAt: new Date() }).where(and(eq(notifications.userId, user.id), isNull(notifications.readAt)));
  back("/avisos", { ok: "Avisos marcados como leídos." });
}

export default async function AlertsPage({ searchParams }: PageProps<"/avisos">) {
  const user = await requireUser();
  const sp = await searchParams;
  const rows = await db.select().from(notifications).where(eq(notifications.userId, user.id)).orderBy(desc(notifications.createdAt)).limit(200);
  return (
    <>
      <PageHead title="Avisos" sub="Lo que el motor le pide revisar: nuevos handoffs, SLA vencidos, MQL, cuentas ABM, oportunidades vencidas y actividad de leads en el sitio." actions={<form action={markAll}><SubmitButton className="btn btn-secondary">Marcar todo como leído</SubmitButton></form>} />
      <Flash sp={sp} />
      <div className="table-wrap">
        <table className="t">
          <tbody>
            {rows.map((n) => (
              <tr key={n.id} style={{ fontWeight: n.readAt ? 400 : 600 }}>
                <td style={{ width: 160 }}><Badge tone={KIND[n.kind]?.tone}>{KIND[n.kind]?.label ?? n.kind}</Badge></td>
                <td>{n.href ? <Link href={n.href}>{n.title}</Link> : n.title}<div className="small muted" style={{ fontWeight: 400 }}>{n.body}</div></td>
                <td className="small" style={{ width: 150 }}>{fmtDate(n.createdAt, true)}</td>
              </tr>
            ))}
            {!rows.length && <tr><td className="empty">Sin avisos.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
