"use client";

import { useState } from "react";

/** Ejemplo ilustrativo de la guía (sección 4): EXP-0142 → L-0418 → 3 entregas → 2 parcelas. No son operaciones reales. */
const PASOS = [
  { tipo: "Embarque", cod: "EXP-0142", det: "550 kg · incluye el lote L-0418" },
  { tipo: "Lote", cod: "L-0418", det: "1 400 kg de entrada · −210 fermentación · −640 secado = 550 kg" },
  { tipo: "Entregas", cod: "E-1201 · E-1202 · E-1203", det: "620 + 480 + 300 = 1 400 kg" },
  { tipo: "Parcelas", cod: "PA-07 · PA-12", det: "Con geolocalización y evidencia vinculada" },
];

export function CadenaInteractiva() {
  const [n, setN] = useState(0);
  const listo = n >= PASOS.length;
  const run = () => {
    setN(0);
    PASOS.forEach((_, i) => setTimeout(() => setN(i + 1), 450 * (i + 1)));
  };
  return (
    <div className="lp-chain">
      <ol className="lp-chain__list">
        {PASOS.map((p, i) => (
          <li key={p.tipo} className={`lp-chain__step${n > i ? " is-on" : ""}`}>
            <span className="lp-chain__n" aria-hidden>{i + 1}</span>
            <div><small>{p.tipo}</small><strong>{p.cod}</strong><span>{p.det}</span></div>
          </li>
        ))}
      </ol>
      <aside className="lp-chain__res" aria-live="polite">
        <p className="lp-chain__big">{listo ? "Cadena reconstruida" : n > 0 ? "Siguiendo el origen…" : "¿Puede su equipo hacer esto?"}</p>
        <p>{listo ? "Cada kilo explicado, del embarque a la parcela. La guía le muestra cómo lograrlo con sus propios datos." : "Toque el botón y siga un embarque hacia atrás, eslabón por eslabón."}</p>
        <button type="button" className="lp-btn lp-btn--primary lp-btn--block" onClick={run}>{listo ? "Repetir" : "Reconstruir el embarque"}</button>
        {listo && <a className="lp-btn lp-btn--ghost-light lp-btn--block" href="#formulario">Quiero lograrlo con mis datos</a>}
        <p className="lp-form__small">Ejemplo ilustrativo de la guía; cifras de ejemplo.</p>
      </aside>
    </div>
  );
}
