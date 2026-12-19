import type { HomeContent } from "@/lib/marketing/types";
import { Section } from "@/components/ui/Section";
import { Icon } from "@/components/ui/Icon";
import { CtaLink } from "@/components/ui/CtaLink";
import { DownloadButton } from "@/components/marketing/DownloadButton";

/** Novedades diferenciadoras, visibles justo después de la portada, con descarga directa del conector MCP. */
export function WhatsNew({ content, differentiators }: { content: HomeContent["whatsNew"]; differentiators: HomeContent["differentiators"] }) {
  const items = content.itemIds
    .map((id) => differentiators.items.find((item) => item.id === id))
    .filter((item): item is HomeContent["differentiators"]["items"][number] => Boolean(item));
  const d = content.download;
  return (
    <Section id="novedades" tone="bosque" eyebrow={content.eyebrow} title={content.title} subtitle={content.subtitle} className="whats-new">
      <ul className="grid grid--3">
        {items.map((item) => (
          <li key={item.id} className="card card--dark">
            <span className="tag whats-new__tag">Nuevo</span>
            <span className="card__icon"><Icon name={item.icon} /></span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </li>
        ))}
      </ul>
      <div className="whats-new__download" id="descargar-conector">
        <div className="whats-new__download-text">
          <h3>{d.title}</h3>
          <p>{d.text}</p>
          <p className="whats-new__meta">{d.meta}</p>
          <p className="whats-new__checksum">{d.checksum}</p>
        </div>
        <div className="whats-new__actions">
          <DownloadButton href={d.href} fileName={d.fileName} ctaId="novedades-descargar-mcpb" section="novedades">{d.label}</DownloadButton>
          <CtaLink href={d.more.href} ctaId={d.more.id} section="novedades" event={d.more.event} variant="outline-inverse">{d.more.label}</CtaLink>
          <p className="whats-new__note">{d.note}</p>
        </div>
      </div>
    </Section>
  );
}
