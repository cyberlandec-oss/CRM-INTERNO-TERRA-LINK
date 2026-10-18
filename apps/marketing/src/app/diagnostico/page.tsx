import type { Metadata } from "next";
import { DiagnosisWizard } from "@/components/marketing/diagnosis/DiagnosisWizard";

export const metadata: Metadata = {
  title: "Evaluar mi trazabilidad",
  description: "Diagnóstico gratuito de 20 preguntas para conocer el estado de la trazabilidad de su operación de cacao, con recomendaciones por bloque.",
  alternates: { canonical: "/diagnostico" },
};

/** WF-03 — Diagnóstico de trazabilidad (MKT-05). */
export default function DiagnosticoPage() {
  return (
    <>
      <section className="page-hero" aria-labelledby="page-title">
        <div className="container">
          <p className="eyebrow">Diagnóstico gratuito</p>
          <h1 id="page-title">Evaluar mi trazabilidad</h1>
          <p>Responda 20 preguntas sobre su operación, su cadena, la geolocalización de sus parcelas, su evidencia y sus herramientas. Al confirmar su correo verá en qué nivel está cada bloque, por dónde empezar y el plan que mejor se ajusta a su operación.</p>
        </div>
      </section>
      <div className="page-body">
        <div className="container">
          <DiagnosisWizard />
        </div>
      </div>
    </>
  );
}
