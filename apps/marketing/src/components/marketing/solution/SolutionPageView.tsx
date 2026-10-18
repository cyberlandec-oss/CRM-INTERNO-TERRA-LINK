import Link from "next/link";
import type { SolutionPage } from "@/content/marketing/solutions";
import { solutions } from "@/content/marketing/solutions";
import { CtaLink } from "@/components/ui/CtaLink";
import { Icon } from "@/components/ui/Icon";
import { PageViewEvent } from "@/components/marketing/PageTracker";
import { Faq } from "./Faq";

/**
 * L02 — Plantilla de landing por segmento.
 * Orden: hero → retos → capacidades → recorrido → demo → alcance → FAQ → otros segmentos → CTA final.
 * BOFU: el CTA primario es la demo, con el segmento preseleccionado en el formulario.
 */
export function SolutionPageView({ page }: { page: SolutionPage }) {
  const s = `sol_${page.id}`;
  const demoHref = `/demo?segmento=${page.id}`;
  const others = Object.values(solutions).filter((other) => other.id !== page.id);

  return (
    <>
      <PageViewEvent event="SOLUTION_PAGE_VIEWED" section={s} segmentId={page.id} />

      <section className="sol-hero section--marfil" aria-labelledby="sol-title">
        <div className="container">
          <nav aria-label="Ruta de navegación" className="breadcrumb">
            <ol>
              <li><Link href="/">Inicio</Link></li>
              <li><Link href="/soluciones">Soluciones</Link></li>
              <li aria-current="page">{page.label}</li>
            </ol>
          </nav>
          <p className="eyebrow">{page.hero.eyebrow}</p>
          <h1 id="sol-title">{page.hero.title}</h1>
          <p className="sol-hero__subtitle">{page.hero.subtitle}</p>
          <div className="cta-row">
            <CtaLink href={demoHref} ctaId={`${s}_hero_demo`} section={`${s}_hero`} event="DEMO_CTA_CLICKED" segmentId={page.id}>
              Solicitar una demostración
            </CtaLink>
            <CtaLink href="/diagnostico" ctaId={`${s}_hero_diagnosis`} section={`${s}_hero`} event="DIAGNOSIS_CTA_CLICKED" variant="secondary" segmentId={page.id}>
              Evaluar mi trazabilidad
            </CtaLink>
          </div>
          <p className="sol-hero__proof">{page.hero.proof}</p>
        </div>
      </section>

      <section className="section section--blanco" aria-labelledby="retos-title">
        <div className="container">
          <header className="section__header"><h2 id="retos-title">{page.challenges.title}</h2></header>
          <ul className="grid grid--3">
            {page.challenges.items.map((item) => (
              <li key={item.title} className="card card--plain">
                <span className="card__icon"><Icon name={item.icon} /></span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--marfil" aria-labelledby="capacidades-title">
        <div className="container">
          <header className="section__header">
            <h2 id="capacidades-title">{page.capabilities.title}</h2>
            <p className="section__subtitle">{page.capabilities.subtitle}</p>
          </header>
          <ul className="cap-list">
            {page.capabilities.items.map((item) => (
              <li key={item.title} className="cap-list__item">
                <span className="card__icon"><Icon name={item.icon} /></span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  {item.detail && <p className="cap-list__detail">{item.detail}</p>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--blanco" aria-labelledby="recorrido-title">
        <div className="container">
          <header className="section__header section__header--center"><h2 id="recorrido-title">{page.flow.title}</h2></header>
          <ol className="flow flow--compact" style={{ ["--steps" as string]: page.flow.steps.length }}>
            {page.flow.steps.map((step) => (
              <li key={step.label} className="flow__step">
                <strong>{step.label}</strong>
                <small>{step.hint}</small>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--bosque" aria-labelledby="demo-title">
        <div className="container split split--top">
          <div>
            <h2 id="demo-title">{page.demo.title}</h2>
            <p className="section__subtitle">{page.demo.intro}</p>
            <div className="cta-row demo-block__cta">
              <CtaLink href={demoHref} ctaId={`${s}_demo_block`} section={`${s}_demo`} event="DEMO_CTA_CLICKED" variant="inverse" segmentId={page.id}>
                Solicitar una demostración
              </CtaLink>
            </div>
          </div>
          <ol className="demo-steps">
            {page.demo.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--marfil" aria-labelledby="alcance-title">
        <div className="container">
          <header className="section__header"><h2 id="alcance-title">{page.scope.title}</h2></header>
          <div className="scope">
            <div className="scope__col">
              <h3><Icon name="check" size={20} /> Incluye hoy</h3>
              <ul>{page.scope.included.map((line) => <li key={line}>{line}</li>)}</ul>
            </div>
            <div className="scope__col scope__col--muted">
              <h3><Icon name="close" size={20} /> No incluye</h3>
              <ul>{page.scope.notIncluded.map((line) => <li key={line}>{line}</li>)}</ul>
            </div>
          </div>
          {page.scope.note && <p className="scope__note">{page.scope.note}</p>}
        </div>
      </section>

      <section className="section section--blanco" aria-labelledby="faq-title">
        <div className="container faq-wrap">
          <header className="section__header"><h2 id="faq-title">Preguntas frecuentes</h2></header>
          <Faq items={page.faq} section={`${s}_faq`} segmentId={page.id} />
        </div>
      </section>

      <section className="section section--marfil section--compact" aria-labelledby="otros-title">
        <div className="container">
          <header className="section__header"><h2 id="otros-title">Otras soluciones</h2></header>
          <ul className="grid grid--3">
            {others.map((other) => (
              <li key={other.id}>
                <CtaLink href={`/soluciones/${other.id}`} ctaId={`${s}_other_${other.id}`} section={`${s}_otros`} event="CTA_CLICKED" variant="ghost" className="card card--link" segmentId={other.id}>
                  <span className="segments__label">{other.label}</span>
                  <p>{other.hero.title}</p>
                  <span className="text-link" aria-hidden="true">Ver solución <Icon name="arrow" size={16} /></span>
                </CtaLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--operacion final-cta" aria-labelledby="sol-final-title">
        <div className="container final-cta__inner">
          <h2 id="sol-final-title">{page.finalCta.title}</h2>
          <p className="section__subtitle">{page.finalCta.subtitle}</p>
          <div className="cta-row cta-row--center">
            <CtaLink href={demoHref} ctaId={`${s}_final_demo`} section={`${s}_final`} event="DEMO_CTA_CLICKED" variant="inverse" segmentId={page.id}>
              Solicitar una demostración
            </CtaLink>
            <CtaLink href="/diagnostico" ctaId={`${s}_final_diagnosis`} section={`${s}_final`} event="DIAGNOSIS_CTA_CLICKED" variant="outline-inverse" segmentId={page.id}>
              Evaluar mi trazabilidad
            </CtaLink>
          </div>
        </div>
      </section>
    </>
  );
}
