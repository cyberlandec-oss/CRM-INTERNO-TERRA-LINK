import type { HomeContent } from "@/lib/marketing/types";
import { Section } from "@/components/ui/Section";
import { CtaLink } from "@/components/ui/CtaLink";
import { Icon } from "@/components/ui/Icon";

/** S09 — EUDR, riesgo y evidencia (H01-T015). El aviso de alcance es obligatorio y visible. */
export function EudrSection({ content }: { content: HomeContent["eudr"] }) {
  return (
    <Section id="eudr" tone="bosque" eyebrow={content.eyebrow} title={content.title} subtitle={content.intro}>
      <ul className="grid grid--3">
        {content.items.map((item) => (
          <li key={item.id}>
            <CtaLink
              href={item.href ?? "/eudr"}
              ctaId={`eudr_${item.id}`}
              section="eudr"
              event="EUDR_CONTENT_EXPLORED"
              variant="ghost"
              className="card card--dark"
            >
              <span className="card__icon"><Icon name={item.icon} /></span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </CtaLink>
          </li>
        ))}
      </ul>
      {content.lifecycle && (
        <div className="dd-cycle">
          <p className="dd-cycle__title">Ciclo del expediente de debida diligencia</p>
          <ol className="dd-cycle__steps">
            {content.lifecycle.map((s, i) => (
              <li key={s.label}><span className="dd-cycle__n" aria-hidden="true">{i + 1}</span><strong>{s.label}</strong><span>{s.hint}</span></li>
            ))}
          </ol>
          {content.lifecycleNote && <p className="dd-cycle__note">{content.lifecycleNote}</p>}
        </div>
      )}
      <div className="section__footer section__footer--center">
        <CtaLink href={content.cta.href} ctaId={content.cta.id} section="eudr" event={content.cta.event} variant="inverse">
          {content.cta.label}
        </CtaLink>
      </div>
      <p className="disclaimer" role="note">
        <span aria-hidden="true">ⓘ</span> {content.disclaimer}
      </p>
    </Section>
  );
}
