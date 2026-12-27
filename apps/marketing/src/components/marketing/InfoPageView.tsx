import Link from "next/link";
import type { Block, Cta, InfoPage } from "@/content/marketing/pages";
import { CtaLink } from "@/components/ui/CtaLink";
import { Icon } from "@/components/ui/Icon";
import { Faq } from "@/components/marketing/solution/Faq";
import { OFFICE } from "@/lib/contact/office";
import { WHATSAPP, whatsappHref } from "@/lib/contact/whatsapp";

function Ctas({ ctas, section, center }: { ctas: Cta[]; section: string; center?: boolean }) {
  return (
    <div className={`cta-row${center ? " cta-row--center" : ""}`}>
      {ctas.map((cta) => (
        <CtaLink key={cta.ctaId} href={cta.href} ctaId={cta.ctaId} section={section} event={cta.event} variant={cta.variant ?? "primary"}>
          {cta.label}
        </CtaLink>
      ))}
    </div>
  );
}

function BlockView({ block, pageId, index }: { block: Block; pageId: string; index: number }) {
  const tone = "tone" in block && block.tone ? block.tone : index % 2 === 0 ? "blanco" : "marfil";
  const titleId = `${block.id}-title`;
  const head = (title: string, subtitle?: string) => (
    <header className="section__header">
      <h2 id={titleId}>{title}</h2>
      {subtitle && <p className="section__subtitle">{subtitle}</p>}
    </header>
  );

  switch (block.kind) {
    case "cards":
      return (
        <section id={block.id} className={`section section--${tone}`} aria-labelledby={titleId}>
          <div className="container">
            {head(block.title, block.subtitle)}
            <ul className={`grid ${block.items.length === 2 ? "grid--2" : "grid--3"}`}>
              {block.items.map((item) => (
                <li key={item.title} id={item.id} className="card card--plain">
                  <span className="card__icon"><Icon name={item.icon} /></span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  {item.detail && <p className="cap-list__detail">{item.detail}</p>}
                  {item.href && <Link className="text-link" href={item.href}>{item.linkLabel ?? "Ver más"}<span className="visually-hidden">: {item.title}</span></Link>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      );
    case "steps":
      return (
        <section id={block.id} className={`section section--${tone}`} aria-labelledby={titleId}>
          <div className="container">
            <header className="section__header section__header--center"><h2 id={titleId}>{block.title}</h2></header>
            <ol className="flow flow--compact" style={{ ["--steps" as string]: block.steps.length }}>
              {block.steps.map((step) => (
                <li key={step.label} className="flow__step"><strong>{step.label}</strong><small>{step.hint}</small></li>
              ))}
            </ol>
          </div>
        </section>
      );
    case "facts":
      return (
        <section id={block.id} className={`section section--${tone}`} aria-labelledby={titleId}>
          <div className="container">
            {head(block.title, block.subtitle)}
            <dl className="facts">
              {block.rows.map((row) => (
                <div key={row.label} className="facts__row"><dt>{row.label}</dt><dd>{row.value}</dd></div>
              ))}
            </dl>
            {block.note && <p className="scope__note">{block.note}</p>}
          </div>
        </section>
      );
    case "detail":
      return (
        <section id={block.id} className={`section section--${tone}`} aria-labelledby={titleId}>
          <div className="container split split--top">
            <div>
              {block.eyebrow && <p className="eyebrow">{block.eyebrow}</p>}
              <h2 id={titleId}>{block.title}</h2>
              {block.paragraphs.map((p) => <p key={p} className="section__subtitle">{p}</p>)}
            </div>
            <div>
              {block.bullets && (
                <ul className="detail-list">
                  {block.bullets.map((b) => <li key={b}><Icon name="check" size={18} /> <span>{b}</span></li>)}
                </ul>
              )}
              {block.terraLink && (
                <div className="detail-tl">
                  <span className="card__icon"><Icon name={block.icon} /></span>
                  <p><strong>Con Terra Link: </strong>{block.terraLink}</p>
                </div>
              )}
            </div>
          </div>
        </section>
      );
    case "scope":
      return (
        <section id={block.id} className="section section--marfil" aria-labelledby={titleId}>
          <div className="container">
            {head(block.title)}
            <div className="scope">
              <div className="scope__col">
                <h3><Icon name="check" size={20} /> Incluye hoy</h3>
                <ul>{block.included.map((l) => <li key={l}>{l}</li>)}</ul>
              </div>
              <div className="scope__col scope__col--muted">
                <h3><Icon name="close" size={20} /> No incluye</h3>
                <ul>{block.notIncluded.map((l) => <li key={l}>{l}</li>)}</ul>
              </div>
            </div>
            {block.note && <p className="scope__note">{block.note}</p>}
          </div>
        </section>
      );
    case "faq":
      return (
        <section id={block.id} className="section section--blanco" aria-labelledby={titleId}>
          <div className="container faq-wrap">
            {head(block.title)}
            <Faq items={block.items} section={`${pageId}_faq`} />
          </div>
        </section>
      );
    case "links":
      return (
        <section id={block.id} className="section section--marfil section--compact" aria-labelledby={titleId}>
          <div className="container">
            {head(block.title)}
            <ul className="grid grid--2">
              {block.items.map((item) => (
                <li key={item.href}>
                  <CtaLink href={item.href} ctaId={`${pageId}_link_${item.href.split("/").pop()}`} section={`${pageId}_links`} event="SOLUTION_SELECTED" variant="ghost" className="card card--link">
                    <span className="segments__label">{item.label}</span>
                    <p>{item.text}</p>
                    <span className="text-link" aria-hidden="true">Ver solución <Icon name="arrow" size={16} /></span>
                  </CtaLink>
                </li>
              ))}
            </ul>
          </div>
        </section>
      );
    case "sources":
      return (
        <section id={block.id} className="section section--blanco section--compact" aria-labelledby={titleId}>
          <div className="container">
            {head(block.title)}
            <ul className="sources">
              {block.items.map((s) => (
                <li key={s.href}><a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}<span className="visually-hidden"> (se abre en una pestaña nueva)</span></a></li>
              ))}
            </ul>
            {block.note && <p className="scope__note">{block.note}</p>}
          </div>
        </section>
      );
    case "office":
      return (
        <section id={block.id} className="section section--marfil" aria-labelledby={titleId}>
          <div className="container split split--top">
            <div>
              <h2 id={titleId}>{block.title}</h2>
              <p className="section__subtitle">{block.text}</p>
            </div>
            <address className="contact-office">
              <strong>Oficina</strong>
              <br />
              {OFFICE.street}
              <br />
              {OFFICE.city}, {OFFICE.country}
              <br />
              <br />
              Teléfono: <a href={OFFICE.phoneHref}>{OFFICE.phoneDisplay}</a>
              <br />
              WhatsApp: <a href={whatsappHref("contact", { ctaId: `${pageId}_office_whatsapp` })} target="_blank" rel="noopener noreferrer">{WHATSAPP.display}</a>
            </address>
          </div>
        </section>
      );
  }
}

/** Plantilla de páginas informativas (Plataforma, EUDR, Integraciones, Nosotros). */
export function InfoPageView({ page }: { page: InfoPage }) {
  return (
    <>
      <section className="sol-hero section--marfil" aria-labelledby="page-title">
        <div className="container">
          <nav aria-label="Ruta de navegación" className="breadcrumb">
            <ol>
              <li><Link href="/">Inicio</Link></li>
              <li aria-current="page">{page.label}</li>
            </ol>
          </nav>
          {page.hero.logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="info-hero__logo" src="/marca/terra-link-cabecera-color-40px@1x.png" srcSet="/marca/terra-link-cabecera-color-40px@1x.png 1x, /marca/terra-link-cabecera-color-40px@2x.png 2x, /marca/terra-link-cabecera-color-40px@3x.png 3x" alt="" height={56} />
          )}
          <p className="eyebrow">{page.hero.eyebrow}</p>
          <h1 id="page-title">{page.hero.title}</h1>
          <p className="sol-hero__subtitle">{page.hero.subtitle}</p>
          <Ctas ctas={page.hero.ctas} section={`${page.id}_hero`} />
          {page.hero.note && <p className="sol-hero__proof">{page.hero.note}</p>}
        </div>
      </section>
      {page.blocks.map((block, i) => <BlockView key={block.id} block={block} pageId={page.id} index={i} />)}
      <section className="section section--operacion final-cta" aria-labelledby={`${page.id}-final-title`}>
        <div className="container final-cta__inner">
          <h2 id={`${page.id}-final-title`}>{page.finalCta.title}</h2>
          <p className="section__subtitle">{page.finalCta.subtitle}</p>
          <Ctas ctas={page.finalCta.ctas} section={`${page.id}_final`} center />
        </div>
      </section>
    </>
  );
}
