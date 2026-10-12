import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { contacts, emailTemplates } from "@/db/schema";
import { SubmitButton } from "@/components/SubmitButton";
import { Badge, Flash, PageHead } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { contactVars, getTemplate } from "@/lib/engine/mailer";
import { fillVars, missingVars } from "@/lib/email/render";
import { sendManualEmailAction } from "../../actions";

export const metadata: Metadata = { title: "Enviar correo" };

/** Correos manuales (D2, D4, D5, cierre, o cualquier plantilla) con edición antes de enviar. */
export default async function ComposePage({ params, searchParams }: PageProps<"/contactos/[id]/correo">) {
  await requireUser(["MARKETING", "COMERCIAL"]);
  const { id } = await params;
  const sp = await searchParams;
  const [c] = await db.select().from(contacts).where(eq(contacts.id, id));
  if (!c) notFound();
  const list = await db.select({ key: emailTemplates.key, name: emailTemplates.name, kind: emailTemplates.kind, transactional: emailTemplates.transactional }).from(emailTemplates).where(eq(emailTemplates.active, true)).orderBy(asc(emailTemplates.workflow), asc(emailTemplates.key));
  const key = typeof sp.plantilla === "string" ? sp.plantilla : "d5";
  const tpl = await getTemplate(key);
  const vars = await contactVars(c);
  const body = tpl ? fillVars(tpl.body, { ...vars, fecha_demo: "{{fecha_demo}}", hora_demo: "{{hora_demo}}", enlace_reunion: "{{enlace_reunion}}" }) : "";
  const missing = tpl ? missingVars(tpl.body + tpl.subject, vars) : [];
  return (
    <>
      <PageHead crumbs={[{ href: "/contactos", label: "Contactos" }, { href: `/contactos/${id}`, label: `${c.firstName} ${c.lastName}` }]} title="Enviar correo" sub="Edite el texto antes de enviar. Complete lo que está entre corchetes. El pie legal y la firma se agregan solos." />
      <Flash sp={sp} />
      <form method="get" className="filters card">
        <div className="field grow"><label htmlFor="plantilla">Plantilla</label>
          <select id="plantilla" name="plantilla" defaultValue={key}>{list.filter((t) => t.kind !== "interno").map((t) => <option key={t.key} value={t.key}>{t.key} · {t.name}</option>)}</select></div>
        <button className="btn btn-secondary" type="submit">Cargar</button>
      </form>
      {tpl && (
        <form action={sendManualEmailAction.bind(null, id)} className="card stack" style={{ maxWidth: 860 }}>
          <input type="hidden" name="template" value={key} />
          <div className="row">{tpl.transactional ? <Badge tone="info">Transaccional (relacionado con su solicitud)</Badge> : <Badge tone="warn">Marketing: exige opt-in y no estar suprimido</Badge>} {missing.length > 0 && <Badge tone="warn">Sin dato: {missing.join(", ")}</Badge>}</div>
          <div className="field"><label htmlFor="subject">Asunto</label><input id="subject" name="subject" type="text" defaultValue={fillVars(tpl.subject, vars)} required /></div>
          <div className="field"><label htmlFor="body">Texto</label><textarea id="body" name="body" defaultValue={body} style={{ minHeight: 320 }} required /><span className="hint">Formato: **negrita**, listas con «- » o «1. », enlaces [texto](https://…). Para D2 use mejor «Agendar» en la ficha de la demo (adjunta la invitación de calendario).</span></div>
          <div className="form-grid">
            <div className="field"><label htmlFor="ctaLabel">Botón (opcional)</label><input id="ctaLabel" name="ctaLabel" type="text" defaultValue={tpl.ctaLabel ?? ""} /></div>
            <div className="field"><label htmlFor="ctaUrl">Enlace del botón</label><input id="ctaUrl" name="ctaUrl" type="text" defaultValue={tpl.ctaUrl ?? ""} /></div>
          </div>
          <div className="row"><SubmitButton pendingText="Enviando…">Enviar a {c.email}</SubmitButton><Link className="btn btn-ghost" href={`/contactos/${id}`}>Cancelar</Link></div>
        </form>
      )}
    </>
  );
}
