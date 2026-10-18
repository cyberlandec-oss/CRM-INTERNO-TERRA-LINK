/**
 * Catálogo de eventos de H01 (H01 §4, H01-BACKLOG-DETAIL T021).
 * Mantener sincronizado con el registro de cta_id de H01-WIREFRAME §4.
 */
export const ANALYTICS_EVENTS = [
  "HOME_VIEWED",
  "CTA_CLICKED",
  "DIAGNOSIS_CTA_CLICKED",
  "DEMO_CTA_CLICKED",
  "SOLUTION_SELECTED",
  "PLATFORM_EXPLORED",
  "RESOURCE_SELECTED",
  "EUDR_CONTENT_EXPLORED",
  "INTEGRATION_CTA_CLICKED",
  "LEAD_SUBMITTED",
  "SOLUTION_PAGE_VIEWED",
  "FAQ_OPENED",
  "WHATSAPP_CLICKED",
  "DIAGNOSIS_STARTED",
  "DIAGNOSIS_STEP_COMPLETED",
  "DIAGNOSIS_COMPLETED",
  "PREFERENCES_UPDATED",
  "EMAIL_VERIFICATION_SENT",
  "EMAIL_VERIFIED",
] as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[number];

export type AnalyticsPayload = {
  event_name: AnalyticsEventName;
  timestamp: string;
  page: string;
  section: string;
  cta_id?: string;
  destination?: string;
  session_id: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  segment_id?: string;
  resource_id?: string;
};

export type TrackInput = {
  section: string;
  cta_id?: string;
  destination?: string;
  segment_id?: string;
  resource_id?: string;
};
