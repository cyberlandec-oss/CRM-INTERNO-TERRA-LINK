/**
 * Video de la demostración guiada (publicado en YouTube, 48:14, 2026-12-31). Se muestra en el sitio al confirmar el
 * correo de una solicitud de demostración. Copia de apps/landings/src/campanas/video-demo.ts: mantener ambas iguales.
 * Se incrusta con youtube-nocookie (la CSP del sitio abre solo ese origen en frame-src).
 */
export const VIDEO_DEMO_ID = "S3mCETgfcWo";
export const VIDEO_DEMO_EMBED = `https://www.youtube-nocookie.com/embed/${VIDEO_DEMO_ID}?rel=0&modestbranding=1`;

export type Capitulo = { t: number; titulo: string; detalle: string };

/** Capítulos y su segundo de inicio en el video completo. */
export const CAPITULOS: Capitulo[] = [
  { t: 0, titulo: "Introducción: quién es quién en la cadena", detalle: "Las personas de la cooperativa, del acopio, del comprador y la regla de oro" },
  { t: 256, titulo: "Entrar a la plataforma", detalle: "Correo, contraseña y qué ve cada rol al entrar" },
  { t: 365, titulo: "Registrar a la productora", detalle: "Cada campo del alta, qué es lo correcto y quién la acompaña" },
  { t: 589, titulo: "Los documentos de la productora", detalle: "Cédula, RUC (RIMPE) y declaración: dónde se consiguen y cómo se corrige un error" },
  { t: 953, titulo: "La cuenta de la productora", detalle: "Vincular a la persona con su ficha, con motivo y sin perder el historial" },
  { t: 1056, titulo: "La productora en su teléfono", detalle: "Mi finca, pendientes, entregas, trabajo sin señal y GPS" },
  { t: 1236, titulo: "La técnica en la parcela", detalle: "Ubicación, superficie, país y los soportes de la tierra, el ambiente y el trabajo" },
  { t: 1531, titulo: "La revisión", detalle: "Aceptar o rechazar documentos, análisis satelital, suficiencia y revisión legal" },
  { t: 1834, titulo: "La entrega y el acopio", detalle: "Origen, guía de remisión y liquidación, pesaje y calidad" },
  { t: 2101, titulo: "Del cacao en baba al cacao seco", detalle: "Lote, fermentación, secado con balance de masa e inventario" },
  { t: 2218, titulo: "Riesgo y debida diligencia", detalle: "Evaluación, mitigación, expediente e instantánea: compuertas que no se saltan" },
  { t: 2400, titulo: "El embarque", detalle: "Documentos de exportación y comprobaciones al despachar" },
  { t: 2508, titulo: "El comprador y el consumidor", detalle: "Portal del importador, pasaporte de origen y QR en el empaque" },
  { t: 2607, titulo: "Asistente de IA con el conector MCP", detalle: "Descarga desde la web oficial, token de solo lectura, instalación y consulta" },
  { t: 2769, titulo: "La auditoría", detalle: "Quién hizo qué, cuándo y por qué" },
  { t: 2832, titulo: "Cierre", detalle: "Lo que vimos y lo que Terra Link no hace" },
];

export const mmss = (s: number) => {
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};
