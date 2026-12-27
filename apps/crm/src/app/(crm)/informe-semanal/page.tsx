import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Flash, PageHead } from "@/components/ui";
import { SubmitButton } from "@/components/SubmitButton";
import { requireUser } from "@/lib/auth/session";
import { buildWeeklyReport, sendWeeklyReport } from "@/lib/reports/weekly";
import { getSetting } from "@/lib/settings";

export const metadata: Metadata = { title: "Informe semanal" };

async function sendNowAction() {
  "use server";
  const user = await requireUser(["SUPERADMIN"]);
  const r = await sendWeeklyReport(new Date(), { force: true, userId: user.id });
  redirect(`/informe-semanal?${new URLSearchParams(r.status === "SENT" ? { ok: `Informe ${r.week} enviado a ${r.delivered} de ${r.recipients} destinatarios.` } : { error: r.reason })}`);
}

async function sendToMeAction() {
  "use server";
  const user = await requireUser(["SUPERADMIN"]);
  const r = await sendWeeklyReport(new Date(), { force: true, userId: user.id, to: [user.email] });
  redirect(`/informe-semanal?${new URLSearchParams(r.status === "SENT" ? { ok: `Prueba enviada a ${user.email}.` } : { error: r.reason })}`);
}

export default async function WeeklyReportPage({ searchParams }: PageProps<"/informe-semanal">) {
  await requireUser(["SUPERADMIN"]);
  const sp = await searchParams;
  const general = await getSetting("general");
  const r = await buildWeeklyReport();
  return (
    <>
      <PageHead title="Informe semanal para la gerencia" sub="Se envía solo los lunes desde las 08:00 (hora de Ecuador) con la semana cerrada anterior, una vez por semana. Esta es la vista previa del próximo envío." />
      <Flash sp={sp} />
      {typeof sp.error === "string" && <p className="notice bad" role="alert">{sp.error}</p>}
      <section className="card mb">
        <p className="small">
          Estado: <strong>{general.weeklyReportEnabled ? "activado" : "apagado"}</strong> · destinatarios: {general.managementEmails.length ? general.managementEmails.join(", ") : "ninguno"} · <Link href="/configuracion">cambiar en Configuración</Link>
        </p>
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          <form action={sendToMeAction}><SubmitButton>Enviarme una prueba</SubmitButton></form>
          {general.managementEmails.length > 0 && <form action={sendNowAction}><SubmitButton>Enviar ahora a la gerencia</SubmitButton></form>}
        </div>
      </section>
      <section className="card">
        <p className="small muted">Asunto: <strong>{r.subject}</strong></p>
        <iframe title="Vista previa del informe semanal" srcDoc={r.rendered.html} sandbox="" style={{ width: "100%", height: 1100, border: "1px solid var(--linea-2)", borderRadius: 8, background: "#fff" }} />
      </section>
    </>
  );
}
