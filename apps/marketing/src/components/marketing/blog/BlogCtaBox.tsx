import { BLOG_CTAS, type BlogCta } from "@/content/marketing/blog-neutral";
import { CtaLink } from "@/components/ui/CtaLink";

export function BlogCtaBox({ cta, slug, position }: { cta: BlogCta; slug: string; position: "mid" | "end" }) {
  const c = BLOG_CTAS[cta];
  return (
    <aside className={`blog-cta blog-cta--${position}`} aria-label={c.title}>
      <div>
        <p className="blog-cta__title">{c.title}</p>
        <p>{c.text}</p>
      </div>
      <CtaLink href={c.href} ctaId={`blog_${slug}_${position}_${cta}`} section={`blog_${position}`} event={c.event} variant={position === "end" ? "primary" : "secondary"}>
        {c.label}
      </CtaLink>
    </aside>
  );
}
