import type { Metadata } from "next";
import { LeadForm } from "@/components/marketing/LeadForm";

export const metadata: Metadata = {
  title: "Solicitar una demostración",
  description: "Converse con el equipo de AG TECH EC sobre sus objetivos comerciales.",
  alternates: { canonical: "/demo" },
};

export default function DemoPage() {
  return (
    <>
      <section className="page-hero" aria-labelledby="page-title">
        <div className="container">
          <p className="eyebrow">Demostración</p>
          <h1 id="page-title">Solicitar una demostración</h1>
          <p>Comparta el contexto de su organización. Revisaremos sus objetivos y acordaremos los próximos pasos con el equipo.</p>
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
