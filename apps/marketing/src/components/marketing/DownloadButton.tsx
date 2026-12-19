"use client";

import { track } from "@/lib/analytics/track";
import { Icon } from "@/components/ui/Icon";

/** Descarga directa de un archivo público con registro del clic (sin redirigir a WhatsApp). */
export function DownloadButton({ href, fileName, ctaId, section, children }: { href: string; fileName: string; ctaId: string; section: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      download={fileName}
      className="btn btn--inverse"
      data-cta-id={ctaId}
      onClick={() => track("CTA_CLICKED", { section, cta_id: ctaId, destination: href })}
    >
      <Icon name="download" /> {children}
    </a>
  );
}
