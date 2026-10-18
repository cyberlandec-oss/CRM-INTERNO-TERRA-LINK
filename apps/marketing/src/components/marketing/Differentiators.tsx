import type { HomeContent } from "@/lib/marketing/types";
import { Section } from "@/components/ui/Section";
import { Icon } from "@/components/ui/Icon";

/** Por qué Terra Link (fuente S3 §§18, 44–45: interoperable, offline, Ecuador-native, cacao-native, risk-driven, accesible). */
export function Differentiators({ content }: { content: HomeContent["differentiators"] }) {
  return (
    <Section id="por-que" tone="marfil" title={content.title} subtitle={content.subtitle}>
      <ul className="grid grid--3">
        {content.items.map((item) => (
          <li key={item.id} className="card card--flat">
            <span className="card__icon"><Icon name={item.icon} /></span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
