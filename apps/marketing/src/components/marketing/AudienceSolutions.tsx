"use client";

import { useEffect, useRef, useState } from "react";
import type { HomeContent, SegmentId } from "@/lib/marketing/types";
import { CtaLink } from "@/components/ui/CtaLink";
import { Icon } from "@/components/ui/Icon";
import { track } from "@/lib/analytics/track";

/**
 * S07 — Por tipo de organización (H01-T011). Patrón WAI-ARIA Tabs en desktop;
 * en móvil los paneles se apilan (CSS). Sin JS, todos los paneles quedan visibles.
 */
export function AudienceSolutions({ content }: { content: HomeContent["segments"] }) {
  const [active, setActive] = useState<SegmentId>(content.items[0].id);
  const [hydrated, setHydrated] = useState(false);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Activa el modo tabs solo cuando hay JS (sin JS, todos los paneles visibles)
  useEffect(() => setHydrated(true), []);

  const select = (id: SegmentId, focus = false) => {
    setActive(id);
    track("SOLUTION_SELECTED", { section: "soluciones", cta_id: `segment_tab_${id}`, segment_id: id });
    if (focus) tabRefs.current[id]?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const items = content.items;
    let next = -1;
    if (event.key === "ArrowRight") next = (index + 1) % items.length;
    if (event.key === "ArrowLeft") next = (index - 1 + items.length) % items.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = items.length - 1;
    if (next >= 0) {
      event.preventDefault();
      select(items[next].id, true);
    }
  };

  return (
    <section id="soluciones" aria-labelledby="soluciones-title" className="section section--blanco">
      <div className="container">
        <header className="section__header">
          <h2 id="soluciones-title">{content.title}</h2>
          <p className="section__subtitle">{content.subtitle}</p>
        </header>

        <div className={`segments ${hydrated ? "segments--tabs" : ""}`}>
          <div role="tablist" aria-label="Tipo de organización" className="segments__tablist">
            {content.items.map((segment, index) => (
              <button
                key={segment.id}
                ref={(node) => { tabRefs.current[segment.id] = node; }}
                role="tab"
                type="button"
                id={`tab-${segment.id}`}
                aria-selected={active === segment.id}
                aria-controls={`panel-${segment.id}`}
                tabIndex={active === segment.id ? 0 : -1}
                className="segments__tab"
                onClick={() => select(segment.id)}
                onKeyDown={(event) => onKeyDown(event, index)}
              >
                {segment.label}
              </button>
            ))}
          </div>

          {content.items.map((segment) => (
            <div
              key={segment.id}
              role="tabpanel"
              id={`panel-${segment.id}`}
              aria-labelledby={`tab-${segment.id}`}
              className="segments__panel"
              hidden={hydrated && active !== segment.id}
              tabIndex={0}
            >
              <p className="segments__label">{segment.label}</p>
              <h3>{segment.pitch}</h3>
              <ul className="checklist">
                {segment.bullets.map((bullet) => (
                  <li key={bullet}><Icon name="check" size={20} />{bullet}</li>
                ))}
              </ul>
              <CtaLink href={segment.cta.href} ctaId={segment.cta.id} section="soluciones" event="CTA_CLICKED" segmentId={segment.id}>
                {segment.cta.label}
              </CtaLink>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
