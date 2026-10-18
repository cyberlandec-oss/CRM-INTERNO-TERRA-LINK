import type { Metadata } from "next";
import { LeadForm } from "@/components/marketing/LeadForm";

export const metadata: Metadata = {
  title: "Solicitar una demostración",
  description: "Vea cómo Terra Link conecta productores, parcelas, entregas, lotes y evidencia en su operación.",
  alternates: { canonical: "/demo" },
};

export default function DemoPage() {
  return (
    <>
      <section className="page-hero" aria-labelledby="page-title">
        <div className="container">
          <p className="eyebrow">Demostración</p>
          <h1 id="page-title">Solicitar una demostración</h1>
          <p>
            Vamos a seguir un lote desde su origen, revisar qué datos y evidencias se relacionan y señalar qué información falta.
            Adaptamos la demostración a su tipo de organización.
          </p>
        </div>
      </section>
      <div className="page-body">
        <div className="container">
          <LeadForm type="demo" submitLabel="Solicitar demostración" />
        </div>
      </div>
    </>
  );
}
