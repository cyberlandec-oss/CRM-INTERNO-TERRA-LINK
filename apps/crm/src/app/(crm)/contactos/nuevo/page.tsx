import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { accounts } from "@/db/schema";
import { SubmitButton } from "@/components/SubmitButton";
import { Flash, PageHead } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { BUYING_ROLE_LABEL, COMPANY_TYPES, MARKETS, TRACEABILITY_STATUS } from "@/lib/options";
import { createContactAction } from "../actions";

export const metadata: Metadata = { title: "Nuevo contacto" };

export default async function NewContact({ searchParams }: PageProps<"/contactos/nuevo">) {
  await requireUser(["MARKETING", "COMERCIAL"]);
  const sp = await searchParams;
  const accountList = await db.select({ id: accounts.id, name: accounts.name }).from(accounts).orderBy(asc(accounts.name));
  const preAccount = typeof sp.cuenta === "string" ? sp.cuenta : "";
  return (
    <>
      <PageHead crumbs={[{ href: "/contactos", label: "Contactos" }]} title="Nuevo contacto" sub="Para personas del buying committee (ABM), contactos de eventos o de WhatsApp. Los leads del sitio se crean solos." />
      <Flash sp={sp} />
      <form action={createContactAction} className="card stack" style={{ maxWidth: 820 }}>
        <div className="form-grid">
          <div className="field"><label htmlFor="firstName">Nombre</label><input id="firstName" name="firstName" type="text" required /></div>
          <div className="field"><label htmlFor="lastName">Apellido</label><input id="lastName" name="lastName" type="text" required /></div>
          <div className="field"><label htmlFor="email">Correo profesional</label><input id="email" name="email" type="email" required /></div>
          <div className="field"><label htmlFor="phone">Teléfono</label><input id="phone" name="phone" type="text" /></div>
          <div className="field"><label htmlFor="company">Empresa</label><input id="company" name="company" type="text" required /></div>
          <div className="field"><label htmlFor="jobTitle">Cargo</label><input id="jobTitle" name="jobTitle" type="text" /></div>
          <div className="field"><label htmlFor="companyType">Tipo de empresa</label><select id="companyType" name="companyType"><option value="">—</option>{COMPANY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></div>
          <div className="field"><label htmlFor="market">Mercado</label><select id="market" name="market"><option value="">—</option>{MARKETS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></div>
          <div className="field"><label htmlFor="traceabilityStatus">Trazabilidad</label><select id="traceabilityStatus" name="traceabilityStatus"><option value="">—</option>{TRACEABILITY_STATUS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></div>
          <div className="field"><label htmlFor="source">Origen</label><select id="source" name="source"><option value="manual">Manual (evento, WhatsApp, referido)</option><option value="abm">ABM (no cuenta en los 100 leads)</option></select></div>
          <div className="field"><label htmlFor="accountId">Cuenta</label><select id="accountId" name="accountId" defaultValue={preAccount}><option value="">Crear o asociar por dominio</option>{accountList.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
          <div className="field"><label htmlFor="buyingRole">Rol en la compra</label><select id="buyingRole" name="buyingRole"><option value="">—</option>{Object.entries(BUYING_ROLE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          <label className="checkbox full"><input type="checkbox" name="optIn" /> La persona aceptó por escrito recibir correos de marketing (si no, solo recibirá mensajes de su solicitud o el contacto 1:1 de ABM)</label>
        </div>
        <p className="hint">Solo datos profesionales (LOPDP). No cargue bases compradas ni correos personales.</p>
        <SubmitButton>Crear contacto</SubmitButton>
      </form>
    </>
  );
}
