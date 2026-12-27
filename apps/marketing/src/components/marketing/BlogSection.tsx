import { publishedPosts } from "@/content/marketing/blog";
import { Section } from "@/components/ui/Section";
import { CtaLink } from "@/components/ui/CtaLink";
import { Icon } from "@/components/ui/Icon";

/** Home · Blog: los 3 artículos más recientes, entre Recursos y la conversión final. */
export function BlogSection() {
  const posts = [...publishedPosts()].sort((a, b) => (b.updated ?? b.date).localeCompare(a.updated ?? a.date)).slice(0, 3);
  if (!posts.length) return null;
  return (
    <Section id="blog" tone="blanco" title="Del blog: EUDR y trazabilidad, explicados" subtitle="Artículos prácticos con fuentes oficiales para exportadores, cooperativas y compradores.">
      <ul className="grid grid--3">
        {posts.map((post) => (
          <li key={post.slug} className="card card--plain blog-card">
            <p className="blog-card__meta"><span className="blog-tag">{post.category}</span> · {post.minutes} min</p>
            <h3>{post.title}</h3>
            <p>{post.description}</p>
            <CtaLink href={`/blog/${post.slug}`} ctaId={`home_blog_${post.slug}`} section="blog" event="CTA_CLICKED" variant="link">
              Leer el artículo <Icon name="arrow" size={16} />
            </CtaLink>
          </li>
        ))}
      </ul>
      <div className="section__footer section__footer--center">
        <CtaLink href="/blog" ctaId="home_blog_all" section="blog" event="CTA_CLICKED" variant="secondary">
          Ver todos los artículos
        </CtaLink>
      </div>
    </Section>
  );
}
