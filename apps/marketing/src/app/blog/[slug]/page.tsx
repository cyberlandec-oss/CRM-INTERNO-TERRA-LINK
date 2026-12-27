import type { Metadata } from "next";
import { OG_IMAGE, ORG_ID, pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { publishedPosts } from "@/content/marketing/blog";
import { site } from "@/content/marketing/site";
import { BlogCtaBox } from "@/components/marketing/blog/BlogCtaBox";

export function generateStaticParams() {
  return publishedPosts().map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

const getPost = (slug: string) => publishedPosts().find((p) => p.slug === slug);
const fmt = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("es-EC", { day: "numeric", month: "long", year: "numeric" });

export async function generateMetadata(props: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  return pageMetadata({ title: post.seoTitle ?? post.title, description: post.seoDescription ?? post.description, path: url, type: "article", ogTitle: post.title, ogDescription: post.seoDescription ?? post.description, publishedTime: post.date, keywords: post.keywords });
}

export default async function BlogPostPage(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) notFound();
  const mid = Math.ceil(post.sections.length / 2);
  const url = `${site.url}/blog/${post.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "BlogPosting", headline: post.title, description: post.description, datePublished: post.date, dateModified: post.updated ?? post.date,
        mainEntityOfPage: url, inLanguage: "es", keywords: post.keywords.join(", "), image: [`${site.url}${OG_IMAGE.url}`], author: { "@type": "Organization", name: site.name, url: site.url }, publisher: { "@id": ORG_ID } },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: site.url },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${site.url}/blog` },
        { "@type": "ListItem", position: 3, name: post.title, item: url } ] },
    ],
  };
  return (
    <article className="blog-post" aria-labelledby="post-title">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="sol-hero section--marfil">
        <div className="container blog-post__inner">
          <nav aria-label="Ruta de navegación" className="breadcrumb">
            <ol><li><Link href="/">Inicio</Link></li><li><Link href="/blog">Blog</Link></li><li aria-current="page">{post.category}</li></ol>
          </nav>
          <p className="eyebrow">{post.category}</p>
          <h1 id="post-title">{post.title}</h1>
          <p className="blog-card__meta">Publicado el {fmt(post.date)}{post.updated ? ` · actualizado el ${fmt(post.updated)}` : ""} · {post.minutes} min de lectura · AGRODEVEC</p>
        </div>
      </header>
      <div className="section section--blanco">
        <div className="container blog-post__inner blog-post__body">
          <p className="blog-post__intro">{post.intro}</p>
          {post.sections.length > 2 && (
            <nav className="post-toc" aria-label="En este artículo">
              <p className="post-toc__title">En este artículo</p>
              <ol>{post.sections.map((s, i) => <li key={s.heading}><a href={`#s-${i + 1}`}>{s.heading}</a></li>)}</ol>
            </nav>
          )}
          {post.sections.map((s, i) => (
            <section key={s.heading} id={`s-${i + 1}`} aria-label={s.heading}>
              <h2>{s.heading}</h2>
              {s.paragraphs.map((p) => <p key={p}>{p}</p>)}
              {s.bullets && (s.numbered
                ? <ol>{s.bullets.map((b) => <li key={b}>{b}</li>)}</ol>
                : <ul>{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul>)}
              {i === mid - 1 && <BlogCtaBox cta={post.midCta} slug={post.slug} position="mid" />}
            </section>
          ))}
          <BlogCtaBox cta={post.endCta} slug={post.slug} position="end" />
          <section aria-label="Fuentes y aviso" className="blog-post__sources">
            {post.sources.length > 0 && (
              <>
                <h2>Fuentes</h2>
                <ul>{post.sources.map((s) => <li key={s.href}><a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}<span className="visually-hidden"> (se abre en una pestaña nueva)</span></a></li>)}</ul>
              </>
            )}
            <p className="field__hint">{post.category === "Capacidades" ? "Describe funciones disponibles en Terra Link. Lo que llega más adelante se indica como «Próximamente»." : post.category === "Cómo empezar" ? "Describe el proceso vigente de la demo; las condiciones completas están en la página de condiciones de la demo." : "Información general, no asesoría legal. Revisamos los artículos cuando cambian las fuentes oficiales."}</p>
          </section>
          <nav aria-label="Lecturas relacionadas" className="blog-post__related">
            <h2>Siga leyendo</h2>
            <ul>{post.related.map((r) => <li key={r.href}><Link href={r.href}>{r.label}</Link></li>)}</ul>
          </nav>
        </div>
      </div>
    </article>
  );
}
