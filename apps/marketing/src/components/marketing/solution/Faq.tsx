"use client";

import { track } from "@/lib/analytics/track";

/** Preguntas frecuentes con <details> nativo: accesible y funcional sin JS. */
export function Faq({ items, section, segmentId }: { items: { q: string; a: string }[]; section: string; segmentId?: string }) {
  return (
    <div className="faq">
      {items.map((item, index) => (
        <details
          key={item.q}
          className="faq__item"
          onToggle={(event) => {
            if ((event.currentTarget as HTMLDetailsElement).open) {
              track("FAQ_OPENED", { section, cta_id: `${section}_${index + 1}`, segment_id: segmentId });
            }
          }}
        >
          <summary>
            <span>{item.q}</span>
            <span className="faq__icon" aria-hidden="true" />
          </summary>
          <p>{item.a}</p>
        </details>
      ))}
    </div>
  );
}
