import Link from "next/link";
import { Badge } from "@/components/ui";
import { completeTaskAction, postponeTaskAction, reopenTaskAction } from "@/app/(crm)/tareas/actions";
import type { TaskRow } from "@/lib/tasks";
import { fmtDate } from "@/lib/time/business";

/** Lista de tareas reutilizada en «Mis tareas» y en la ficha del contacto. */
export function TaskList({ rows, back, canAct, showContact = true, showOwner = false }: { rows: TaskRow[]; back: string; canAct: (t: TaskRow) => boolean; showContact?: boolean; showOwner?: boolean }) {
  const now = Date.now();
  if (!rows.length) return <p className="small muted">No hay tareas.</p>;
  return (
    <table className="t">
      <thead><tr><th>Tarea</th>{showContact && <th>Contacto</th>}{showOwner && <th>Responsable</th>}<th>Vence</th><th aria-label="Acciones" /></tr></thead>
      <tbody>
        {rows.map((t) => {
          const late = !t.doneAt && t.dueAt.getTime() < now;
          const today = !t.doneAt && !late && t.dueAt.getTime() - now < 86_400_000;
          return (
            <tr key={t.id}>
              <td>
                <strong>{t.title}</strong> {t.kind === "AUTO" && <Badge tone="info">automática</Badge>}
                {t.notes && <div className="small muted">{t.notes}</div>}
                {t.doneAt && <div className="small muted">{t.resolution ?? "hecha"} · {fmtDate(t.doneAt, true)}</div>}
              </td>
              {showContact && <td className="small">{t.contactId ? <Link href={`/contactos/${t.contactId}`}>{t.contactName ?? "Contacto"}</Link> : "—"}</td>}
              {showOwner && <td className="small">{t.ownerName ?? "Sin responsable"}</td>}
              <td className="small">{t.doneAt ? "—" : <Badge tone={late ? "bad" : today ? "warn" : undefined}>{late ? "Vencida · " : ""}{fmtDate(t.dueAt, true)}</Badge>}</td>
              <td className="small">
                {canAct(t) && (t.doneAt ? (
                  <form action={reopenTaskAction.bind(null, t.id)}><input type="hidden" name="back" value={back} /><button className="btn ghost sm">Reabrir</button></form>
                ) : (
                  <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
                    <form action={completeTaskAction.bind(null, t.id)}><input type="hidden" name="back" value={back} /><button className="btn sm">Hecha</button></form>
                    <form action={postponeTaskAction.bind(null, t.id)} className="row" style={{ gap: 4 }}>
                      <input type="hidden" name="back" value={back} />
                      <select name="hours" aria-label="Posponer" className="sm"><option value="2">2 h</option><option value="24">1 día</option><option value="72">3 días</option></select>
                      <button className="btn ghost sm">Posponer</button>
                    </form>
                    {t.kind === "MANUAL" && <form action={completeTaskAction.bind(null, t.id)}><input type="hidden" name="back" value={back} /><input type="hidden" name="discard" value="1" /><button className="btn ghost sm">Descartar</button></form>}
                  </div>
                ))}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
