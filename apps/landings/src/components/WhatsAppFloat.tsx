"use client";

import { usePathname } from "next/navigation";
import { CAMPANAS } from "@/campanas";

/** Mismo número del sitio (apps/marketing/src/lib/contact/whatsapp.ts). */
const NUMBER = "593987781303";

/** Botón flotante de WhatsApp, igual al del sitio: abre WhatsApp con un mensaje que indica la landing de origen. */
export function WhatsAppFloat() {
  const slug = (usePathname() ?? "/").split("/")[1] ?? "";
  const c = CAMPANAS[slug];
  const text = [
    c ? `Hola, vengo de la página «${c.nombreVisible}» y quiero hablar con el equipo de AGRODEVEC.` : "Hola, quiero hablar con el equipo de AGRODEVEC.",
    `(ref: lp_${c ? c.slug : "confirmar"}_whatsapp)`,
  ].join("\n");
  return (
    <a
      className="lp-wa"
      href={`https://wa.me/${NUMBER}?text=${encodeURIComponent(text)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Hablar con el equipo por WhatsApp (abre WhatsApp)"
    >
      <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false">
        <path
          fill="currentColor"
          d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.8 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.6-.4z"
        />
      </svg>
      <span className="lp-wa__label">WhatsApp</span>
    </a>
  );
}
