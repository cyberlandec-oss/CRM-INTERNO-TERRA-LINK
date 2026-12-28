"use client";

import { track } from "@/lib/analytics/track";
import { whatsappHref } from "@/lib/contact/whatsapp";
import { useWhatsappPage } from "@/lib/contact/useWhatsappPage";

/**
 * Acceso directo y permanente a WhatsApp (decisión 2026-10-04: el botón flotante abre WhatsApp
 * sin formulario). Los CTA de demo, recursos y diagnóstico siguen la opción B (formulario primero).
 */
export function WhatsAppFloat() {
  const page = useWhatsappPage();
  return (
    <a
      className="wa-float"
      href={whatsappHref("contact", page)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Hablar con el equipo por WhatsApp (abre WhatsApp)"
      onClick={() => track("WHATSAPP_CLICKED", { section: "float", cta_id: "whatsapp_float", destination: "whatsapp" })}
    >
      <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false">
        <path
          fill="currentColor"
          d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.8 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.6-.4z"
        />
      </svg>
      <span className="wa-float__label">WhatsApp</span>
    </a>
  );
}
