import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { CtaLink } from "@/components/ui/CtaLink";
import { Icon } from "@/components/ui/Icon";
import { Faq } from "@/components/marketing/solution/Faq";
import {
  PRICING_DRAFT, PRICING_UPDATED, plans, pilot, matrix, matrixLegend, services, versus, versusColumns, versusLegend, versusSummary, why, pricingFaq,
  type VsCell,
  type Availability, type Cell,
} from "@/content/marketing/pricing";

export const metadata: Metadata = {
  title: "Precios de Terra Link",
  description: "Planes de Terra Link desde $299 al mes según productores, parcelas y usuarios. Piloto EUDR, servicios de implementación y comparación con otras soluciones.",
  alternates: { canonical: "/precios" },
  // Borrador: no se indexa hasta su aprobación.
  robots: PRICING_DRAFT ? { index: false, follow: false } : undefined,
};

const STATUS_LABEL: Record<Availability, string> = { hoy: "Disponible hoy", proximamente: "Próximamente", proyecto: "Por proyecto" };

function Badge({ status }: { status?: Availability }) {
  if (!status || status === "hoy") return null;
  return <span className={`avail avail--${status}`}>{STATUS_LABEL[status]}</span>;
}

function CellView({ cell }: { cell: Cell }) {
  if (cell === "si") return <><Icon name="check" size={18} /><span className="visually-hidden">Incluido, disponible hoy</span></>;
  if (cell === "no") return <><span aria-hidden="true" className="cell-no">—</span><span className="visually-hidden">No incluido</span></>;
  if (cell.status === "proximamente" || cell.status === "proyecto") return <Badge status={cell.status} />;
  return <span>{cell.value}</span>;
}

function VsView({ cell }: { cell: VsCell }) {
  if (cell === "si") return <><Icon name="check" size={18} /><span className="visually-hidden">Incluido</span></>;
  if (cell === "parcial") return <><span aria-hidden="true" className="cell-part" /><span className="visually-hidden">Parcial</span></>;
  if (cell === "no") return <><span aria-hidden="true" className="cell-no">—</span><span className="visually-hidden">No suele incluirlo</span></>;
  return <span className="cell-text">{cell.value}</span>;
}

