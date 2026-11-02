import type { Metadata } from "next";
import { SubmitButton } from "@/components/SubmitButton";
import { Flash, PageHead } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { importAbmCsvAction } from "./actions";

export const metadata: Metadata = { title: "Importar contactos CSV" };
export default async function ImportContactsPage({ searchParams }: PageProps<"/contactos/importar">) {
  await requireUser(["MARKETING", "COMERCIAL"]);
  const sp = await searchParams;
  return <><PageHead crumbs={[{ href: "/contactos", label: "Contactos" }]} title="Importar prospectos ABM" sub="Carga cuentas y contactos desde CSV. Se deduplica por empresa y correo; no se activa el opt-in ni se envían mensajes." /><Flash sp={sp} /><div className="card stack" style={{ maxWidth: 760 }}><h2>Formato del CSV</h2><p>Columnas requeridas: <code>empresa</code> y <code>correo</code>. El correo puede quedar vacío para cargar solo una cuenta. Opcionales: <code>nombre, apellido, cargo, telefono, rubro, tipo_empresa, sitio, fuente</code>. Rubros: cacao, cafe o palma.</p><p>Los registros importados quedan como cuentas “Por investigar” y contactos “Lead”. El opt-in queda desactivado. No se incorporan a campañas automáticas. Máximo 10.000 filas / 5 MB.</p><form action={importAbmCsvAction} className="stack"><div className="field"><label htmlFor="file">Archivo CSV</label><input id="file" name="file" type="file" accept=".csv,text/csv" required /></div><SubmitButton pendingText="Importando…">Importar CSV</SubmitButton></form></div></>;
}
