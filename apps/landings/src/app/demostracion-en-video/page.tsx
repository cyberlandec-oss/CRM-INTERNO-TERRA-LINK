import type { Metadata } from "next";
import { ConsentPreferencesButton } from "@/components/ConsentBanner";
import { Reveal } from "@/components/Reveal";
import { AvisoConfirmado, Reproductor } from "@/components/VideoDemo";
import { CAPITULOS, VIDEO, fuenteVideo } from "@/campanas/video-demo";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "";

export const metadata: Metadata = {
  title: "Demostración completa en video · Terra Link",
  description: VIDEO.bajada,
};

const VENTAJAS = [
  { titulo: "Campo sin señal", texto: "El productor ubica su parcela con GPS y registra entregas sin conexión; se sincronizan solas y el servidor las valida." },
  { titulo: "Documentos que exige la debida diligencia", texto: "Cédula, RUC o RISE, título de propiedad, registro ambiental, uso del suelo, cumplimiento laboral y no afectación a territorios, revisados por otra persona." },
  { titulo: "Análisis satelital real", texto: "Cada parcela se analiza con datos de proveedores reconocidos; si la cobertura no alcanza, el sistema lo dice y no deja avanzar." },
  { titulo: "Compuertas que no se saltan", texto: "Riesgo, legalidad, calidad y existencias se verifican antes de preparar el expediente. Sin evidencia, el lote queda bloqueado." },
  { titulo: "Pasaporte de origen con código QR", texto: "Aprobado por la organización y por el comprador; el consumidor final ve el origen sin datos personales ni coordenadas." },
  { titulo: "Asistente de IA por conector MCP", texto: "Pregunte en lenguaje natural qué le falta a un lote o cómo va su organización, con permisos de solo lectura y datos minimizados." },
];

/** Se abre al confirmar el correo de la solicitud de demostración: el video completo mientras agendamos la sesión en vivo. */
export default async function VideoDemoPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const confirmado = (await searchParams).confirmado === "1";
  const fuente = fuenteVideo();
  return (
    <>
      <header className="lp-top">
        <div className="lp-wrap lp-top__in">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/terra-link-cabecera-blanco-40px@1x.png" srcSet="/marca/terra-link-cabecera-blanco-40px@1x.png 1x, /marca/terra-link-cabecera-blanco-40px@2x.png 2x" alt="Terra Link" height={26} className="lp-top__logo" />
          <span className="lp-top__tag">por AGRODEVEC</span>
          <a className="lp-top__cta" href="#capitulos">Ver capítulos</a>
        </div>
      </header>

      <main>
        <section className="lp-hero lp-vd">
          <div className="lp-hero__bg" aria-hidden />
          <div className="lp-wrap lp-vd__in">
            {confirmado && <AvisoConfirmado />}
            <p className="lp-chip"><span className="lp-dot" aria-hidden />Demostración guiada · video completo</p>
            <h1 className="lp-h1--long">{VIDEO.titulo}</h1>
            <p className="lp-lead">{VIDEO.bajada}</p>
            <Reproductor fuente={fuente} capitulos={CAPITULOS} />
            <p className="lp-vd__aviso">{VIDEO.aviso}</p>
          </div>
        </section>

        <section className="lp-sec lp-sec--tint">
          <div className="lp-wrap" data-reveal>
            <p className="lp-kicker">Por qué Terra Link</p>
            <h2 className="lp-h2">Lo que verá en el video y casi ninguna plataforma reúne</h2>
            <div className="lp-vd__grid">
              {VENTAJAS.map((v) => (
                <article key={v.titulo} className="lp-vd__card">
                  <h3>{v.titulo}</h3>
                  <p>{v.texto}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-final">
          <div className="lp-wrap lp-final__in" data-reveal>
            <h2>Su sesión en vivo, con su propio caso</h2>
            <p>Un especialista le escribirá en horario laboral para agendar 30 minutos. Anote las preguntas que le deje el video: las revisamos con sus productores, sus parcelas y su comprador.</p>
            {SITE && <a className="lp-btn lp-btn--primary lp-btn--lg" href={`${SITE}/diagnostico?objetivo=demo`}>Completar la evaluación previa (6 min) <span aria-hidden>→</span></a>}
            <p className="lp-final__g">Sin costo · Sin compromiso · Datos de ejemplo o de su operación</p>
          </div>
        </section>
      </main>

      <footer className="lp-foot">
        <div className="lp-wrap">
          <p>{VIDEO.aviso}</p>
          <p>
            © {new Date().getFullYear()} AGRODEVEC · Terra Link
            {SITE ? <> · <a href={`${SITE}/privacidad`} target="_blank" rel="noopener">Privacidad</a> · <a href={`${SITE}/cookies`} target="_blank" rel="noopener">Cookies</a></> : null}
            {" · "}<ConsentPreferencesButton />
          </p>
        </div>
      </footer>
      <Reveal />
    </>
  );
}
