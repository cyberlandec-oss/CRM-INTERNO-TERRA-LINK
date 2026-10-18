"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { captureLanding } from "@/lib/attribution/utm";
import { track } from "@/lib/analytics/track";
import { trackPageView } from "@/lib/visitor/tracker";
import type { AnalyticsEventName } from "@/lib/analytics/events";

/** En el layout: captura UTMs en cada cambio de ruta. */
export function RouteTracker() {
  const pathname = usePathname();
  useEffect(() => {
    captureLanding();
    trackPageView(pathname); // MKT-15: solo envía con consentimiento de analítica
  }, [pathname]);
  return null;
}

/** En una página: emite su evento de vista (HOME_VIEWED en la Home). */
export function PageViewEvent({ event, section = "page", segmentId }: { event: AnalyticsEventName; section?: string; segmentId?: string }) {
  useEffect(() => {
    track(event, { section, segment_id: segmentId });
  }, [event, section, segmentId]);
  return null;
}