export default function PreciosPage() {
  return (
    <>
      {PRICING_DRAFT && (
        <div className="draft-banner" role="note">
          <div className="container">Borrador para aprobación interna · precios de lista propuestos, sujetos a cambios.</div>
        </div>
      )}

      <section className="sol-hero section--marfil" aria-labelledby="page-title">
        <div className="container">
          <nav aria-label="Ruta de navegación" className="breadcrumb">
            <ol><li><Link href="/">Inicio</Link></li><li aria-current="page">Precios</li></ol>
          </nav>
          <p className="eyebrow">Precios · Terra Link</p>
          <h1 id="page-title">Planes desde $299 al mes, según el tamaño de su cadena</h1>
          <p className="sol-hero__subtitle">Pague por lo que realmente gestiona: productores, parcelas y usuarios. Precios publicados para los planes estándar y un piloto para empezar con una parte de su operación.</p>
          <p className="sol-hero__proof">Precios en USD, sin impuestos · actualizados el {PRICING_UPDATED}</p>
        </div>
      </section>

      <section className="section section--blanco" aria-labelledby="planes-title">
        <div className="container">
          <h2 id="planes-title" className="visually-hidden">Planes</h2>
          <ul className="plans">
            {plans.map((plan) => (
              <li key={plan.id} className={`plan${plan.highlight ? " plan--highlight" : ""}`} aria-labelledby={`plan-${plan.id}`}>
                {plan.highlight && <p className="plan__badge">Recomendado</p>}
                <h3 id={`plan-${plan.id}`} className="plan__name">{plan.name}</h3>
                <p className="plan__for">{plan.for}</p>
                <p className="plan__price"><strong>{plan.price}</strong> <span>{plan.priceNote}</span></p>
                <p className="plan__annual">{plan.annual}</p>
                <dl className="plan__limits">
                  {plan.limits.map((l) => <div key={l.label}><dt>{l.label}</dt><dd>{l.value}</dd></div>)}
                </dl>
                <ul className="plan__features">
                  {plan.features.map((f) => (
                    <li key={f.text}><Icon name="check" size={16} /> <span>{f.text} <Badge status={f.status} /></span></li>
                  ))}
                </ul>
                <CtaLink href={plan.cta.href} ctaId={`pricing_${plan.id}`} section="precios_planes" event="DEMO_CTA_CLICKED" variant={plan.highlight ? "primary" : "secondary"} className="plan__cta">
                  {plan.cta.label}
                </CtaLink>
              </li>
            ))}
          </ul>
          <p className="plans__note">Implementación aparte, desde $1.500. Todas las funciones listadas están disponibles.</p>
        </div>
      </section>

      <section className="section section--bosque" aria-labelledby="piloto-title">
        <div className="container split split--top">
          <div>
            <p className="eyebrow eyebrow--inverse">Para empezar</p>
            <h2 id="piloto-title">{pilot.title}</h2>
            <p className="pilot__price"><strong>{pilot.price}</strong> {pilot.note}</p>
            <p className="section__subtitle">{pilot.text}</p>
            <div className="cta-row">
              <CtaLink href="/demo?plan=piloto" ctaId="pricing_pilot" section="precios_piloto" event="DEMO_CTA_CLICKED" variant="inverse">Proponer un piloto</CtaLink>
              <CtaLink href="/diagnostico?objetivo=demo" ctaId="pricing_trial" section="precios_piloto" event="DEMO_CTA_CLICKED" variant="inverse">Probar Terra Link 5 días</CtaLink>
            </div>
          </div>
          <div>
            <ul className="detail-list detail-list--inverse">
              {pilot.includes.map((i) => <li key={i}><Icon name="check" size={18} /> <span>{i}</span></li>)}
            </ul>
            <p className="pilot__after">{pilot.after}</p>
          </div>
        </div>
      </section>

      <section className="section section--blanco" aria-labelledby="comparar-title">
        <div className="container">
          <header className="section__header">
            <h2 id="comparar-title">Compare los planes</h2>
            <p className="section__subtitle">Todo lo que incluye cada plan, función por función.</p>
          </header>
          <ul className="legend">
            {matrixLegend.map((l) => <li key={l.status}>{l.status === "hoy" ? <Icon name="check" size={16} /> : <Badge status={l.status} />} {l.status === "hoy" ? l.label : null}</li>)}
          </ul>
          <div className="matrix-wrap" tabIndex={0} role="region" aria-label="Tabla comparativa de planes">
            <table className="matrix">
              <thead>
                <tr><th scope="col">Función</th>{plans.map((p) => <th key={p.id} scope="col">{p.name}</th>)}</tr>
              </thead>
              <tbody>
                {matrix.map((row) => (
                  <Fragment key={row.label}>
                    {row.group && <tr className="matrix__group"><th colSpan={5} scope="colgroup">{row.group}</th></tr>}
                    <tr>
                      <th scope="row">{row.label}</th>
                      {row.cells.map((c, i) => <td key={i}><CellView cell={c} /></td>)}
                    </tr>
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section section--marfil" aria-labelledby="servicios-title">
        <div className="container">
          <header className="section__header">
            <h2 id="servicios-title">Servicios adicionales</h2>
            <p className="section__subtitle">Para poner en marcha la plataforma y completar los datos de campo.</p>
          </header>
          <ul className="grid grid--3">
            {services.map((s) => (
              <li key={s.name} className="card card--plain">
                <h3>{s.name} <Badge status={s.status} /></h3>
                <p className="service__price">{s.price}</p>
                <p>{s.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--blanco" aria-labelledby="mercado-title">
        <div className="container">
          <header className="section__header">
            <p className="eyebrow">Comparación de mercado</p>
            <h2 id="mercado-title">Terra Link frente a otras soluciones EUDR</h2>
            <p className="section__subtitle">{versusSummary.text}</p>
          </header>
          <ul className="legend">
            {versusLegend.map((l) => <li key={l.cell}><VsView cell={l.cell} /> {l.label}</li>)}
          </ul>
          <div className="matrix-wrap" tabIndex={0} role="region" aria-label="Comparación con otros tipos de solución">
            <table className="matrix matrix--versus">
              <thead>
                <tr><th scope="col">Capacidad</th>{versusColumns.map((c, i) => <th key={c} scope="col" className={i === 0 ? "matrix__ours-col" : undefined}>{c}</th>)}</tr>
              </thead>
              <tbody>
                {versus.map((row) => (
                  <Fragment key={row.label}>
                    {row.group && <tr className="matrix__group"><th colSpan={6} scope="colgroup">{row.group}</th></tr>}
                    <tr>
                      <th scope="row">{row.label}</th>
                      {row.cells.map((c, i) => <td key={i} className={i === 0 ? "matrix__ours-col" : undefined}><VsView cell={c} /></td>)}
                    </tr>
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
          <p className="matrix__note">{versusSummary.note}</p>
          <h3 className="why__title">{versusSummary.title}</h3>
          <ul className="grid grid--2 why">
            {why.map((w) => (
              <li key={w.title} className="card card--plain">
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--marfil" aria-labelledby="faq-precios-title">
        <div className="container faq-wrap">
          <header className="section__header"><h2 id="faq-precios-title">Preguntas sobre precios</h2></header>
          <Faq items={pricingFaq} section="precios_faq" />
        </div>
      </section>

      <section className="section section--operacion final-cta" aria-labelledby="precios-final-title">
        <div className="container final-cta__inner">
          <h2 id="precios-final-title">¿Qué plan le corresponde?</h2>
          <p className="section__subtitle">Cuéntenos cuántos productores y parcelas maneja y le recomendamos el plan o el piloto adecuado.</p>
          <div className="cta-row cta-row--center">
            <CtaLink href="/demo" ctaId="pricing_final_demo" section="precios_final" event="DEMO_CTA_CLICKED" variant="inverse">Solicitar una demostración</CtaLink>
            <CtaLink href="/diagnostico" ctaId="pricing_final_diagnosis" section="precios_final" event="DIAGNOSIS_CTA_CLICKED" variant="outline-inverse">Evaluar mi trazabilidad</CtaLink>
          </div>
        </div>
      </section>
    </>
  );
}
