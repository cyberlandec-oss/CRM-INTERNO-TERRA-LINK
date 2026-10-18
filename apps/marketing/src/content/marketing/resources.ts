/** Landings de recursos (WF-01 · TOFU/MOFU). Copy fuente; ver MKT-03. */
import type { IconName } from "@/components/ui/Icon";

export type ResourcePage = {
  id: string;
  tag: string;
  title: string;
  meta: { title: string; description: string };
  subtitle: string;
  forWho: string;
  format: string;
  includes: string[];
  outcome: string;
  icon: IconName;
};

export const resourcesIndex = {
  meta: { title: "Recursos de trazabilidad y preparación EUDR", description: "Checklist y guías prácticas para organizar la trazabilidad del cacao y preparar la información de debida diligencia." },
  eyebrow: "Recursos",
  title: "Material práctico para su operación de cacao",
  subtitle: "Herramientas de trabajo para revisar dónde está su operación y qué paso dar después. Gratuitas, en español y pensadas para Ecuador.",
};

export const resources: Record<string, ResourcePage> = {
  "checklist-eudr": {
    id: "checklist-eudr",
    tag: "Checklist",
    title: "Checklist de preparación EUDR",
    meta: {
      title: "Checklist de preparación EUDR para cacao",
      description: "32 puntos para revisar qué información de origen, legalidad, trazabilidad y evidencia tiene organizada su operación de cacao frente al EUDR.",
    },
    subtitle: "32 puntos para revisar qué información de origen, legalidad, trazabilidad y evidencia tiene organizada su operación de cacao, y qué le falta.",
    forWho: "Exportadores, procesadores, acopiadores y cooperativas de cacao",
    format: "PDF · 5 páginas · 15–20 minutos",
    includes: [
      "Qué exige el EUDR y quién presenta la declaración, explicado sin jerga.",
      "Fechas de aplicación vigentes y productos de cacao incluidos.",
      "32 puntos en 8 bloques: parcelas, deforestación, legalidad, lotes, evidencia, riesgo, compradores y sistemas.",
      "Tabla para contar sus respuestas y una lectura orientativa del resultado.",
    ],
    outcome: "Al terminar sabrá qué bloques tiene encaminados y cuáles priorizar antes de la próxima temporada.",
    icon: "clipboard",
  },
  "guia-trazabilidad": {
    id: "guia-trazabilidad",
    tag: "Guía",
    title: "Guía práctica de trazabilidad",
    meta: {
      title: "Guía práctica de trazabilidad para cacao",
      description: "Cómo organizar productores, parcelas, entregas y lotes en una cadena que pueda reconstruirse hacia atrás y hacia adelante.",
    },
    subtitle: "Cómo organizar productores, parcelas, entregas y lotes en una cadena que pueda reconstruirse hacia atrás y hacia adelante.",
    forWho: "Equipos de operaciones, calidad y exportación",
    format: "PDF · 6 páginas · 20 minutos de lectura",
    includes: [
      "Trazabilidad hacia atrás y hacia adelante, con ejemplos.",
      "Datos mínimos y evidencia para cada eslabón de la cadena.",
      "Cómo levantar bien la geolocalización de una parcela y señales de alerta.",
      "Ejemplo de balance de masa y un plan de trabajo de 90 días.",
    ],
    outcome: "Tendrá un método para que su equipo pueda reconstruir un embarque hasta sus parcelas.",
    icon: "route",
  },
};
