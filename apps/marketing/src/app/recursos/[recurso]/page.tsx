import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { resources } from "@/content/marketing/resources-neutral";
import { LeadForm } from "@/components/marketing/LeadForm";
import { Icon } from "@/components/ui/Icon";

export function generateStaticParams() {
  return Object.keys(resources).map((recurso) => ({ recurso }));
}

export const dynamicParams = false;

export async function generateMetadata(props: PageProps<"/recursos/[recurso]">): Promise<Metadata> {
  const { recurso } = await props.params;
  const page = resources[recurso];
  if (!page) return {};
  return {
    title: { absolute: `${page.meta.title} · AG TECH EC` },
    description: page.meta.description,
    alternates: { canonical: `/recursos/${page.id}` },
    openGraph: { title: page.meta.title, description: page.meta.description, url: `/recursos/${page.id}` },
  };
}

/** Landing de recurso (WF-01): valor del recurso + formulario de 8 campos → descarga + WhatsApp. */
export default async function Page(props: PageProps<"/recursos/[recurso]">) {
  const { recurso } = await props.params;
  const page = resources[recurso];
  if (!page) notFound();

  return (
    <section className="resource-landing section--marfil" aria-labelledby="page-title">
      <div className="container">
        <nav aria-label="Ruta de navegación" className="breadcrumb">
          <ol>
            <li><Link href="/">Inicio</Link></li>
            <li><Link href="/recursos">Recursos</Link></li>
            <li aria-current="page">{page.title}</li>
          </ol>
        </nav>
        <div className="resource-landing__grid">
          <div className="resource-landing__copy">
            <span className="tag">{page.tag} gratuito</span>
            <h1 id="page-title">{page.title}</h1>
            <p className="resource-landing__subtitle">{page.subtitle}</p>
            <dl className="resource-landing__facts">
              <div><dt>Para</dt><dd>{page.forWho}</dd></div>
              <div><dt>Formato</dt><dd>{page.format}</dd></div>
            </dl>
            <h2>Qué incluye</h2>
            <ul className="checklist">
              {page.includes.map((line) => (
                <li key={line}><Icon name="check" size={20} />{line}</li>
              ))}
            </ul>
            <p className="resource-landing__outcome">{page.outcome}</p>
          </div>
          <div className="resource-landing__form">
            <h2>Descárguelo ahora</h2>
            <p className="field__hint">Complete sus datos y la descarga se habilita al instante.</p>
            <LeadForm type="resource" resourceId={page.id} submitLabel="Descargar el recurso" />
          </div>
        </div>
      </div>
    </section>
  );
}
