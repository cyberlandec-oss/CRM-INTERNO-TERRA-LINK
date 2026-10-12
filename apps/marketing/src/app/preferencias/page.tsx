import type { Metadata } from "next";
import { PreferencesForm } from "./PreferencesForm";

export const metadata: Metadata = {
  title: "Preferencias de correo",
  description: "Elija qué correos quiere recibir de AG TECH EC o dese de baja.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/preferencias" },
};

export default function PreferenciasPage() {
  return (
    <>
      <section className="page-hero" aria-labelledby="page-title">
        <div className="container">
          <p className="eyebrow">Correo</p>
          <h1 id="page-title">Preferencias de correo</h1>
          <p>Elija qué quiere recibir. Puede cambiarlo cuando quiera.</p>
        </div>
      </section>
      <div className="page-body"><div className="container"><PreferencesForm /></div></div>
    </>
  );
}
