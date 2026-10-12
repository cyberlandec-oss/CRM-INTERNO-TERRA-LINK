import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { SubmitButton } from "@/components/SubmitButton";
import { Badge, Flash, PageHead } from "@/components/ui";
import { can, requireUser } from "@/lib/auth/session";
import { previewHtml } from "@/lib/email/preview";
import { SEGMENTS, labelOf } from "@/lib/options";
import { audienceContacts } from "@/lib/engine/campaigns";
import { sendCampaignAction } from "../actions";

export const metadata: Metadata = { title: "Campaña" };

export default async function CampaignPage({ params, searchParams }: PageProps<"/correos/campanas/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const [c] = await db.select().from(campaigns).where(eq(campaigns.id, id));
  if (!c) notFound();
  const audience = await audienceContacts(c.audience);
  const preview = await previewHtml({ subject: c.subject, preheader: c.preheader, body: c.body, ctaLabel: c.ctaLabel, ctaUrl: c.ctaUrl, utmCampaign: c.utmCampaign, utmContent: "email_campana", transactional: false });
  return (
    <>
      <PageHead crumbs={[{ href: "/correos/campanas", label: "Campañas" }]} title={c.name} sub={<><Badge tone={c.status === "ENVIADA" ? "ok" : "warn"}>{c.status}</Badge> · {c.utmCampaign} · segmentos: {c.audience.segments?.length ? c.audience.segments.map((s) => labelOf(SEGMENTS, s)).join(", ") : "todos"} · ciclos: {c.audience.lifecycles?.join(", ") || "todos"} · score ≥ {c.audience.minScore ?? 0}</>} />
      <Flash sp={sp} />
      <div className="grid grid-side">
        <section className="card"><h2>Vista previa</h2><iframe className="email-frame mt" title="Vista previa" srcDoc={preview.html} sandbox="" /></section>
        <section className="card stack">
          <h2>Audiencia: {audience.length} contactos</h2>
          <p className="small muted">Con opt-in, sin suprimidos, rebotes ni inactivos.</p>
          {c.status === "BORRADOR" && can(user, ["MARKETING"]) ? (
            <form action={sendCampaignAction.bind(null, id)} className="stack">
              <label className="checkbox"><input type="checkbox" name="respectCap" defaultChecked /> Respetar el tope de frecuencia (omitir a quien recibió marketing en los últimos días)</label>
              <div className="field"><label htmlFor="confirm">Escriba ENVIAR para confirmar</label><input id="confirm" name="confirm" type="text" autoComplete="off" /></div>
              <SubmitButton pendingText="Enviando…">Enviar campaña</SubmitButton>
            </form>
          ) : c.stats ? (
            <dl className="kv">{Object.entries(c.stats).map(([k, v]) => <div key={k} style={{ display: "contents" }}><dt>{k.replace("_", " ")}</dt><dd>{v}</dd></div>)}</dl>
          ) : null}
        </section>
      </div>
    </>
  );
}
