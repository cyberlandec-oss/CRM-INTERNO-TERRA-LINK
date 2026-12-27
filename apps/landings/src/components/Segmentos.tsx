"use client";

import { useState } from "react";

type Item = { id: string; label: string; pitch: string; bullets: string[] };

/** Selector de tipo de organización: muestra en qué se enfoca la demostración (contenido de las soluciones del sitio). */
export function Segmentos({ items }: { items: Item[] }) {
  const [sel, setSel] = useState(items[0]?.id ?? "");
  const it = items.find((i) => i.id === sel) ?? items[0];
  return (
    <div className="lp-seg2">
      <div className="lp-seg2__tabs" role="tablist" aria-label="Tipo de organización">
        {items.map((i) => (
          <button key={i.id} type="button" role="tab" id={`tab-${i.id}`} aria-selected={i.id === sel} aria-controls="seg-panel" className="lp-seg2__tab" onClick={() => setSel(i.id)}>{i.label}</button>
        ))}
      </div>
      {it && (
        <div className="lp-seg2__panel" role="tabpanel" id="seg-panel" aria-labelledby={`tab-${it.id}`}>
          <p className="lp-seg2__pitch">{it.pitch}</p>
          <ul>{it.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
          <a className="lp-btn lp-btn--primary" href="#formulario">Quiero verlo en mi demostración <span aria-hidden>→</span></a>
        </div>
      )}
    </div>
  );
}
