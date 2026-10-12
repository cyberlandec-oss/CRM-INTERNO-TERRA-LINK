import type { AnalyticsEventName } from "@/lib/analytics/events";
import type { IconName } from "@/components/ui/Icon";

export type Cta = {
  id: string;
  label: string;
  href: string;
  variant: "primary" | "secondary" | "link";
  event: AnalyticsEventName;
};

export type Card = {
  id: string;
  title: string;
  description: string;
  icon: IconName;
  href?: string;
  linkLabel?: string;
  analyticsEvent?: AnalyticsEventName;
};

export type FlowStep = { id: string; label: string; hint: string; icon: IconName; crossCutting?: boolean };

export type Step = { step: string; title: string; description: string };

export type SegmentId = "small-business" | "growing-teams" | "enterprise" | "other";

export type Segment = {
  id: SegmentId;
  label: string;
  pitch: string;
  bullets: string[];
  cta: Cta;
};

export type Resource = Card & { tag: string; cta: Cta };

export type HomeContent = {
  meta: { title: string; description: string; ogTitle: string; ogDescription: string };
  hero: { eyebrow: string; title: string; subtitle: string; primary: Cta; secondary: Cta; trustLine: string; visualAlt: string };
  problems: { title: string; intro: string; linkLabel: string; items: Card[] };
  solution: { eyebrow: string; title: string; subtitle: string; flow: FlowStep[] };
  howItWorks: { title: string; subtitle: string; steps: Step[]; cta: Cta };
  capabilities: { title: string; subtitle: string; items: Card[] };
  segments: { title: string; subtitle: string; items: Segment[] };
  integrations: { title: string; intro: string; items: { id: string; text: string; icon: IconName }[]; cta: Cta };
  resources: { title: string; subtitle: string; items: Resource[]; all: Cta };
  finalCta: { title: string; subtitle: string; primary: Cta; secondary: Cta; microcopy: string };
};
