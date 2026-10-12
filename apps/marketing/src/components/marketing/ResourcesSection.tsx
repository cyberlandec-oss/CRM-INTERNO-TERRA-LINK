import type { HomeContent } from "@/lib/marketing/types";
import { Section } from "@/components/ui/Section";
import { CtaLink } from "@/components/ui/CtaLink";
import { Icon } from "@/components/ui/Icon";

/** S11 — Recursos (H01-T017). Llevan a la landing del recurso conservando UTMs. */
export function ResourcesSection({ content }: { content: HomeContent["resources"] }) {
  return (
    <Section id="recursos" tone="marfil" title={content.title} subtitle={content.subtitle}>
      <ul className="grid grid--2">
        {content.items.map((item) => (
          <li key={item.id} className="card card--resource">
            <div className="resource__cover" aria-hidden="true">
              <Icon name={item.icon} size={40} />
            </div>
            <div className="resource__body">
              <span className="tag">{item.tag}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <CtaLink href={item.cta.href} ctaId={item.cta.id} section="recursos" event={item.cta.event} variant="secondary" resourceId={item.id}>
                {item.cta.label}
              </CtaLink>
            </div>
          </li>
        ))}
      </ul>
      <div className="section__footer section__footer--center">
        <CtaLink href={content.all.href} ctaId={content.all.id} section="recursos" event={content.all.event} variant="link">
          {content.all.label} <Icon name="arrow" size={18} />
        </CtaLink>
      </div>
    </Section>
  );
}
