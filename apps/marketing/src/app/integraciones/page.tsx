import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { InfoPageView } from "@/components/marketing/InfoPageView";
import { infoPages } from "@/content/marketing/pages";
import { site } from "@/content/marketing/site";

const page = infoPages.integraciones;

export const metadata: Metadata = pageMetadata({ title: page.meta.title, description: page.meta.description, path: page.path });

export default function Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: site.url },
      { "@type": "ListItem", position: 2, name: page.label, item: `${site.url}${page.path}` },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <InfoPageView page={page} />
    </>
  );
}
