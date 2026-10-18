"use client";

import { useState } from "react";
import type { HomeContent } from "@/lib/marketing/types";
import { track } from "@/lib/analytics/track";

type Direction = "backward" | "forward";

/** S08 — Trazabilidad E2E (H01-T013). Conmutador hacia atrás / hacia adelante con alternativa textual. */
export function TraceabilityFlow({ content }: { content: HomeContent["traceability"] }) {
  const [direction, setDirection] = useState<Direction>("backward");
  const state = content.states[direction];
  const nodes = direction === "backward" ? [...content.nodes].reverse() : content.nodes;

  const change = (next: Direction) => {
    setDirection(next);
    track("CTA_CLICKED", { section: "trazabilidad", cta_id: `trace_toggle_${next}` });
  };

  return (
    <section id="trazabilidad" aria-labelledby="trazabilidad-title" className="section section--marfil">
      <div className="container">
        <header className="section__header section__header--center">
          <h2 id="trazabilidad-title">{content.title}</h2>
          <p className="section__subtitle">{content.subtitle}</p>
        </header>

        <div className="toggle" role="group" aria-label="Dirección de la trazabilidad">
          {(["backward", "forward"] as Direction[]).map((key) => (
            <button key={key} type="button" aria-pressed={direction === key} className="toggle__button" onClick={() => change(key)}>
              {content.states[key].label}
              <small>{content.states[key].hint}</small>
            </button>
          ))}
        </div>

        <ol className={`trace trace--${direction}`} aria-label={state.title}>
          {nodes.map((node, index) => (
            <li key={node} className="trace__node" style={{ animationDelay: `${index * 60}ms` }}>
              <span className="trace__dot" aria-hidden="true" />
              {node}
            </li>
          ))}
        </ol>

        <div className="trace__explain" aria-live="polite">
          <h3>{state.title}</h3>
          <p>{state.text}</p>
          <p className="trace__example">
            <span className="tag">{content.exampleLabel}</span>
            <code>{state.example}</code>
          </p>
        </div>
      </div>
    </section>
  );
}
