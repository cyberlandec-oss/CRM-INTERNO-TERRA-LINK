import { site } from "@/content/marketing/site";
import { CtaLink } from "@/components/ui/CtaLink";

/** Página provisional para rutas aún no construidas (DEC-05): nunca 404, siempre con salida a conversión. */
export function PlaceholderPage({ title, body = site.placeholder.body, section }: { title: string; body?: string; section: string }) {
  return (
    <section className="page-hero" aria-labelledby="page-title">
      <div className="container">
        <p className="eyebrow">Próximamente</p>
        <h1 id="page-title">{title}</h1>
        <p>{body}</p>
        <div className="cta-row">
          <CtaLink href="/demo" ctaId={`${section}_demo`} section={section} event="DEMO_CTA_CLICKED">
            {site.placeholder.primary}
          </CtaLink>
          <CtaLink href="/diagnostico" ctaId={`${section}_diagnosis`} section={section} event="DIAGNOSIS_CTA_CLICKED" variant="secondary">
            {site.placeholder.secondary}
          </CtaLink>
        </div>
      </div>
    </section>
  );
}
