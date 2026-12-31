/**
 * Landing del video: se abre justo después de solicitar la demostración guiada (landing «demo-terra-link»).
 * El archivo del video NO vive en el repositorio (pesa cientos de MB): se publica en YouTube o Vimeo como
 * «no listado», o en un almacenamiento propio, y su dirección va en NEXT_PUBLIC_VIDEO_DEMO_URL.
 *   - YouTube: https://www.youtube.com/watch?v=ID · https://youtu.be/ID · https://www.youtube.com/embed/ID
 *   - Vimeo:   https://vimeo.com/ID (o https://vimeo.com/ID/HASH si es no listado)
 *   - Archivo: una URL https que termine en .mp4 (o /videos/… servida por estas landings)
 * Sin la variable se usa VIDEO_DEMO_URL_PUBLICADO (el video ya publicado en YouTube). Si ambos faltaran o no se
 * reconocieran, la página muestra los capítulos y el aviso «video en preparación»: nunca un reproductor roto.
 */

/** Video didáctico publicado en YouTube (48:14, 2026-12-31). NEXT_PUBLIC_VIDEO_DEMO_URL lo reemplaza si se define. */
export const VIDEO_DEMO_URL_PUBLICADO = "https://youtu.be/S3mCETgfcWo";

/** URL efectiva del video: la variable de entorno si no está vacía; si no, el video publicado. */
export const urlVideoDemo = (env = process.env.NEXT_PUBLIC_VIDEO_DEMO_URL) => (env ?? "").trim() || VIDEO_DEMO_URL_PUBLICADO;

export type Capitulo = { t: number; titulo: string; detalle: string };

/** Capítulos y su segundo de inicio en el video completo (se actualizan al volver a renderizar el video). */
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

export const VIDEO = {
  titulo: "La demostración completa de Terra Link",
  bajada:
    "Mientras agendamos su sesión en vivo, recorra con calma, rol por rol y paso a paso (unos 48 minutos), el camino real que sigue un lote de cacao: del productor y sus documentos hasta el expediente de debida diligencia, el comprador europeo y el pasaporte de origen con código QR.",
  aviso:
    "Grabado sobre una organización de demostración con datos y documentos ficticios. Terra Link prepara la evidencia y el expediente; no certifica conformidad EUDR ni presenta la declaración de diligencia debida (DDS): esa la presenta el operador o importador en el sistema oficial de la UE.",
};

export type Fuente = { tipo: "youtube" | "vimeo"; embed: string } | { tipo: "mp4"; src: string } | null;

/** Interpreta la URL del video (por defecto urlVideoDemo()). Cualquier otra cosa se ignora (no se incrusta lo que no se reconoce). */
export function fuenteVideo(url = urlVideoDemo()): Fuente {
  const u = url.trim();
  if (!u) return null;
  if (/^\/videos\/[\w.-]+\.mp4$/.test(u)) return { tipo: "mp4", src: u };
  let p: URL;
  try {
    p = new URL(u);
  } catch {
    return null;
  }
  if (p.protocol !== "https:") return null;
  const host = p.hostname.replace(/^www\./, "");
  const yt =
    host === "youtu.be" ? p.pathname.slice(1) : host === "youtube.com" || host === "youtube-nocookie.com" ? p.searchParams.get("v") ?? p.pathname.match(/^\/(?:embed|live|shorts)\/([\w-]+)/)?.[1] ?? "" : "";
  if (/^[\w-]{6,20}$/.test(yt)) return { tipo: "youtube", embed: `https://www.youtube-nocookie.com/embed/${yt}?rel=0&modestbranding=1` };
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const m = p.pathname.match(/^\/(?:video\/)?(\d+)(?:\/([\da-f]+))?/);
    if (m) return { tipo: "vimeo", embed: `https://player.vimeo.com/video/${m[1]}?${m[2] ? `h=${m[2]}&` : ""}dnt=1` };
  }
  if (/\.mp4$/i.test(p.pathname)) return { tipo: "mp4", src: p.toString() };
  return null;
}

/** Origen que la CSP debe permitir para la fuente configurada (frame-src o media-src). */
export function origenCsp(f: Fuente): { frame?: string; media?: string } {
  if (!f) return {};
  if (f.tipo === "youtube") return { frame: "https://www.youtube-nocookie.com" };
  if (f.tipo === "vimeo") return { frame: "https://player.vimeo.com" };
  if (f.tipo !== "mp4") return {};
  return f.src.startsWith("/") ? {} : { media: new URL(f.src).origin };
}

export const mmss = (s: number) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(Math.floor(s % 60)).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
};

/** Datos que la landing de demo deja para esta página (sessionStorage), para el aviso «revise su correo». */
export const PENDIENTE_KEY = "lp.demo_pendiente";
export type Pendiente = { email: string; pendingId: string; testLink?: string };
