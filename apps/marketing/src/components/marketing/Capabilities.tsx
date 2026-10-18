import type { HomeContent } from "@/lib/marketing/types";
import { Section } from "@/components/ui/Section";
import { CtaLink } from "@/components/ui/CtaLink";
import { Icon } from "@/components/ui/Icon";

/** S06 — Capacidades (H01-T010). Toda la tarjeta es un único enlace. */
export function Capabilities({ content }: { content: HomeContent["capabilities"] }) {
  return (
    <Section id="capacidades" tone="marfil" title={content.title} subtitle={content.subtitle}>
      <ul className="grid grid--3">
        {content.items.map((item) => (
          <li key={item.id} id={item.id} className="anchor-target">
            <CtaLink
              href={item.href ?? "/plataforma"}
              ctaId={`capability_${item.id.replace("cap-", "")}`}
              section="capacidades"
              event="CTA_CLICKED"
              variant="ghost"
              className="card card--link"
            >
              <span className="card__icon"><Icon name={item.icon} /></span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <span className="text-link" aria-hidden="true">{item.linkLabel} <Icon name="arrow" size={16} /></span>
            </CtaLink>
          </li>
        ))}
      </ul>
    </Section>
  );
}
