import type { Metadata } from "next";
import { DiagnosisWizard } from "@/components/marketing/diagnosis/DiagnosisWizard";

export const metadata: Metadata = {
  title: "Revisar mis prioridades comerciales",
  description: "Cuestionario breve para ordenar objetivos de marketing y ventas.",
  alternates: { canonical: "/diagnostico" },
};

/** Cuestionario de descubrimiento comercial. */
export default function DiagnosticoPage() {
  return (
    <>
      <section className="page-hero" aria-labelledby="page-title">
        <div className="container">
          <p className="eyebrow">Cuestionario comercial</p>
          <h1 id="page-title">Revisar mis prioridades comerciales</h1>
          <p>Responda unas preguntas sobre su organización, sus objetivos, su proceso comercial y las herramientas que utiliza. Al confirmar su correo recibirá un resumen para orientar una conversación con el equipo.</p>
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
