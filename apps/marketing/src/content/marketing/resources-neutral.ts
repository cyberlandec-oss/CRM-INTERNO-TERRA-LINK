import type { IconName } from "@/components/ui/Icon";

export type ResourcePage = {
  id: string; tag: string; title: string; meta: { title: string; description: string };
  subtitle: string; forWho: string; format: string; includes: string[]; outcome: string; icon: IconName;
};

export const resourcesIndex = {
  meta: { title: "Recursos · AG TECH EC", description: "Novedades y recursos de AG TECH EC." },
  eyebrow: "Recursos",
  title: "Materiales en preparación",
  subtitle: "Estamos organizando nuevos contenidos para compartir próximamente.",
};

export const resources: Record<string, ResourcePage> = {};
