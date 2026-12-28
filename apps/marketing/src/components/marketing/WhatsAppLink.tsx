"use client";

import { whatsappHref, type WhatsAppIntent } from "@/lib/contact/whatsapp";
import { useWhatsappPage } from "@/lib/contact/useWhatsappPage";

/** Enlace de texto a WhatsApp con el mensaje de la página actual (pie de página, contacto, oficina). */
export function WhatsAppLink({ intent = "contact", className, children }: { intent?: WhatsAppIntent; className?: string; children: React.ReactNode }) {
  const page = useWhatsappPage();
  return (
    <a className={className} href={whatsappHref(intent, page)} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}
