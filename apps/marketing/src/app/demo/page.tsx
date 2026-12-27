import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { LeadForm } from "@/components/marketing/LeadForm";
import { CtaLink } from "@/components/ui/CtaLink";

export const metadata: Metadata = pageMetadata({ title: "Solicitar una demostración de Terra Link", description: "Vea cómo Terra Link conecta productores, parcelas, entregas, lotes y evidencia en su operación de cacao. Demo guiada o prueba de 5 días.", path: "/demo" });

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
          <aside className="card card--plain" aria-labelledby="trial-title" style={{ marginBottom: "var(--space-8, 2rem)" }}>
            <h2 id="trial-title">¿Prefiere probarla usted mismo?</h2>
            <p>
              Complete el diagnóstico de trazabilidad (6 minutos). Si corresponde, recibe un espacio de demo con datos de ejemplo y el rol de su
              tipo de empresa durante 3 a 5 días. <Link className="text-link" href="/condiciones-demo">Condiciones de la demo</Link> ·{" "}
              <Link className="text-link" href="/blog/como-solicitar-demo-terra-link">Guía paso a paso para solicitarla</Link>.
            </p>
            <CtaLink href="/diagnostico?objetivo=demo" ctaId="demo_page_trial" section="demo" event="DEMO_CTA_CLICKED">Probar Terra Link 5 días</CtaLink>
          </aside>
          <h2>O agende una demostración guiada</h2>
          <LeadForm type="demo" submitLabel="Solicitar demostración" />
        </div>
      </div>
    </>
  );
}
