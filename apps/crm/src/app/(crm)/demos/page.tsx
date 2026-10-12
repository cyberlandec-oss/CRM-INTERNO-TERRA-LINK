import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { contacts, handoffs, users, type HandoffStatus } from "@/db/schema";
import { Badge, Flash, PageHead, Score } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { HANDOFF_STATUS_LABEL, HANDOFF_TRIGGER_LABEL } from "@/lib/options";
import { fmtDate, relative } from "@/lib/time/business";

export const metadata: Metadata = { title: "Demos y handoff" };

const VIEWS: { id: string; label: string; statuses: HandoffStatus[] }[] = [
  { id: "abiertas", label: "Abiertas", statuses: ["SOLICITADA", "CONTACTADA", "AGENDADA", "REALIZADA", "NO_ASISTIO"] },
  { id: "sin-contacto", label: "Sin primer contacto", statuses: ["SOLICITADA"] },
  { id: "agendadas", label: "Agendadas", statuses: ["AGENDADA"] },
  { id: "cerradas", label: "Cerradas", statuses: ["CERRADA_SIN_RESPUESTA", "DESCARTADA"] },
  { id: "todas", label: "Todas", statuses: ["SOLICITADA", "CONTACTADA", "AGENDADA", "REALIZADA", "NO_ASISTIO", "CERRADA_SIN_RESPUESTA", "DESCARTADA"] },
];

export default async function HandoffsPage({ searchParams }: PageProps<"/demos">) {
  const user = await requireUser();
  const sp = await searchParams;
  const view = VIEWS.find((v) => v.id === sp.vista) ?? VIEWS[0];
  const mine = sp.mios === "1";
  const rows = await db
    .select({ h: handoffs, c: contacts, owner: users.name })
    .from(handoffs)
    .innerJoin(contacts, eq(contacts.id, handoffs.contactId))
    .leftJoin(users, eq(users.id, handoffs.ownerId))
    .where(and(inArray(handoffs.status, view.statuses), mine ? eq(handoffs.ownerId, user.id) : undefined))
    .orderBy(desc(handoffs.requestedAt))
    .limit(300);
  const now = new Date();
  return (
    <>
      <PageHead title="Demos y handoff (WF-04)" sub="Demo solicitada ≠ agendada ≠ realizada ≠ oportunidad. Primer contacto humano en ≤ 4 h hábiles (lunes a viernes, 08:30–17:30, hora de Ecuador)." />
      <Flash sp={sp} />
      <nav className="tabs" aria-label="Vistas">
        {VIEWS.map((v) => <Link key={v.id} href={`/demos?vista=${v.id}${mine ? "&mios=1" : ""}`} aria-current={v.id === view.id ? "page" : undefined}>{v.label}</Link>)}
        <Link href={`/demos?vista=${view.id}${mine ? "" : "&mios=1"}`} style={{ marginLeft: "auto" }}>{mine ? "Ver de todo el equipo" : "Ver solo míos"}</Link>
      </nav>
      <div className="table-wrap">
        <table className="t">
          <thead><tr><th>Lead</th><th>Disparador</th><th className="num">Score</th><th>Estado</th><th>SLA primer contacto</th><th>Demo</th><th className="num">Intentos</th><th>Responsable</th></tr></thead>
          <tbody>
            {rows.map(({ h, c, owner }) => {
              const late = !h.firstContactAt && h.slaDueAt < now;
              return (
                <tr key={h.id}>
                  <td><Link className="rowlink" href={`/demos/${h.id}`}>{c.company ?? c.email}</Link><div className="small muted">{c.firstName} {c.lastName} · {fmtDate(h.requestedAt, true)}</div></td>
                  <td className="small">{HANDOFF_TRIGGER_LABEL[h.trigger] ?? h.trigger}{h.isDemo ? "" : " (sin demo)"}</td>
                  <td className="num"><Score value={c.leadScore} /></td>
                  <td><Badge tone={h.status === "SOLICITADA" ? "warn" : ["CERRADA_SIN_RESPUESTA", "DESCARTADA"].includes(h.status) ? undefined : h.status === "NO_ASISTIO" ? "bad" : "ok"}>{HANDOFF_STATUS_LABEL[h.status]}</Badge></td>
                  <td className="small">
                    {h.firstContactAt ? (
                      <Badge tone={h.slaMet ? "ok" : "bad"}>{h.slaMet ? "Cumplido" : "Incumplido"}</Badge>
                    ) : late ? (
                      <Badge tone="bad">Vencido {relative(h.slaDueAt, now)}</Badge>
                    ) : (
                      <span>Vence {relative(h.slaDueAt, now)}</span>
                    )}
                  </td>
                  <td className="small">{h.scheduledFor ? fmtDate(h.scheduledFor, true) : "—"}</td>
                  <td className="num">{h.attempts}</td>
                  <td className="small">{owner ?? <span className="muted">Sin asignar</span>}</td>
                </tr>
              );
            })}
            {!rows.length && <tr><td colSpan={8} className="empty">Nada en esta vista.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
