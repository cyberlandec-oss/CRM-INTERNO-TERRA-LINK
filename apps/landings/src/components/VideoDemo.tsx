"use client";

import { useEffect, useRef, useState } from "react";
import { PENDIENTE_KEY, mmss, type Capitulo, type Fuente, type Pendiente } from "@/campanas/video-demo";

/** «Revise su correo»: la solicitud de demostración sigue pendiente hasta que la persona abra el enlace. */
export function AvisoCorreo() {
  const [p, setP] = useState<Pendiente | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(PENDIENTE_KEY);
      if (raw) setP(JSON.parse(raw) as Pendiente);
    } catch {
      /* sin almacenamiento: no hay aviso */
    }
  }, []);
  if (!p) return null;
  async function reenviar() {
    setMsg("Enviando…");
    const res = await fetch("/api/reenviar", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pendingId: p!.pendingId }) }).catch(() => null);
    const b = (await res?.json().catch(() => ({}))) as { ok?: boolean; waitSeconds?: number } | undefined;
    setMsg(b?.ok ? "Listo: le enviamos un correo nuevo." : b?.waitSeconds ? `Espere ${b.waitSeconds} s para pedir otro.` : "No se pudo reenviar ahora. Inténtelo más tarde.");
  }
  return (
    <div className="lp-vd__correo" role="status">
      <strong>Último paso: confirme su correo.</strong>{" "}
      <span>Enviamos un enlace a <b>{p.email}</b>. Ábralo para registrar su solicitud; después un especialista le escribe para agendarla. Revise también la carpeta de no deseado.</span>
      <span className="lp-vd__correo-acc">
        {p.pendingId && <button type="button" className="lp-vd__link" onClick={reenviar}>Reenviar el correo</button>}
        {p.testLink && <a className="lp-vd__link" href={p.testLink}>Modo prueba: abrir el enlace</a>}
        {msg && <span>{msg}</span>}
      </span>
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
