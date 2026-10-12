import type { HomeContent } from "@/lib/marketing/types";
import { Section } from "@/components/ui/Section";
import { Icon } from "@/components/ui/Icon";
import { CtaLink } from "@/components/ui/CtaLink";

/** S03 — Problema (H01-T007). Cada tarjeta enlaza a la capacidad que lo resuelve. */
export function ProblemSection({ content }: { content: HomeContent["problems"] }) {
  return (
    <Section id="problema" tone="blanco" title={content.title} subtitle={content.intro}>
      <ul className="grid grid--4">
        {content.items.map((item) => (
          <li key={item.id} className="card card--plain">
            <span className="card__icon"><Icon name={item.icon} /></span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            {item.href && (
              <CtaLink href={item.href} ctaId={`problem_${item.id}`} section="problema" event="CTA_CLICKED" variant="link">
                {content.linkLabel} <Icon name="arrow" size={16} />
              </CtaLink>
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
}
