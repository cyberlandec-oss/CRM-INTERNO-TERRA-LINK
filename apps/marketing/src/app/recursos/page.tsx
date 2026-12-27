import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { resources, resourcesIndex } from "@/content/marketing/resources";
import { CtaLink } from "@/components/ui/CtaLink";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = pageMetadata({ title: resourcesIndex.meta.title, description: resourcesIndex.meta.description, path: "/recursos" });

export default function RecursosPage() {
  return (
    <>
      <section className="page-hero" aria-labelledby="page-title">
        <div className="container">
          <p className="eyebrow">{resourcesIndex.eyebrow}</p>
          <h1 id="page-title">{resourcesIndex.title}</h1>
          <p>{resourcesIndex.subtitle}</p>
        </div>
      </section>
      <div className="page-body">
        <div className="container">
          <ul className="grid grid--2">
            {Object.values(resources).map((page) => (
              <li key={page.id}>
                <CtaLink href={`/recursos/${page.id}`} ctaId={`recursos_index_${page.id}`} section="recursos_index" event="RESOURCE_SELECTED" resourceId={page.id} variant="ghost" className="card card--link card--solution">
                  <span className="card__icon"><Icon name={page.icon} /></span>
                  <span className="segments__label">{page.tag} · {page.format}</span>
                  <h2>{page.title}</h2>
                  <p>{page.subtitle}</p>
                  <span className="text-link" aria-hidden="true">Ver recurso <Icon name="arrow" size={16} /></span>
                </CtaLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
