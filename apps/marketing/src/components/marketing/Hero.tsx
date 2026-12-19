import type { HomeContent } from "@/lib/marketing/types";
import { CtaLink } from "@/components/ui/CtaLink";
import { HeroDiagram } from "./HeroDiagram";

/** S02 — Hero (H01-T005). H1 aprobado en BB §07. */
export function Hero({ content }: { content: HomeContent["hero"] }) {
  return (
    <section id="hero" aria-labelledby="hero-title" className="hero section--marfil">
      <div className="container hero__grid">
        <div className="hero__copy">
          {content.announcement && (
            <a className="hero__announce" href={content.announcement.href}>
              <span className="tag">Nuevo</span> {content.announcement.text} <span aria-hidden="true">→</span>
            </a>
          )}
          <p className="eyebrow">{content.eyebrow}</p>
          <h1 id="hero-title">{content.title.split(/(?<=\.)\s+/).map((part, i) => <span key={i} className={`hero__line${i > 0 ? " hero__line--accent" : ""}`}>{part}</span>)}</h1>
          <p className="hero__subtitle">{content.subtitle}</p>
          <div className="cta-row">
            <CtaLink href={content.primary.href} ctaId={content.primary.id} section="hero" event={content.primary.event}>
              {content.primary.label}
            </CtaLink>
            <CtaLink href={content.secondary.href} ctaId={content.secondary.id} section="hero" event={content.secondary.event} variant="secondary">
              {content.secondary.label}
            </CtaLink>
          </div>
          <p className="hero__trust">{content.trustLine}</p>
        </div>
        <div className="hero__visual">
          <HeroDiagram label={content.visualAlt} />
        </div>
      </div>
    </section>
  );
}
