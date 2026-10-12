import { publishedPosts } from "@/content/marketing/blog-neutral";
import { Section } from "@/components/ui/Section";
import { CtaLink } from "@/components/ui/CtaLink";
import { Icon } from "@/components/ui/Icon";

/** Home · Blog: artículos recientes. */
export function BlogSection() {
  const posts = publishedPosts().slice(0, 3);
  if (!posts.length) return null;
  return (
    <Section id="blog" tone="blanco" title="Ideas y novedades" subtitle="Contenidos de AG TECH EC.">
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
