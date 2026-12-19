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

export type SegmentId = "exportadores" | "cooperativas" | "compradores" | "enterprise";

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
  whatsNew: {
    eyebrow: string; title: string; subtitle: string; itemIds: string[];
    download: { title: string; text: string; label: string; href: string; fileName: string; meta: string; checksum: string; more: Cta; note: string };
  };
  hero: { announcement?: { text: string; href: string }; eyebrow: string; title: string; subtitle: string; primary: Cta; secondary: Cta; trustLine: string; visualAlt: string };
  problems: { title: string; intro: string; linkLabel: string; items: Card[] };
  solution: { eyebrow: string; title: string; subtitle: string; flow: FlowStep[] };
  howItWorks: { title: string; subtitle: string; steps: Step[]; cta: Cta };
  capabilities: { title: string; subtitle: string; items: Card[] };
  segments: { title: string; subtitle: string; items: Segment[] };
  traceability: {
    title: string;
    subtitle: string;
    nodes: string[];
    states: Record<"backward" | "forward", { label: string; hint: string; title: string; text: string; example: string }>;
    exampleLabel: string;
  };
  eudr: { eyebrow: string; title: string; intro: string; items: Card[]; lifecycle?: { label: string; hint: string }[]; lifecycleNote?: string; cta: Cta; disclaimer: string };
  roles: { eyebrow: string; title: string; subtitle: string; groups: { id: string; label: string; icon: IconName; roles: { name: string; does: string }[] }[]; note: string };
  buyer: {
    eyebrow: string; title: string; subtitle: string;
    lot: { code: string; caption: string; rows: { label: string; value: string; tone?: "ok" | "info" | "warn" }[]; actions: string[] };
    points: string[]; cta: Cta; disclaimer: string;
  };
  differentiators: { title: string; subtitle: string; items: Card[] };
  integrations: { title: string; intro: string; items: { id: string; text: string; icon: IconName }[]; cta: Cta };
  resources: { title: string; subtitle: string; items: Resource[]; all: Cta };
  finalCta: { title: string; subtitle: string; primary: Cta; secondary: Cta; microcopy: string };
};
