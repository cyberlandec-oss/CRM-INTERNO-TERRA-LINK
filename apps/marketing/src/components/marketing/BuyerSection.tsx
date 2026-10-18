import type { HomeContent } from "@/lib/marketing/types";
import { CtaLink } from "@/components/ui/CtaLink";
import { Icon } from "@/components/ui/Icon";

/** Lo que recibe el comprador en Europa (fuente S2 §24, doc. raíz 13 «Paquete» y 15 «Compartir con comprador»). */
export function BuyerSection({ content }: { content: HomeContent["buyer"] }) {
  return (
    <section id="comprador" aria-labelledby="comprador-title" className="section section--blanco">
      <div className="container split">
        <div>
          <p className="eyebrow">{content.eyebrow}</p>
          <h2 id="comprador-title">{content.title}</h2>
          <p className="section__subtitle">{content.subtitle}</p>
          <ul className="feature-list">
            {content.points.map((p) => (
              <li key={p}><span className="card__icon card__icon--sm"><Icon name={p.startsWith("Próximamente") ? "arrow" : "check"} size={20} /></span>{p}</li>
            ))}
          </ul>
          <CtaLink href={content.cta.href} ctaId={content.cta.id} section="comprador" event={content.cta.event} variant="secondary">
            {content.cta.label}
          </CtaLink>
        </div>
        <figure className="lot-card">
          <div className="lot-card__head">
            <span className="lot-card__code">{content.lot.code}</span>
            <span className="lot-card__flag">Cacao · Ecuador → UE</span>
          </div>
          <dl className="lot-card__rows">
            {content.lot.rows.map((r) => (
              <div key={r.label} className={`lot-card__row lot-card__row--${r.tone ?? "plain"}`}>
                <dt>{r.label}</dt>
                <dd>{r.tone === "ok" && <Icon name="check" size={16} />}{r.value}</dd>
              </div>
            ))}
          </dl>
          <div className="lot-card__actions" aria-hidden="true">
            {content.lot.actions.map((a) => <span key={a}>{a}</span>)}
          </div>
          <figcaption>{content.lot.caption} · {content.disclaimer}</figcaption>
        </figure>
      </div>
    </section>
  );
}
