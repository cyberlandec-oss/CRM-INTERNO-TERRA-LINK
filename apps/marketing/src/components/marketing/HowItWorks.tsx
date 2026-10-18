import type { HomeContent } from "@/lib/marketing/types";
import { Section } from "@/components/ui/Section";
import { CtaLink } from "@/components/ui/CtaLink";
import { Icon } from "@/components/ui/Icon";

/** S05 — Cómo funciona (H01-T009). */
export function HowItWorks({ content }: { content: HomeContent["howItWorks"] }) {
  return (
    <Section id="como-funciona" tone="blanco" title={content.title} subtitle={content.subtitle}>
      <ol className={`steps steps--${content.steps.length}`}>
        {content.steps.map((step) => (
          <li key={step.step} className="steps__item">
            <span className="steps__number" aria-hidden="true">{step.step}</span>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </li>
        ))}
      </ol>
      <div className="section__footer">
        <CtaLink href={content.cta.href} ctaId={content.cta.id} section="como-funciona" event={content.cta.event} variant="link">
          {content.cta.label} <Icon name="arrow" size={18} />
        </CtaLink>
      </div>
    </Section>
  );
}
