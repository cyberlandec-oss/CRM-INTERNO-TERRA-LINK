"use client";

import { useEffect } from "react";
import { CONSENT_EVENT, gpcActive, getConsent, type ConsentState } from "@/lib/consent";
import { loadPixels, pixelsConfigured, pixelsLoaded } from "@/lib/pixels";

/** Carga los píxeles solo con permiso de Marketing; si la persona lo retira, recarga la página sin ellos. */
export function Pixels() {
  useEffect(() => {
    if (!pixelsConfigured) return;
    const apply = (c: ConsentState | null) => {
      if (c?.marketing && !gpcActive()) loadPixels();
      else if (pixelsLoaded()) window.location.reload();
    };
    apply(getConsent());
    const on = (e: Event) => apply((e as CustomEvent<ConsentState>).detail);
    window.addEventListener(CONSENT_EVENT, on);
    return () => window.removeEventListener(CONSENT_EVENT, on);
  }, []);
  return null;
}
