"use client";

import { useEffect, useRef, useState } from "react";
import { mmss, type Capitulo, type Fuente } from "@/campanas/video-demo";

/** Aviso al llegar desde la confirmación del correo: la solicitud ya está registrada en el CRM. */
export function AvisoConfirmado() {
  return (
    <div className="lp-vd__correo" role="status">
      <strong>✓ Correo confirmado: su solicitud de demostración está registrada.</strong>{" "}
      <span>Un especialista le escribirá en horario laboral para agendar la sesión en vivo de 30 minutos. Mientras tanto, recorra aquí la demostración completa.</span>
    </div>
  );
}

/** Reproductor (YouTube/Vimeo no listado o MP4) y capítulos que saltan al minuto de cada rol. */
export function Reproductor({ fuente, capitulos }: { fuente: Fuente; capitulos: Capitulo[] }) {
  const video = useRef<HTMLVideoElement>(null);
  const [inicio, setInicio] = useState<number | null>(null);
  const [actual, setActual] = useState(0);

  function ir(t: number) {
    if (fuente?.tipo === "mp4" && video.current) {
      video.current.currentTime = t;
      void video.current.play().catch(() => undefined);
    } else setInicio(t);
    document.getElementById("reproductor")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  const src =
    fuente?.tipo === "youtube"
      ? `${fuente.embed}${inicio !== null ? `&start=${Math.floor(inicio)}&autoplay=1` : ""}`
      : fuente?.tipo === "vimeo"
        ? `${fuente.embed}${inicio !== null ? `&autoplay=1#t=${Math.floor(inicio)}s` : ""}`
        : "";
  const activo = capitulos.reduce((a, c, i) => (actual >= c.t ? i : a), 0);

  return (
    <div className="lp-vd__player-wrap">
      <div className="lp-vd__player" id="reproductor">
        {fuente?.tipo === "mp4" ? (
          <video ref={video} src={fuente.src} controls preload="metadata" playsInline poster="/marca/video-demo-portada.jpg" onTimeUpdate={(e) => setActual(e.currentTarget.currentTime)}>
            Su navegador no reproduce este video.
          </video>
        ) : fuente ? (
          <iframe key={src} src={src} title="Demostración completa de Terra Link" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        ) : (
          <div className="lp-vd__pronto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/marca/video-demo-portada.jpg" alt="" />
            <p>El video se está publicando. Mientras tanto, revise los capítulos: su especialista los recorrerá con usted en la sesión en vivo.</p>
          </div>
        )}
      </div>
      {capitulos.length > 0 && (
        <nav className="lp-vd__caps" id="capitulos" aria-label="Capítulos del video">
          <h2>Capítulos</h2>
          <ol>
            {capitulos.map((c, i) => (
              <li key={c.t}>
                <button type="button" onClick={() => ir(c.t)} aria-current={fuente?.tipo === "mp4" && i === activo ? "true" : undefined} disabled={!fuente}>
                  <span className="lp-vd__t">{mmss(c.t)}</span>
                  <span><strong>{c.titulo}</strong><small>{c.detalle}</small></span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </div>
  );
}
