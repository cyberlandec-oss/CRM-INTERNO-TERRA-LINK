"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { CONSENT_EVENT, getConsent, type ConsentState } from "@/lib/consent/consent";
import { loadPixels, pixelsConfigured, pixelsLoaded, trackWhatsapp } from "@/lib/pixels/pixels";

/** Páginas que llevan un código personal en la dirección: aquí nunca se cargan los medidores. */
const EXCLUDED = /^\/(confirmar|preferencias)(\/|$)/;
const gpc = () => (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

/**
 * Medidores de campañas (LinkedIn y Meta) en el sitio público: solo con el permiso de Marketing del aviso de cookies,
 * sin GPC y fuera de las páginas con códigos personales. Al retirar el permiso, la página se recarga sin ellos.
 * Cualquier clic en un enlace de WhatsApp cuenta como «Contacto por WhatsApp».
 */
export function Pixels() {
  const path = usePathname() ?? "/";
  useEffect(() => {
    if (!pixelsConfigured) return;
    const apply = (c: ConsentState | null) => {
      if (c?.marketing && !gpc() && !EXCLUDED.test(location.pathname)) loadPixels();
      else if (pixelsLoaded() && !c?.marketing) window.location.reload();
    };
    apply(getConsent());
    const on = (e: Event) => apply((e as CustomEvent<ConsentState>).detail);
    const click = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (a && /^https:\/\/wa\.me\//.test(a.getAttribute("href") ?? "")) trackWhatsapp();
    };
    window.addEventListener(CONSENT_EVENT, on);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener(CONSENT_EVENT, on);
      document.removeEventListener("click", click, true);
    };
  }, [path]);
  return null;
}
