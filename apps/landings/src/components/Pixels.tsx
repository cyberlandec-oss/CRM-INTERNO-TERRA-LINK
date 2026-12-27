"use client";

import { useEffect } from "react";
import { CONSENT_EVENT, gpcActive, getConsent, type ConsentState } from "@/lib/consent";
import { loadPixels, pixelsConfigured, pixelsLoaded, trackWhatsapp } from "@/lib/pixels";

/**
 * Carga los medidores solo con permiso de Marketing (y sin GPC); si la persona lo retira, recarga la página sin ellos.
 * Cualquier clic en un enlace de WhatsApp cuenta como «Contacto por WhatsApp».
 */
export function Pixels() {
  useEffect(() => {
    if (!pixelsConfigured) return;
    const apply = (c: ConsentState | null) => {
      if (c?.marketing && !gpcActive()) loadPixels();
      else if (pixelsLoaded()) window.location.reload();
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
  }, []);
  return null;
}
