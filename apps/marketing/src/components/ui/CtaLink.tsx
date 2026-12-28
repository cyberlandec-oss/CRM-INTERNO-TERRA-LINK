"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { track } from "@/lib/analytics/track";
import type { AnalyticsEventName } from "@/lib/analytics/events";
import { recordCtaTouch, withUtms } from "@/lib/attribution/utm";
import { INTENT_BY_EVENT, whatsappHref, type WhatsAppIntent } from "@/lib/contact/whatsapp";
import { useWhatsappPage } from "@/lib/contact/useWhatsappPage";

type Props = {
  href: string;
  ctaId: string;
  section: string;
  event?: AnalyticsEventName;
  variant?: "primary" | "secondary" | "link" | "ghost" | "inverse" | "outline-inverse";
  segmentId?: string;
  resourceId?: string;
  className?: string;
  children: React.ReactNode;
  onNavigate?: () => void;
  /** Fuerza el destino WhatsApp con esta intención; `false` lo desactiva aunque el evento sea de conversión. */
  whatsapp?: WhatsAppIntent | false;
};

const CONVERSION_EVENTS: AnalyticsEventName[] = ["DEMO_CTA_CLICKED", "DIAGNOSIS_CTA_CLICKED", "RESOURCE_SELECTED"];

/**
 * Enlace con tracking integrado (H01-T004).
 * - Siempre un <a> semántico (via next/link): funciona con clic, Enter y sin JS.
 * - Emite CTA_CLICKED + el evento específico.
 * - Propaga UTMs persistidos a destinos internos (T026).
 * - Los CTA de conversión (demo, diagnóstico, recursos, integraciones) abren WhatsApp
 *   con un mensaje prellenado y la referencia del CTA. El href se calcula en el servidor:
 *   funciona también sin JavaScript.
 */
export function CtaLink({ href, ctaId, section, event, variant = "primary", segmentId, resourceId, className, children, onNavigate, whatsapp }: Props) {
  const waPage = useWhatsappPage();
  const intent = whatsapp === false ? undefined : whatsapp ?? (event ? INTENT_BY_EVENT[event] : undefined);
  const waHref = intent ? whatsappHref(intent, { segmentId, resourceId, ...waPage }) : null;
  const [resolvedHref, setResolvedHref] = useState(href);

  useEffect(() => {
    if (waHref) return;
    setResolvedHref(href.startsWith("#") ? href : withUtms(href));
  }, [href, waHref]);

  function handleClick() {
    const base = { section, cta_id: ctaId, destination: waHref ? "whatsapp" : href, segment_id: segmentId, resource_id: resourceId };
    track("CTA_CLICKED", base);
    if (event && event !== "CTA_CLICKED") track(event, base);
    if (waHref) track("WHATSAPP_CLICKED", base);
    if (event && CONVERSION_EVENTS.includes(event)) recordCtaTouch(section, ctaId);
    onNavigate?.();
  }

  const classes = ["btn", `btn--${variant}`, className].filter(Boolean).join(" ");

  if (waHref) {
    return (
      <a href={waHref} className={classes} onClick={handleClick} data-cta-id={ctaId} data-channel="whatsapp" target="_blank" rel="noopener noreferrer">
        {children}
        <span className="visually-hidden"> (abre WhatsApp)</span>
      </a>
    );
  }

  return (
    <Link href={resolvedHref} className={classes} onClick={handleClick} data-cta-id={ctaId}>
      {children}
    </Link>
  );
}
