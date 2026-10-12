import type { Metadata } from "next";
import Link from "next/link";
import { publishedPosts } from "@/content/marketing/blog-neutral";
import { site } from "@/content/marketing/site";

export const metadata: Metadata = {
  title: "Blog · AG TECH EC",
  description: "Novedades y contenidos de AG TECH EC.",
  alternates: { canonical: "/blog" },
};

const fmt = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("es-EC", { day: "numeric", month: "long", year: "numeric" });

export default function BlogIndex() {
  const posts = publishedPosts();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Blog de AG TECH EC",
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
          <h1 id="page-title">Ideas y novedades</h1>
          <p className="sol-hero__subtitle">Estamos preparando nuevos contenidos para compartir próximamente.</p>
        </div>
      </section>
      <section className="section section--blanco" aria-label="Artículos">
        <div className="container">
          {posts.length ? posts.map((p) => (
            <article key={p.slug} className="card card--plain blog-card">
              <p className="blog-card__meta"><span className="blog-tag">{p.category}</span> · {p.minutes} min de lectura</p>
              <h2><Link href={`/blog/${p.slug}`}>{p.title}</Link></h2>
              <p>{p.description}</p>
              <p className="blog-card__date">Publicado el {fmt(p.date)}</p>
            </article>
          )) : <p>Pronto publicaremos información y recursos para nuestros clientes y colaboradores.</p>}
        </div>
      </section>
    </>
  );
}
