import type { HomeContent } from "@/lib/marketing/types";
import { Section } from "@/components/ui/Section";
import { Icon } from "@/components/ui/Icon";
import { TerraLinkLockupPlaceholder } from "@/components/ui/BrandMarks";

/** S04 — Solución (H01-T008). Vista conceptual sin interacción; validada contra el modelo (REPO-AUDIT §4). */
export function SolutionOverview({ content }: { content: HomeContent["solution"] }) {
  return (
    <Section id="solucion" tone="marfil" align="center" title={content.title} subtitle={content.subtitle}>
      <div className="solution__brand">
        <TerraLinkLockupPlaceholder />
        <span>{content.eyebrow.split("·")[1]?.trim()}</span>
      </div>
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
