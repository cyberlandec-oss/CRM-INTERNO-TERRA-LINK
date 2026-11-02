import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { solutions } from "@/content/marketing/solutions";
import { site } from "@/content/marketing/site";
import { SolutionPageView } from "@/components/marketing/solution/SolutionPageView";
import type { SegmentId } from "@/lib/marketing/types";

export function generateStaticParams() {
  return Object.keys(solutions).map((segmento) => ({ segmento }));
}

export const dynamicParams = false;

function getPage(segmento: string) {
  if (segmento === "exportadores") return undefined;
  return solutions[segmento as Exclude<SegmentId, "exportadores">];
}

export async function generateMetadata(props: PageProps<"/soluciones/[segmento]">): Promise<Metadata> {
  const { segmento } = await props.params;
  const page = getPage(segmento);
  if (!page) return {};
  const url = `/soluciones/${page.id}`;
  return {
    title: { absolute: `${page.meta.title} · AG TECH EC` },
    description: page.meta.description,
    alternates: { canonical: url },
    openGraph: { title: page.meta.title, description: page.meta.description, url },
  };
}

export default async function Page(props: PageProps<"/soluciones/[segmento]">) {
  const { segmento } = await props.params;
  const page = getPage(segmento);
  if (!page) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: site.url },
          { "@type": "ListItem", position: 2, name: "Soluciones", item: `${site.url}/soluciones` },
          { "@type": "ListItem", position: 3, name: page.label, item: `${site.url}/soluciones/${page.id}` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: page.faq.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SolutionPageView page={page} />
    </>
  );
}
