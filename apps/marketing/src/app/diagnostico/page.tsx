import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { DiagnosisWizard } from "@/components/marketing/diagnosis/DiagnosisWizard";

export const metadata: Metadata = pageMetadata({ title: "Diagnóstico gratuito de trazabilidad del cacao", description: "Diagnóstico gratuito de 20 preguntas para conocer el estado de la trazabilidad de su operación de cacao, con recomendaciones por bloque.", path: "/diagnostico" });

/** WF-03 — Diagnóstico de trazabilidad (MKT-05). */
export default async function DiagnosticoPage({ searchParams }: PageProps<"/diagnostico">) {
  const forDemo = (await searchParams).objetivo === "demo";
  return (
    <>
      <section className="page-hero" aria-labelledby="page-title">
        <div className="container">
          <p className="eyebrow">{forDemo ? "Probar Terra Link 5 días" : "Diagnóstico gratuito"}</p>
          <h1 id="page-title">{forDemo ? "Primero, su diagnóstico de trazabilidad" : "Evaluar mi trazabilidad"}</h1>
          {forDemo && <p><strong>Con sus respuestas preparamos su demo:</strong> elegimos el tipo de espacio (exportador, acopio o comprador) y por dónde empezar. Si todo está en orden, al confirmar su correo recibe el acceso de 3 a 5 días; si no, una persona del equipo le ofrece una demostración guiada. <a className="text-link" href="/blog/como-solicitar-demo-terra-link" target="_blank" rel="noopener">Vea la guía paso a paso<span className="visually-hidden"> (se abre en una pestaña nueva)</span></a>.</p>}
          <p>Responda 20 preguntas sobre su operación, su cadena, la geolocalización de sus parcelas, su evidencia y sus herramientas. Al confirmar su correo verá en qué nivel está cada bloque, por dónde empezar y el plan que mejor se ajusta a su operación.</p>
        </div>
      </section>
      <div className="page-body">
        <div className="container">
          <DiagnosisWizard objetivo={forDemo ? "demo" : undefined} />
        </div>
      </div>
    </>
  );
}
