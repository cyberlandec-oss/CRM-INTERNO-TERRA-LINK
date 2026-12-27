import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CAMPANAS, canalDe, heroPara } from "@/campanas";
import { LandingView } from "@/components/LandingView";

type Props = { params: Promise<{ campana: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(CAMPANAS).map((campana) => ({ campana }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = CAMPANAS[(await params).campana];
  if (!c) return {};
  return {
    title: c.meta.title,
    description: c.meta.description,
    openGraph: { title: c.meta.title, description: c.meta.description, type: "website", locale: "es_EC", images: [{ url: "/marca/og-terra-link-1200x630.jpg", width: 1200, height: 630 }] },
  };
}

export default async function CampanaPage({ params, searchParams }: Props) {
  const c = CAMPANAS[(await params).campana];
  if (!c) notFound();
  const sp = await searchParams;
  const source = typeof sp.utm_source === "string" ? sp.utm_source : undefined;
  const canal = canalDe(source);
  return <LandingView c={c} hero={heroPara(c, canal)} canal={canal} />;
}
