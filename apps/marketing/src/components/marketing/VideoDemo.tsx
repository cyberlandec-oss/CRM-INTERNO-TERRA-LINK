"use client";

import { useState } from "react";
import { CAPITULOS, VIDEO_DEMO_EMBED, mmss } from "@/content/marketing/video-demo";

/** Demostración completa en video (YouTube sin cookies) con capítulos que saltan al minuto de cada rol. */
export function VideoDemo() {
  const [inicio, setInicio] = useState<number | null>(null);
  const src = `${VIDEO_DEMO_EMBED}${inicio !== null ? `&start=${inicio}&autoplay=1` : ""}`;
  return (
    <section className="video-demo" aria-labelledby="video-demo-title">
      <h2 id="video-demo-title">La demostración completa de Terra Link</h2>
      <p>Mientras agendamos su sesión en vivo, recorra con calma, rol por rol y paso a paso (unos 48 minutos), el camino real de un lote de cacao: del productor y sus documentos hasta el expediente de debida diligencia, el comprador europeo y el pasaporte de origen con código QR.</p>
      <div className="video-demo__player">
        <iframe key={src} src={src} title="Demostración completa de Terra Link" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
      </div>
      <details className="video-demo__caps">
        <summary>Capítulos ({CAPITULOS.length})</summary>
        <ol>
          {CAPITULOS.map((c) => (
            <li key={c.t}>
              <button type="button" onClick={() => setInicio(c.t)}><span className="video-demo__t">{mmss(c.t)}</span> {c.titulo}</button>
            </li>
          ))}
        </ol>
      </details>
      <p className="field__hint">Grabado sobre una organización de demostración con datos y documentos ficticios. Terra Link prepara la evidencia y el expediente; no certifica conformidad EUDR ni presenta la declaración de diligencia debida (DDS).</p>
    </section>
  );
}
