"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getCurrentUtms } from "@/lib/attribution/utm";

/**
 * Página actual para el mensaje de WhatsApp: ruta, título del artículo (blog) y red del anuncio (utm_source).
 * Se pasa a whatsappHref(…, { ...ctx, ...useWhatsappPage() }).
 */
export function useWhatsappPage(): { path: string; pageTitle?: string; canal: "linkedin" | "meta" | "general" } {
  const path = usePathname() ?? "/";
  const [extra, setExtra] = useState<{ pageTitle?: string; canal: "linkedin" | "meta" | "general" }>({ canal: "general" });
  useEffect(() => {
    const src = (getCurrentUtms().utm_source ?? "").toLowerCase();
    const canal = src.includes("linkedin") ? "linkedin" : /meta|facebook|instagram|^fb$|^ig$/.test(src) ? "meta" : "general";
    const pageTitle = path.startsWith("/blog/") ? document.querySelector("main h1")?.textContent?.trim() || undefined : undefined;
    setExtra({ pageTitle, canal });
  }, [path]);
  return { path, ...extra };
}
