import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { solutions, solutionsIndex } from "@/content/marketing/solutions";
import { CtaLink } from "@/components/ui/CtaLink";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = pageMetadata({ title: solutionsIndex.meta.title, description: solutionsIndex.meta.description, path: "/soluciones" });

/** Índice de soluciones: distribuye hacia las 4 landings de segmento. */
export default function SolucionesPage() {
  return (
    <>
      <section className="page-hero" aria-labelledby="page-title">
        <div className="container">
          <p className="eyebrow">{solutionsIndex.eyebrow}</p>
          <h1 id="page-title">{solutionsIndex.title}</h1>
          <p>{solutionsIndex.subtitle}</p>
        </div>
      </section>
      <div className="page-body">
        <div className="container">
          <ul className="grid grid--2">
            {Object.values(solutions).map((page) => (
              <li key={page.id}>
                <CtaLink href={`/soluciones/${page.id}`} ctaId={`soluciones_index_${page.id}`} section="soluciones_index" event="CTA_CLICKED" variant="ghost" className="card card--link card--solution" segmentId={page.id}>
                  <span className="segments__label">{page.label}</span>
                  <h2>{page.hero.title}</h2>
                  <p>{page.meta.description}</p>
                  <span className="text-link" aria-hidden="true">Ver solución <Icon name="arrow" size={16} /></span>
                </CtaLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
