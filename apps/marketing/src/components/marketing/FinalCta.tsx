import type { HomeContent } from "@/lib/marketing/types";
import { CtaLink } from "@/components/ui/CtaLink";

/** S12 — Conversión final (H01-T019). Aquí el diagnóstico es el CTA primario. */
export function FinalCta({ content }: { content: HomeContent["finalCta"] }) {
  return (
    <section id="final_cta" aria-labelledby="final-title" className="section section--operacion final-cta">
      <div className="container final-cta__inner">
        <h2 id="final-title">{content.title}</h2>
        <p className="section__subtitle">{content.subtitle}</p>
        <div className="cta-row cta-row--center">
          <CtaLink href={content.primary.href} ctaId={content.primary.id} section="final_cta" event={content.primary.event} variant="inverse">
            {content.primary.label}
          </CtaLink>
          <CtaLink href={content.secondary.href} ctaId={content.secondary.id} section="final_cta" event={content.secondary.event} variant="outline-inverse" >
            {content.secondary.label}
          </CtaLink>
        </div>
        <p className="final-cta__micro">{content.microcopy}</p>
      </div>
    </section>
  );
}
