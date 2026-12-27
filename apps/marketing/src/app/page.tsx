import type { Metadata } from "next";
import { OG_IMAGE, ORG_ID, pageMetadata } from "@/lib/seo";
import { home } from "@/content/marketing/home";
import { site } from "@/content/marketing/site";
import { Hero } from "@/components/marketing/Hero";
import { WhatsNew } from "@/components/marketing/WhatsNew";
import { ProblemSection } from "@/components/marketing/ProblemSection";
import { SolutionOverview } from "@/components/marketing/SolutionOverview";
import { HowItWorks } from "@/components/marketing/HowItWorks";
import { Capabilities } from "@/components/marketing/Capabilities";
import { AudienceSolutions } from "@/components/marketing/AudienceSolutions";
import { TraceabilityFlow } from "@/components/marketing/TraceabilityFlow";
import { EudrSection } from "@/components/marketing/EudrSection";
import { IntegrationsSection } from "@/components/marketing/IntegrationsSection";
import { ResourcesSection } from "@/components/marketing/ResourcesSection";
import { RolesSection } from "@/components/marketing/RolesSection";
import { BuyerSection } from "@/components/marketing/BuyerSection";
import { Differentiators } from "@/components/marketing/Differentiators";
import { FinalCta } from "@/components/marketing/FinalCta";
import { BlogSection } from "@/components/marketing/BlogSection";
import { PageViewEvent } from "@/components/marketing/PageTracker";

export const metadata: Metadata = pageMetadata({ title: home.meta.title, description: home.meta.description, path: "/", ogTitle: home.meta.ogTitle, ogDescription: home.meta.ogDescription });

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: site.platformName,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      description: home.meta.description,
      url: site.url,
      image: `${site.url}${OG_IMAGE.url}`,
      inLanguage: "es",
      // Precio desde el plan Inicial publicado en /precios (USD por mes).
      offers: { "@type": "Offer", price: "299", priceCurrency: "USD", url: `${site.url}/precios` },
      publisher: { "@id": ORG_ID },
    },
  ],
};

/** H01 — Home AGRODEVEC. Orden y contenido según H01-WIREFRAME y H01-COPY. */
export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageViewEvent event="HOME_VIEWED" section="home" />
      <Hero content={home.hero} />
      <WhatsNew content={home.whatsNew} differentiators={home.differentiators} />
      <ProblemSection content={home.problems} />
      <SolutionOverview content={home.solution} />
      <HowItWorks content={home.howItWorks} />
      <Capabilities content={home.capabilities} />
      <AudienceSolutions content={home.segments} />
      <RolesSection content={home.roles} />
      <TraceabilityFlow content={home.traceability} />
      <EudrSection content={home.eudr} />
      <BuyerSection content={home.buyer} />
      <Differentiators content={home.differentiators} />
      <IntegrationsSection content={home.integrations} />
      <ResourcesSection content={home.resources} />
      <BlogSection />
      <FinalCta content={home.finalCta} />
    </>
  );
}
