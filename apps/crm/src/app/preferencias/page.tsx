import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { contacts } from "@/db/schema";
import { SubmitButton } from "@/components/SubmitButton";
import { applyPreference } from "@/lib/engine/ingest";
import { getSetting } from "@/lib/settings";

export const metadata: Metadata = { title: "Preferencias de correo · AG TECH EC", robots: { index: false } };

async function save(fd: FormData) {
  "use server";
  const t = String(fd.get("t") ?? "");
  const choice = String(fd.get("choice") ?? "");
  if (!["todo", "solo_recursos", "baja"].includes(choice)) redirect(`/preferencias?t=${encodeURIComponent(t)}`);
  const [c] = await db.select().from(contacts).where(eq(contacts.prefToken, t));
  if (c) await applyPreference(c, choice as "todo" | "solo_recursos" | "baja", "token");
  redirect(`/preferencias?t=${encodeURIComponent(t)}&listo=${choice}`);
}

/** Centro de preferencias del enlace personal de cada correo (MKT-04 §3). No muestra datos personales. */
export default async function PreferencesPage({ searchParams }: PageProps<"/preferencias">) {
  const sp = await searchParams;
  const t = typeof sp.t === "string" ? sp.t : "";
  const [c] = t ? await db.select({ suppressed: contacts.suppressed, pref: contacts.contentPreference }).from(contacts).where(eq(contacts.prefToken, t)) : [];
  const general = await getSetting("general");
  const done = typeof sp.listo === "string" ? sp.listo : null;
  const preselect = typeof sp.accion === "string" ? sp.accion : c?.suppressed ? "baja" : c?.pref ?? "todo";
  const MSG: Record<string, string> = {
    baja: "Listo. No volverá a recibir correos de marketing de AG TECH EC. Si tiene una solicitud en curso (por ejemplo, una demostración), le seguiremos escribiendo solo sobre ella.",
    solo_recursos: "Listo. Solo le escribiremos cuando publiquemos un recurso nuevo.",
    todo: "Listo. Seguirá recibiendo nuestros correos sobre trazabilidad y EUDR.",
  };
  return (
    <main className="auth">
      <div className="auth-card" style={{ maxWidth: 480 }}>
        <div className="brand-dark">AG TECH EC</div>
        <div className="brand-sub">Preferencias de correo</div>
        {!c ? (
          <p>El enlace no es válido o ya caducó. Escríbanos a {general.replyTo || "nuestro correo"} o por WhatsApp al +593 98 778 1303 y lo atendemos.</p>
        ) : done ? (
          <p className="notice ok" role="status">{MSG[done]}</p>
        ) : (
          <form action={save} className="stack">
            <input type="hidden" name="t" value={t} />
            <fieldset style={{ border: 0, padding: 0, margin: 0 }} className="stack">
              <legend className="label" style={{ marginBottom: 8 }}>¿Qué quiere recibir?</legend>
              <label className="checkbox"><input type="radio" name="choice" value="todo" defaultChecked={preselect === "todo"} /> Todo: guías, recursos y novedades sobre trazabilidad y EUDR</label>
              <label className="checkbox"><input type="radio" name="choice" value="solo_recursos" defaultChecked={preselect === "solo_recursos"} /> Solo recursos nuevos</label>
              <label className="checkbox"><input type="radio" name="choice" value="baja" defaultChecked={preselect === "baja"} /> Nada: darme de baja</label>
            </fieldset>
            <SubmitButton>Guardar preferencia</SubmitButton>
          </form>
        )}
        <p className="small muted mt">
          <a href={`${general.siteUrl}/privacidad`}>Política de privacidad</a> · Av. de los Shyris N35-174 y Suecia, Quito · +593 2 515 5524
        </p>
      </div>
    </main>
  );
}
