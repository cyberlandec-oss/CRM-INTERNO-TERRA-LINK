import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SubmitButton } from "@/components/SubmitButton";
import { getSetting } from "@/lib/settings";
import { fmtLongDate } from "@/lib/time/business";
import { readTrialExtensionToken, requestExtension } from "@/lib/trial/engine";

export const metadata: Metadata = { title: "Extender su demo · AGRODEVEC", robots: { index: false } };

async function ask(fd: FormData) {
  "use server";
  const t = String(fd.get("t") ?? "");
  const id = readTrialExtensionToken(t);
  if (!id) redirect(`/demo-extension?t=${encodeURIComponent(t)}`);
  const r = await requestExtension(id!);
  const q = new URLSearchParams({ t, listo: r.status });
  if (r.expiresAt) q.set("vence", r.expiresAt.toISOString());
  redirect(`/demo-extension?${q}`);
}

/**
 * Enlace «Pedir 2 días más» de los correos T3/T4 (MKT-16 §6). Pide confirmar con un botón: un GET no extiende nada
 * (los antivirus de correo abren los enlaces). No muestra datos personales.
 */
export default async function TrialExtensionPage({ searchParams }: PageProps<"/demo-extension">) {
  const sp = await searchParams;
  const t = typeof sp.t === "string" ? sp.t : "";
  const valid = Boolean(readTrialExtensionToken(t));
  const done = typeof sp.listo === "string" ? sp.listo : null;
  const vence = typeof sp.vence === "string" ? new Date(sp.vence) : null;
  const general = await getSetting("general");
  const MSG: Record<string, string> = {
    EXTENDED: `Listo. Su demo se extendió 2 días${vence && !Number.isNaN(vence.getTime()) ? `, hasta el ${fmtLongDate(vence)}` : ""}. Puede seguir usándola con el mismo acceso.`,
    REQUESTED: "Recibimos su pedido. Una persona del equipo le escribe hoy para acordar cuántos días más necesita.",
    CLOSED: "Esta demo ya está cerrada. Si quiere volver a probar Terra Link, respóndanos a cualquier correo y lo vemos.",
  };
  return (
    <main className="auth">
      <div className="auth-card" style={{ maxWidth: 480 }}>
        <div className="brand-dark">AGRODEVEC</div>
        <div className="brand-sub">Demo de Terra Link</div>
        {!valid ? (
          <p>El enlace no es válido. Escríbanos a {general.replyTo || "nuestro correo"} o por WhatsApp al +593 98 778 1303 y lo atendemos.</p>
        ) : done ? (
          <p className="notice ok" role="status">{MSG[done] ?? MSG.REQUESTED}</p>
        ) : (
          <form action={ask} className="stack">
            <input type="hidden" name="t" value={t} />
            <p>¿Necesita más tiempo para evaluar Terra Link? Podemos extender su demo 2 días una vez. Para más tiempo, el equipo lo acuerda con usted.</p>
            <SubmitButton>Pedir 2 días más</SubmitButton>
          </form>
        )}
        <p className="small muted mt">
          <a href={`${general.siteUrl}/condiciones-demo`}>Condiciones de la demo</a> · <a href={`${general.siteUrl}/privacidad`}>Política de privacidad</a>
        </p>
      </div>
    </main>
  );
}
