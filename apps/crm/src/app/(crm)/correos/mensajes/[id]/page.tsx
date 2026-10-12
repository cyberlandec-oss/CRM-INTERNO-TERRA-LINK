import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { emailMessages } from "@/db/schema";
import { Badge, PageHead } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { fmtDate } from "@/lib/time/business";

export const metadata: Metadata = { title: "Correo" };

export default async function MessagePage({ params }: PageProps<"/correos/mensajes/[id]">) {
  await requireUser(["MARKETING", "COMERCIAL"]);
  const { id } = await params;
  const [m] = await db.select().from(emailMessages).where(eq(emailMessages.id, id));
  if (!m) notFound();
  return (
    <>
      <PageHead crumbs={[{ href: "/correos/bandeja", label: "Bandeja" }]} title={m.subject} sub={<>Para {m.toEmail} · {m.templateKey} · {m.workflow} · {fmtDate(m.createdAt, true)} · <Badge tone={m.status === "SENT" ? "ok" : m.status === "FAILED" ? "bad" : "info"}>{m.status === "OUTBOX" ? "Modo prueba (no salió)" : m.status === "SENT" ? "Enviado" : m.status === "FAILED" ? "Fallido" : m.status}</Badge> · {m.clicks} clics{m.contactId ? <> · <Link href={`/contactos/${m.contactId}`}>ver contacto</Link></> : null}</>} />
      {m.error && <p className="notice bad">{m.error}</p>}
      <div className="grid grid-side">
        <iframe className="email-frame" title="Correo" srcDoc={m.html} sandbox="" />
        <section className="card"><h2>Versión de texto</h2><pre className="small" style={{ whiteSpace: "pre-wrap" }}>{m.text}</pre></section>
      </div>
    </>
  );
}
