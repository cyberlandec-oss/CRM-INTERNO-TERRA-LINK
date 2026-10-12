import type { HomeContent } from "@/lib/marketing/types";
import { Section } from "@/components/ui/Section";
import { Icon } from "@/components/ui/Icon";
/** Resumen del enfoque comercial de AG TECH EC. */
export function SolutionOverview({ content }: { content: HomeContent["solution"] }) {
  return (
    <Section id="solucion" tone="marfil" align="center" title={content.title} subtitle={content.subtitle}>
      <p className="eyebrow">{content.eyebrow}</p>
      <ol className="flow">
        {content.flow.map((step) => (
          <li key={step.id} className={`flow__step ${step.crossCutting ? "flow__step--cross" : ""}`}>
            <span className="flow__icon"><Icon name={step.icon} /></span>
            <strong>{step.label}</strong>
            <small>{step.hint}</small>
          </li>
        ))}
      </ol>
    </Section>
  );
}
