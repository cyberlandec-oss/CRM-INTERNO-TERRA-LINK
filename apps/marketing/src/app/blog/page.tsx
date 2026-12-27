import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { publishedPosts } from "@/content/marketing/blog";
import { site } from "@/content/marketing/site";

export const metadata: Metadata = pageMetadata({ title: "Blog: EUDR y trazabilidad del cacao", description: "Artículos prácticos sobre el EUDR, la geolocalización de parcelas, la debida diligencia y la trazabilidad del cacao en Ecuador.", path: "/blog" });

const fmt = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("es-EC", { day: "numeric", month: "long", year: "numeric" });

export default function BlogIndex() {
  const posts = publishedPosts();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Blog de AGRODEVEC",
    url: `${site.url}/blog`,
    blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${site.url}/blog/${p.slug}`, datePublished: p.date })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="sol-hero section--marfil" aria-labelledby="page-title">
        <div className="container">
          <nav aria-label="Ruta de navegación" className="breadcrumb">
            <ol><li><Link href="/">Inicio</Link></li><li aria-current="page">Blog</li></ol>
          </nav>
          <p className="eyebrow">Blog</p>
          <h1 id="page-title">EUDR y trazabilidad del cacao, explicados con claridad</h1>
          <p className="sol-hero__subtitle">Artículos prácticos para exportadores, cooperativas y compradores: fechas vigentes, geolocalización, evidencia y debida diligencia, con fuentes oficiales.</p>
        </div>
      </section>
      <section className="section section--blanco" aria-label="Artículos">
        <div className="container">
          {[
            { id: "empezar", title: "Cómo empezar con Terra Link", list: posts.filter((p) => p.category === "Cómo empezar") },
            { id: "guias", title: "Guías: EUDR y trazabilidad práctica", list: posts.filter((p) => p.category !== "Capacidades" && p.category !== "Cómo empezar") },
            { id: "capacidades", title: "Capacidades de Terra Link", list: posts.filter((p) => p.category === "Capacidades").sort((a, b) => b.date.localeCompare(a.date)) },
          ].filter((g) => g.list.length).map((g) => (
          <div key={g.id} id={g.id} className="blog-group">
          <h2 className="blog-group__title">{g.title}</h2>
          <ul className="blog-list">
            {g.list.map((p) => (
              <li key={p.slug} className="card card--plain blog-card">
                <p className="blog-card__meta"><span className="blog-tag">{p.category}</span> · {p.minutes} min de lectura</p>
                <h3><Link href={`/blog/${p.slug}`}>{p.title}</Link></h3>
                <p>{p.description}</p>
                <p className="blog-card__date">Publicado el {fmt(p.date)}</p>
              </li>
            ))}
          </ul>
          </div>
          ))}
        </div>
      </section>
    </>
  );
}
