import type { Metadata } from "next";
import Link from "next/link";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { Flash, PageHead } from "@/components/ui";
import { SubmitButton } from "@/components/SubmitButton";
import { TaskList } from "@/components/TaskList";
import { requireUser } from "@/lib/auth/session";
import { listTasks } from "@/lib/tasks";
import { toLocalInput, addBusinessHours } from "@/lib/time/business";
import { createTaskAction } from "./actions";

export const metadata: Metadata = { title: "Mis tareas" };

export default async function TasksPage({ searchParams }: PageProps<"/tareas">) {
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  const sp = await searchParams;
  const all = user.role === "SUPERADMIN" && sp.ver === "equipo";
  const done = sp.estado === "hechas";
  const rows = await listTasks({ ownerId: all ? undefined : user.id, open: !done, limit: done ? 100 : 300 });
  const now = Date.now();
  const late = rows.filter((t) => !t.doneAt && t.dueAt.getTime() < now).length;
  const team = await db.select({ id: users.id, name: users.name }).from(users).where(and(eq(users.active, true), inArray(users.role, ["COMERCIAL", "MARKETING", "SUPERADMIN"])));
  const q = (p: Record<string, string>) => "/tareas?" + new URLSearchParams({ ...(all ? { ver: "equipo" } : {}), ...(done ? { estado: "hechas" } : {}), ...p });
  const back = `/tareas${all || done ? "?" + new URLSearchParams({ ...(all ? { ver: "equipo" } : {}), ...(done ? { estado: "hechas" } : {}) }) : ""}`;
  return (
    <>
      <PageHead title={all ? "Tareas del equipo" : "Mis tareas"} sub="El CRM crea tareas automáticas con cada hecho del embudo (primer contacto, preparar y cerrar demos, demos sin ingreso o por vencer, próximo paso de oportunidades) y las cierra solas cuando el hecho ocurre. Al vencer, avisa una vez por aviso y correo." />
      <Flash sp={sp} />
      {typeof sp.error === "string" && <p className="notice bad" role="alert">{sp.error}</p>}
      <div className="row mb" style={{ gap: 8, flexWrap: "wrap" }}>
        <Link className={`btn ${!done ? "" : "ghost"} sm`} href={q({ estado: "" }).replace(/estado=&?/, "")}>Pendientes</Link>
        <Link className={`btn ${done ? "" : "ghost"} sm`} href={q({ estado: "hechas" })}>Hechas</Link>
        {user.role === "SUPERADMIN" && <Link className="btn ghost sm" href={all ? "/tareas" : "/tareas?ver=equipo"}>{all ? "Ver solo las mías" : "Ver las del equipo"}</Link>}
        {!done && late > 0 && <span className="notice bad" style={{ margin: 0 }}>{late} vencida{late === 1 ? "" : "s"}</span>}
      </div>
      <div className="grid grid-2" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr)", alignItems: "start" }}>
        <section className="card"><TaskList rows={rows} back={back} showOwner={all} canAct={(t) => t.ownerId === user.id || user.role === "SUPERADMIN"} /></section>
        <form action={createTaskAction} className="card stack">
          <h2>Nueva tarea</h2>
          <input type="hidden" name="back" value={back} />
          <div className="field"><label htmlFor="title">Qué hay que hacer</label><input id="title" name="title" type="text" required maxLength={200} /></div>
          <div className="field"><label htmlFor="dueAt">Para cuándo</label><input id="dueAt" name="dueAt" type="datetime-local" required defaultValue={toLocalInput(addBusinessHours(new Date(), 4))} /></div>
          <div className="field"><label htmlFor="ownerId">Responsable</label><select id="ownerId" name="ownerId" defaultValue={user.id}>{team.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
          <div className="field"><label htmlFor="notes">Detalle (opcional)</label><textarea id="notes" name="notes" style={{ minHeight: 60 }} /></div>
          <SubmitButton>Crear tarea</SubmitButton>
          <p className="hint">Para una tarea sobre un contacto, créela desde su ficha.</p>
        </form>
      </div>
    </>
  );
}
