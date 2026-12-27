import type { Metadata } from "next";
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
import { SOCIAL } from "@/lib/contact/social";
import { OFFICE } from "@/lib/contact/office";

export const metadata: Metadata = {
  title: { absolute: home.meta.title },
  description: home.meta.description,
  alternates: { canonical: "/" },
  openGraph: { title: home.meta.ogTitle, description: home.meta.ogDescription, url: "/" },
  twitter: { card: "summary_large_image", title: home.meta.ogTitle, description: home.meta.ogDescription },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: site.name,
      url: site.url,
      areaServed: "EC",
      sameAs: SOCIAL.map((s) => s.href),
      telephone: OFFICE.phoneE164,
      address: { "@type": "PostalAddress", streetAddress: OFFICE.street, addressLocality: OFFICE.city, addressRegion: OFFICE.region, addressCountry: OFFICE.countryCode },
      contactPoint: { "@type": "ContactPoint", telephone: OFFICE.phoneE164, contactType: "sales", areaServed: "EC", availableLanguage: ["es"] },
    },
    {
      "@type": "SoftwareApplication",
      name: site.platformName,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      description: home.meta.description,
      publisher: { "@type": "Organization", name: site.name },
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
