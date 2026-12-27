import type { Campana, Canal, Hero } from "@/campanas";
import { LeadForm } from "./LeadForm";
import { MiniChecklist } from "./MiniChecklist";
import { StickyCta } from "./StickyCta";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "";

function Titulo({ hero }: { hero: Hero }) {
  const i = hero.titulo.indexOf(hero.resaltado);
  if (i < 0) return <>{hero.titulo}</>;
  return (
    <>
      {hero.titulo.slice(0, i)}
      <span className="lp-hl">{hero.resaltado}</span>
      {hero.titulo.slice(i + hero.resaltado.length)}
    </>
  );
}

/** Diseño común de las landings de campaña. Sin menú ni enlaces al sitio: una sola acción, el formulario. */
export function LandingView({ c, hero, canal }: { c: Campana; hero: Hero; canal: Canal }) {
  return (
    <>
      <header className="lp-top">
        <div className="lp-wrap lp-top__in">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/terra-link-cabecera-blanco-40px@1x.png" srcSet="/marca/terra-link-cabecera-blanco-40px@1x.png 1x, /marca/terra-link-cabecera-blanco-40px@2x.png 2x" alt="Terra Link" height={28} className="lp-top__logo" />
          <span className="lp-top__tag">por AGRODEVEC</span>
        </div>
      </header>

      <main>
        <section className="lp-hero" data-canal={canal}>
          <div className="lp-hero__bg" aria-hidden />
          <div className="lp-wrap lp-hero__grid">
            <div className="lp-hero__copy">
              <p className="lp-chip"><span className="lp-dot" aria-hidden />{hero.etiqueta}</p>
              <h1><Titulo hero={hero} /></h1>
              <p className="lp-lead">{hero.bajada}</p>
              <ul className="lp-ticks">
                <li>Gratis, en PDF</li>
                <li>Sí · Parcial · No: sin tecnicismos</li>
                <li>Prioridades claras al final</li>
              </ul>
              <div className="lp-doc" aria-hidden>
                <div className="lp-doc__head"><span>Checklist EUDR</span><b>32</b></div>
                {c.bloques.items.slice(0, 4).map((b, i) => (
                  <div className="lp-doc__row" key={b.letra} style={{ animationDelay: `${0.2 + i * 0.15}s` }}>
                    <span className="lp-doc__l">{b.letra}</span>
                    <span className="lp-doc__t">{b.titulo}</span>
                    <span className={`lp-doc__s lp-doc__s--${["si", "parcial", "no", "si"][i]}`}>{["Sí", "Parcial", "No", "Sí"][i]}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="lp-hero__form" id="formulario">
              <LeadForm campana={c.slug} cta={hero.cta} recurso={c.recurso.titulo} privacidad={`${SITE}/privacidad`} />
            </div>
          </div>
        </section>

        <section className="lp-stats" aria-label="El checklist en cifras">
          <div className="lp-wrap lp-stats__grid">
            {c.cifras.map((s) => (
              <div key={s.texto} className="lp-stat"><strong>{s.valor}</strong><span>{s.texto}</span></div>
            ))}
          </div>
        </section>

        <section className="lp-sec">
          <div className="lp-wrap">
            <h2 className="lp-h2">{c.dolor.titulo}</h2>
            <div className="lp-cards3">
              {c.dolor.items.map((d, i) => (
                <article key={d.titulo} className="lp-card">
                  <span className="lp-card__n">0{i + 1}</span>
                  <h3>{d.titulo}</h3>
                  <p>{d.texto}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-sec lp-sec--tint">
          <div className="lp-wrap">
            <p className="lp-kicker">Pruébelo aquí mismo</p>
            <h2 className="lp-h2">{c.bloques.titulo}</h2>
            <p className="lp-sub">{c.bloques.subtitulo}</p>
            <MiniChecklist bloques={c.bloques.items} />
          </div>
        </section>

        <section className="lp-sec">
          <div className="lp-wrap lp-split">
            <div>
              <h2 className="lp-h2">{c.paraQuien.titulo}</h2>
              <ul className="lp-pills">{c.paraQuien.perfiles.map((p) => <li key={p}>{p}</li>)}</ul>
            </div>
            <div>
              <h2 className="lp-h2">{c.pasos.titulo}</h2>
              <ol className="lp-steps">
                {c.pasos.items.map((p) => <li key={p.titulo}><strong>{p.titulo}</strong><span>{p.texto}</span></li>)}
              </ol>
            </div>
          </div>
        </section>

        <section className="lp-sec lp-sec--tint">
          <div className="lp-wrap lp-faq">
            <h2 className="lp-h2">Preguntas frecuentes</h2>
            {c.faq.map((f) => (
              <details key={f.pregunta}>
                <summary>{f.pregunta}</summary>
                <p>{f.respuesta}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="lp-final">
          <div className="lp-wrap lp-final__in">
            <h2>{c.cierre.titulo}</h2>
            <p>{c.cierre.texto}</p>
            <a className="lp-btn lp-btn--primary lp-btn--lg" href="#formulario">{c.cierre.cta}</a>
          </div>
        </section>
      </main>

      <footer className="lp-foot">
        <div className="lp-wrap">
          <p>{c.aviso}</p>
          <p>© {new Date().getFullYear()} AGRODEVEC · Terra Link{SITE ? <> · <a href={`${SITE}/privacidad`} target="_blank" rel="noopener">Privacidad</a></> : null}</p>
        </div>
      </footer>
      <StickyCta label={hero.cta} />
    </>
  );
}
