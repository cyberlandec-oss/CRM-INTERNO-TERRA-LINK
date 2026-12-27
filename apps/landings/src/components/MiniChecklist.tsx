"use client";

import { useState } from "react";

type Bloque = { letra: string; titulo: string; puntos: number; ejemplo: string };
type Resp = "si" | "parcial" | "no";
const OPC: { v: Resp; label: string }[] = [{ v: "si", label: "Sí" }, { v: "parcial", label: "Parcial" }, { v: "no", label: "No" }];

/**
 * Prueba rápida: un punto real de cada bloque. Todo ocurre en el navegador (no se envía ni se guarda nada).
 * Engancha y lleva al formulario para ver los 32 puntos completos.
 */
export function MiniChecklist({ bloques }: { bloques: Bloque[] }) {
  const [r, setR] = useState<Record<string, Resp>>({});
  const answered = Object.keys(r).length;
  const score = Object.values(r).reduce((s, v) => s + (v === "si" ? 2 : v === "parcial" ? 1 : 0), 0);
  const pct = answered ? Math.round((score / (answered * 2)) * 100) : 0;
  const done = answered === bloques.length;
  const msg = !answered
    ? "Responda los 8 puntos: un ejemplo real de cada bloque."
    : !done
      ? `${answered} de ${bloques.length} respondidos`
      : pct >= 80
        ? "Buen punto de partida. El checklist completo le muestra qué falta para demostrarlo todo."
        : pct >= 45
          ? "Tiene una base, pero hay vacíos que su comprador va a notar. Vea los 32 puntos para priorizar."
          : "Hay trabajo por delante, y es mejor saberlo hoy. El checklist completo le dice por dónde empezar.";

  return (
    <div className="lp-quiz">
      <ol className="lp-quiz__list">
        {bloques.map((b) => (
          <li key={b.letra} className={`lp-quiz__item${r[b.letra] ? " is-set" : ""}`}>
            <span className="lp-quiz__l" aria-hidden>{b.letra}</span>
            <div className="lp-quiz__txt">
              <small>{b.titulo} · {b.puntos} {b.puntos === 1 ? "punto" : "puntos"}</small>
              <p id={`q-${b.letra}`}>{b.ejemplo}</p>
            </div>
            <div className="lp-seg" role="radiogroup" aria-labelledby={`q-${b.letra}`}>
              {OPC.map((o) => (
                <button key={o.v} type="button" role="radio" aria-checked={r[b.letra] === o.v} className={`lp-seg__b lp-seg__b--${o.v}`} onClick={() => setR((x) => ({ ...x, [b.letra]: o.v }))}>{o.label}</button>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <aside className="lp-quiz__res" aria-live="polite">
        <div className="lp-ring" style={{ "--p": done ? pct : 0 } as React.CSSProperties}>
          <span>{done ? `${pct}%` : `${answered}/${bloques.length}`}</span>
        </div>
        <p className="lp-quiz__msg">{msg}</p>
        <a className="lp-btn lp-btn--primary lp-btn--block" href="#formulario">Ver los 32 puntos</a>
        <p className="lp-form__small">Resultado orientativo de 8 de los 32 puntos. No se guarda ni se envía.</p>
      </aside>
    </div>
  );
}
