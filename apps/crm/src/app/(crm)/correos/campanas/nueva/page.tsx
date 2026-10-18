import type { Metadata } from "next";
import { SubmitButton } from "@/components/SubmitButton";
import { Flash, PageHead } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { SEGMENTS } from "@/lib/options";
import { createCampaignAction } from "../actions";

export const metadata: Metadata = { title: "Nueva campaña" };

export default async function NewCampaign({ searchParams }: PageProps<"/correos/campanas/nueva">) {
  await requireUser(["MARKETING"]);
  const sp = await searchParams;
  return (
    <>
      <PageHead crumbs={[{ href: "/correos/campanas", label: "Campañas" }]} title="Nueva campaña" />
      <Flash sp={sp} />
      <form action={createCampaignAction} className="card stack" style={{ maxWidth: 860 }}>
        <div className="form-grid">
          <div className="field"><label htmlFor="name">Nombre interno</label><input id="name" name="name" type="text" required /></div>
          <div className="field"><label htmlFor="utmCampaign">utm_campaign</label><input id="utmCampaign" name="utmCampaign" type="text" placeholder="in_boletin_2026q4" required /></div>
          <div className="field full"><label htmlFor="subject">Asunto</label><input id="subject" name="subject" type="text" required /></div>
          <div className="field full"><label htmlFor="preheader">Preheader</label><input id="preheader" name="preheader" type="text" /></div>
          <div className="field full"><label htmlFor="body">Texto (se agrega «Hola, {"{{nombre}}"}:», la firma y el pie legal con la baja)</label><textarea id="body" name="body" required style={{ minHeight: 220 }} /></div>
          <div className="field"><label htmlFor="ctaLabel">Botón</label><input id="ctaLabel" name="ctaLabel" type="text" /></div>
          <div className="field"><label htmlFor="ctaUrl">Enlace (ej. /blog/eudr-fechas-vigentes)</label><input id="ctaUrl" name="ctaUrl" type="text" /></div>
        </div>
        <fieldset style={{ border: "1px solid var(--linea-2)", borderRadius: 8 }}>
          <legend className="label">Audiencia</legend>
          <div className="row">{SEGMENTS.map((s) => <label key={s.value} className="checkbox"><input type="checkbox" name="segments" value={s.value} /> {s.label}</label>)}</div>
          <div className="row mt"><label className="checkbox"><input type="checkbox" name="lifecycles" value="LEAD" /> Leads</label><label className="checkbox"><input type="checkbox" name="lifecycles" value="MQL" /> MQL</label><label className="checkbox"><input type="checkbox" name="lifecycles" value="SQL" /> SQL</label><label className="checkbox"><input type="checkbox" name="lifecycles" value="CUSTOMER" /> Clientes</label></div>
          <div className="row mt"><div className="field" style={{ maxWidth: 160 }}><label htmlFor="minScore">Lead Score mínimo</label><input id="minScore" name="minScore" type="number" min={0} max={100} defaultValue={0} /></div>
            <label className="checkbox"><input type="checkbox" name="includeSoloRecursos" defaultChecked /> Incluir a quienes eligieron «solo recursos» (si el correo es un recurso nuevo)</label></div>
          <p className="hint">Sin selección = todos los segmentos y ciclos. Siempre se excluyen sin opt-in, suprimidos, rebotes e inactivos.</p>
        </fieldset>
        <SubmitButton>Crear borrador</SubmitButton>
      </form>
    </>
  );
}
