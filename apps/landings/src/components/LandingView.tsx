import { oferta, type Campana, type Canal, type Hero } from "@/campanas";
import { CadenaInteractiva } from "./CadenaInteractiva";
import { ConsentPreferencesButton } from "./ConsentBanner";
import { LeadForm } from "./LeadForm";
import { MiniChecklist } from "./MiniChecklist";
import { ProductoMock } from "./ProductoMock";
import { Segmentos } from "./Segmentos";
import { Reveal } from "./Reveal";
import { StickyCta } from "./StickyCta";
import { UrgencyBar } from "./UrgencyBar";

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

/** Las tres primeras páginas reales del PDF, apiladas como maqueta. */
function Mockup({ c }: { c: Campana }) {
  if (!c.recurso) return null;
  const [p1, p2, p3] = c.recurso.paginas;
  return (
    <div className="lp-mock" aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="lp-mock__p lp-mock__p--3" src={p3} alt="" width={794} height={1123} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="lp-mock__p lp-mock__p--2" src={p2} alt="" width={794} height={1123} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="lp-mock__p lp-mock__p--1" src={p1} alt="" width={794} height={1123} />
      <span className="lp-mock__badge">GRATIS<small>{c.recurso.detalle}</small></span>
    </div>
  );
}

/** Diseño común de las landings de campaña. Sin menú ni enlaces al sitio: una sola acción, el formulario. */
export function LandingView({ c, hero, canal }: { c: Campana; hero: Hero; canal: Canal }) {
  const cinta = [...c.cinta, ...c.cinta];
  const of = oferta(c);
  return (
    <>
      <UrgencyBar />
      <header className="lp-top">
        <div className="lp-wrap lp-top__in">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/terra-link-cabecera-blanco-40px@1x.png" srcSet="/marca/terra-link-cabecera-blanco-40px@1x.png 1x, /marca/terra-link-cabecera-blanco-40px@2x.png 2x" alt="Terra Link" height={28} className="lp-top__logo" />
          <span className="lp-top__tag">por AGRODEVEC</span>
          <a className="lp-top__cta" href="#formulario">{hero.cta}</a>
        </div>
      </header>

      <main>
        <section className="lp-hero" data-canal={canal}>
          <div className="lp-hero__bg" aria-hidden />
          <div className="lp-wrap lp-hero__grid">
            <div className="lp-hero__copy">
              <p className="lp-chip"><span className="lp-dot" aria-hidden />{hero.etiqueta}</p>
              <h1 className={hero.titulo.length > 48 ? "lp-h1--long" : undefined}><Titulo hero={hero} /></h1>
              <p className="lp-lead">{hero.bajada}</p>
              <div className={`lp-hero__row${c.recurso ? "" : " lp-hero__row--app"}`}>
                {c.recurso ? <Mockup c={c} /> : <ProductoMock />}
                <ul className="lp-ticks">
                  {c.cifras.slice(0, 3).map((s) => <li key={s.texto}><strong>{s.valor}</strong> {s.texto}</li>)}
                </ul>
              </div>
            </div>
            <div className="lp-hero__form" id="formulario">
              <LeadForm campana={c.slug} cta={hero.cta} oferta={of} garantias={c.garantias} privacidad={`${SITE}/privacidad`} />
            </div>
          </div>
        </section>

        <div className="lp-marquee" aria-hidden>
          <div className="lp-marquee__track">{cinta.map((t, i) => <span key={i}>{t}</span>)}</div>
        </div>

        <section className="lp-sec lp-risk">
          <div className="lp-wrap" data-reveal>
            <p className="lp-kicker lp-kicker--warn">{c.riesgo.kicker}</p>
            <h2 className="lp-h2">{c.riesgo.titulo}</h2>
            <p className="lp-sub">{c.riesgo.texto}</p>
            <div className={`lp-risk__grid lp-risk__grid--${c.riesgo.items.length}`}>
              {c.riesgo.items.map((r) => (
                <article key={r.titulo} className="lp-risk__card">
                  <strong className="lp-risk__v">{r.valor}</strong>
                  <h3>{r.titulo}</h3>
                  <p>{r.texto}</p>
                </article>
              ))}
            </div>
            <p className="lp-src">Fuente: {c.riesgo.fuente}</p>
          </div>
        </section>

        <section className="lp-sec">
          <div className="lp-wrap" data-reveal>
            <h2 className="lp-h2 lp-center">{c.comparacion.titulo}</h2>
            <div className="lp-vs">
              <div className="lp-vs__col lp-vs__col--sin">
                <h3>{c.comparacion.sin.titulo}</h3>
                <ul>{c.comparacion.sin.items.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
              <span className="lp-vs__mid" aria-hidden>VS</span>
              <div className="lp-vs__col lp-vs__col--con">
                <h3>{c.comparacion.con.titulo}</h3>
                <ul>{c.comparacion.con.items.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-sec lp-sec--dark">
          <div className="lp-wrap" data-reveal>
            <p className="lp-kicker lp-kicker--light">{c.interactivo.kicker}</p>
            <h2 className="lp-h2">{c.interactivo.titulo}</h2>
            <p className="lp-sub">{c.interactivo.subtitulo}</p>
            {c.interactivo.tipo === "quiz" ? <MiniChecklist bloques={c.interactivo.items} /> : c.interactivo.tipo === "segmentos" ? <Segmentos items={c.interactivo.items} /> : <CadenaInteractiva />}
          </div>
        </section>

        <section className="lp-sec">
          <div className="lp-wrap lp-inside" data-reveal>
            {c.recurso ? (
              <div className="lp-inside__pages" aria-hidden>
                {c.recurso.paginas.slice(1).map((p) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={p} src={p} alt="" width={794} height={1123} loading="lazy" />
                ))}
              </div>
            ) : (
              <ProductoMock grande />
            )}
            <div>
              <p className="lp-kicker">{of.titulo} · {of.detalle}</p>
              <h2 className="lp-h2">{c.dentro.titulo}</h2>
              <ul className="lp-inside__list">
                {c.dentro.items.map((d) => <li key={d.titulo}><strong>{d.titulo}</strong><span>{d.texto}</span></li>)}
              </ul>
              <a className="lp-btn lp-btn--primary lp-btn--lg" href="#formulario">{hero.cta} <span aria-hidden>→</span></a>
            </div>
          </div>
        </section>

        <section className="lp-stats" aria-label="En cifras">
          <div className="lp-wrap lp-stats__grid">
            {c.cifras.map((s) => <div key={s.texto} className="lp-stat"><strong>{s.valor}</strong><span>{s.texto}</span></div>)}
          </div>
        </section>

        <section className="lp-sec lp-sec--tint">
          <div className="lp-wrap lp-split" data-reveal>
            <div>
              <h2 className="lp-h2">{c.pasos.titulo}</h2>
              <ol className="lp-steps">{c.pasos.items.map((p) => <li key={p.titulo}><strong>{p.titulo}</strong><span>{p.texto}</span></li>)}</ol>
              <p className="lp-made">Hecho en Quito por el equipo de Terra Link, para la cadena del cacao ecuatoriano.</p>
            </div>
            <div className="lp-faq">
              <h2 className="lp-h2">Preguntas frecuentes</h2>
              {c.faq.map((f) => (
                <details key={f.pregunta}>
                  <summary>{f.pregunta}</summary>
                  <p>{f.respuesta}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-final">
          <div className="lp-wrap lp-final__in" data-reveal>
            <h2>{c.cierre.titulo}</h2>
            <p>{c.cierre.texto}</p>
            <a className="lp-btn lp-btn--primary lp-btn--lg" href="#formulario">{c.cierre.cta} <span aria-hidden>→</span></a>
            <p className="lp-final__g">{c.garantias.join(" · ")}</p>
          </div>
        </section>
      </main>

      <footer className="lp-foot">
        <div className="lp-wrap">
          <p>{c.aviso}</p>
          <p>
            © {new Date().getFullYear()} AGRODEVEC · Terra Link
            {SITE ? <> · <a href={`${SITE}/privacidad`} target="_blank" rel="noopener">Privacidad</a> · <a href={`${SITE}/cookies`} target="_blank" rel="noopener">Cookies</a></> : null}
            {" · "}<ConsentPreferencesButton />
          </p>
        </div>
      </footer>
      <StickyCta label={hero.cta} />
      <Reveal />
    </>
  );
}
