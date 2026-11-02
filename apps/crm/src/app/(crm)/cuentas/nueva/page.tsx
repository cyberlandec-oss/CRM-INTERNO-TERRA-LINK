import type { Metadata } from "next";
import { SubmitButton } from "@/components/SubmitButton";
import { Flash, PageHead } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { ACCOUNT_SEGMENTS } from "@/lib/options";
import { createAccountAction } from "../actions";

export const metadata: Metadata = { title: "Nueva cuenta" };

export default async function NewAccount({ searchParams }: PageProps<"/cuentas/nueva">) {
  await requireUser(["MARKETING", "COMERCIAL"]);
  const sp = await searchParams;
  return (
    <>
      <PageHead crumbs={[{ href: "/cuentas", label: "Cuentas" }]} title="Nueva cuenta" sub="Solo datos de empresa de fuentes públicas (sitio, informes, gremios, prensa). Anote la fuente." />
      <Flash sp={sp} />
      <form action={createAccountAction} className="card form-grid" style={{ maxWidth: 760 }}>
        <div className="field"><label htmlFor="name">Nombre</label><input id="name" name="name" type="text" required /></div>
        <div className="field"><label htmlFor="domain">Dominio del correo corporativo</label><input id="domain" name="domain" type="text" placeholder="empresa.com.ec" /><span className="hint">Asocia automáticamente a los leads con ese dominio.</span></div>
        <div className="field"><label htmlFor="website">Sitio web</label><input id="website" name="website" type="text" /></div>
        <div className="field"><label htmlFor="country">País</label><input id="country" name="country" type="text" defaultValue="Ecuador" /></div>
        <div className="field"><label htmlFor="segment">Tipo de empresa</label><select id="segment" name="segment">{ACCOUNT_SEGMENTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
        <div className="field"><label htmlFor="industry">Rubro</label><select id="industry" name="industry"><option value="">Sin clasificar</option><option value="cacao">Cacao</option><option value="cafe">Café</option><option value="palma">Aceite de palma</option></select></div>
        <div className="full"><SubmitButton>Crear cuenta</SubmitButton></div>
      </form>
    </>
  );
}
