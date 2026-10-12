import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { contacts, dataRequests, events } from "@/db/schema";
import { SubmitButton } from "@/components/SubmitButton";
import { Badge, Flash, PageHead, Stat } from "@/components/ui";
import { can, requireUser } from "@/lib/auth/session";
import { fmtDate } from "@/lib/time/business";
import { audit } from "@/lib/util/audit";
import { back, opt, s } from "@/lib/util/form";

export const metadata: Metadata = { title: "Consentimiento y LOPDP" };
const KINDS = ["acceso", "rectificacion", "eliminacion", "oposicion", "portabilidad", "suspension"];

async function createRequest(fd: FormData) {
  "use server";
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  const email = s(fd, "email", 254).toLowerCase();
  const kind = s(fd, "kind");
  if (!KINDS.includes(kind) || !email.includes("@")) back("/lopdp", { error: "Datos incompletos." });
  const [c] = await db.select({ id: contacts.id }).from(contacts).where(eq(contacts.email, email));
  await db.insert(dataRequests).values({ email, kind, contactId: c?.id ?? null, notes: opt(fd, "notes", 1000) });
  await audit("lopdp.request", { userId: user.id, detail: { kind } });
  back("/lopdp", { ok: "Solicitud registrada. Plazo de respuesta: 15 días." });
}

async function closeRequest(id: string, fd: FormData) {
  "use server";
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  await db.update(dataRequests).set({ status: s(fd, "status") === "RECHAZADA" ? "RECHAZADA" : "RESPONDIDA", respondedAt: new Date(), notes: opt(fd, "notes", 1000) }).where(eq(dataRequests.id, id));
  await audit("lopdp.close", { userId: user.id, entityType: "data_request", entityId: id });
  back("/lopdp", { ok: "Solicitud cerrada." });
}

export default async function LopdpPage({ searchParams }: PageProps<"/lopdp">) {
  const user = await requireUser();
  const editor = can(user, ["MARKETING", "COMERCIAL"]);
  const sp = await searchParams;
  const reqs = await db.select().from(dataRequests).orderBy(desc(dataRequests.receivedAt)).limit(200);
  const [k] = await db.execute(sql`SELECT count(*) FILTER (WHERE marketing_opt_in)::int AS optin, count(*) FILTER (WHERE suppressed)::int AS suppressed, count(*)::int AS total FROM contacts`).then((r) => r.rows as { optin: number; suppressed: number; total: number }[]);
  const unsub = await db.select({ id: events.id, at: events.occurredAt, contactId: events.contactId, via: sql<string>`${events.data}->>'via'` }).from(events).where(eq(events.type, "MARKETING_UNSUBSCRIBED")).orderBy(desc(events.occurredAt)).limit(30);
  const now = Date.now();
  return (
    <>
      <PageHead title="Consentimiento y LOPDP" sub="MARKETING_SUPPRESSED tiene prioridad sobre cualquier workflow. Las bajas llegan solas por el enlace del correo, el botón de baja de Gmail/Outlook o el centro de preferencias del sitio." />
      <Flash sp={sp} />
      <div className="grid grid-3" style={{ marginBottom: 16 }}>
        <Stat label="Con opt-in de marketing" value={k?.optin ?? 0} sub={`de ${k?.total ?? 0} contactos`} />
        <Stat label="Suprimidos" value={k?.suppressed ?? 0} />
        <Stat label="Solicitudes abiertas" value={reqs.filter((r) => r.status === "ABIERTA").length} sub="Plazo: 15 días" />
      </div>
      <div className="grid grid-side">
        <section className="card">
          <h2>Solicitudes de derechos</h2>
          <div className="table-wrap mt">
            <table className="t">
              <thead><tr><th>Recibida</th><th>Correo</th><th>Derecho</th><th>Estado</th><th>Acción</th></tr></thead>
              <tbody>
                {reqs.map((r) => {
                  const days = Math.floor((now - r.receivedAt.getTime()) / 86_400_000);
                  return (
                    <tr key={r.id}>
                      <td className="small">{fmtDate(r.receivedAt)}{r.status === "ABIERTA" && days > 15 && <div><Badge tone="bad">{days} días</Badge></div>}</td>
                      <td className="small">{r.contactId ? <Link href={`/contactos/${r.contactId}`}>{r.email}</Link> : r.email}</td>
                      <td>{r.kind}</td>
                      <td><Badge tone={r.status === "ABIERTA" ? "warn" : "ok"}>{r.status}</Badge>{r.notes && <div className="small muted">{r.notes}</div>}</td>
                      <td>{r.status === "ABIERTA" && editor && (
                        <form action={closeRequest.bind(null, r.id)} className="row"><input name="notes" type="text" placeholder="Respuesta dada" aria-label="Respuesta" style={{ width: 160 }} /><select name="status" aria-label="Resultado"><option value="RESPONDIDA">Respondida</option><option value="RECHAZADA">Rechazada</option></select><SubmitButton className="btn btn-secondary btn-sm">Cerrar</SubmitButton></form>
                      )}</td>
                    </tr>
                  );
                })}
                {!reqs.length && <tr><td colSpan={5} className="empty">Sin solicitudes.</td></tr>}
              </tbody>
            </table>
          </div>
          <p className="small muted mt">Acceso y portabilidad: botón «Exportar datos» en la ficha del contacto. Eliminación: solo el superusuario, desde la ficha. Oposición o suspensión de marketing: «Darse de baja».</p>
        </section>
        <div className="stack" style={{ gap: 16 }}>
          {editor && <section className="card">
            <h2>Registrar solicitud</h2>
            <form action={createRequest} className="stack mt">
              <div className="field"><label htmlFor="email">Correo de la persona</label><input id="email" name="email" type="email" required /></div>
              <div className="field"><label htmlFor="kind">Derecho</label><select id="kind" name="kind">{KINDS.map((k) => <option key={k}>{k}</option>)}</select></div>
              <div className="field"><label htmlFor="notes">Notas</label><input id="notes" name="notes" type="text" /></div>
              <SubmitButton>Registrar</SubmitButton>
            </form>
          </section>}
          <section className="card">
            <h2>Últimas bajas</h2>
            <ul className="timeline mt">
              {unsub.map((u) => <li key={u.id}><time>{fmtDate(u.at, true)}</time><span>{u.contactId ? <Link href={`/contactos/${u.contactId}`}>Ver contacto</Link> : "—"}</span><span className="small muted">{u.via}</span></li>)}
              {!unsub.length && <li><span className="small muted">Sin bajas.</span></li>}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
