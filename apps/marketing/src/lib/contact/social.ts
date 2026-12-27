/** Canales oficiales de Terra Link donde se publica contenido y material de difusión. */
export const SOCIAL = [
  { id: "youtube", name: "YouTube", handle: "@terralinkec", href: "https://www.youtube.com/@terralinkec" },
  { id: "instagram", name: "Instagram", handle: "@terralinkec", href: "https://www.instagram.com/terralinkec/" },
  { id: "linkedin", name: "LinkedIn", handle: "Terra Link", href: "https://www.linkedin.com/company/147030607/" },
] as const;
export type SocialId = (typeof SOCIAL)[number]["id"];
