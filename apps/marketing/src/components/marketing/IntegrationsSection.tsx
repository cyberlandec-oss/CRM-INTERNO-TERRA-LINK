import type { HomeContent } from "@/lib/marketing/types";
import { CtaLink } from "@/components/ui/CtaLink";
import { Icon } from "@/components/ui/Icon";

/** S10 — Integraciones (H01-T016, P1). Solo capacidades verificadas (REPO-AUDIT §5 #6). Sin logos de terceros. */
export function IntegrationsSection({ content }: { content: HomeContent["integrations"] }) {
  return (
    <section id="integraciones" aria-labelledby="integraciones-title" className="section section--blanco section--compact">
      <div className="container split">
        <div>
          <h2 id="integraciones-title">{content.title}</h2>
          <p className="section__subtitle">{content.intro}</p>
          <ul className="feature-list">
            {content.items.map((item) => (
              <li key={item.id}>
                <span className="card__icon card__icon--sm"><Icon name={item.icon} size={20} /></span>
                {item.text}
              </li>
            ))}
          </ul>
          <CtaLink href={content.cta.href} ctaId={content.cta.id} section="integraciones" event={content.cta.event} variant="link">
            {content.cta.label} <Icon name="arrow" size={18} />
          </CtaLink>
        </div>
        <figure className="integration-diagram" aria-hidden="true">
          <div className="integration-diagram__core">Terra Link</div>
          <div className="integration-diagram__edge">API REST</div>
          <div className="integration-diagram__edge">PDF · JSON · GeoJSON</div>
          <div className="integration-diagram__edge">Sus sistemas</div>
          <figcaption>Esquema</figcaption>
        </figure>
      </div>
    </section>
  );
}
