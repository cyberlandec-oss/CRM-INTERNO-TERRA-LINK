import type { HomeContent } from "@/lib/marketing/types";
import { CtaLink } from "@/components/ui/CtaLink";
import { Icon } from "@/components/ui/Icon";

/** Sección para conversar sobre procesos y herramientas del equipo. */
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
          <div className="integration-diagram__core">AG TECH EC</div>
          <div className="integration-diagram__edge">Marketing</div>
          <div className="integration-diagram__edge">Ventas</div>
          <div className="integration-diagram__edge">Seguimiento</div>
          <figcaption>Esquema</figcaption>
        </figure>
      </div>
    </section>
  );
}
