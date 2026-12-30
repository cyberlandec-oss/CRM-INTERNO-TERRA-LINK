/**
 * Landing del video: se abre justo después de solicitar la demostración guiada (landing «demo-terra-link»).
 * El archivo del video NO vive en el repositorio (pesa cientos de MB): se publica en YouTube o Vimeo como
 * «no listado», o en un almacenamiento propio, y su dirección va en NEXT_PUBLIC_VIDEO_DEMO_URL.
 *   - YouTube: https://www.youtube.com/watch?v=ID · https://youtu.be/ID · https://www.youtube.com/embed/ID
 *   - Vimeo:   https://vimeo.com/ID (o https://vimeo.com/ID/HASH si es no listado)
 *   - Archivo: una URL https que termine en .mp4 (o /videos/… servida por estas landings)
 * Sin la variable, la página muestra los capítulos y el aviso «video en preparación»: nunca un reproductor roto.
 */

export type Capitulo = { t: number; titulo: string; detalle: string };

/** Capítulos y su segundo de inicio en el video completo (se actualizan al volver a renderizar el video). */
export const CAPITULOS: Capitulo[] = [
  { t: 0, titulo: "Introducción: el camino completo", detalle: "Los roles, los documentos y las compuertas que recorre un lote" },
  { t: 128, titulo: "El productor", detalle: "La parcela empieza en el teléfono de quien la trabaja" },
  { t: 252, titulo: "La organización registra al productor", detalle: "Datos completos y documentos de identidad" },
  { t: 377, titulo: "El técnico de campo", detalle: "Polígono revisado, título de propiedad y soportes de la parcela" },
  { t: 549, titulo: "La responsable EUDR", detalle: "Revisión de documentos, análisis satelital y legalidad" },
  { t: 737, titulo: "Entrega, recepción y calidad", detalle: "El cacao llega al centro de acopio con su origen" },
  { t: 855, titulo: "Lote, proceso e inventario", detalle: "El origen viaja con el cacao en cada transformación" },
  { t: 915, titulo: "Riesgo y debida diligencia", detalle: "Compuertas que no se saltan" },
  { t: 1081, titulo: "Exportación", detalle: "Embarque con lote reservado y sus documentos" },
  { t: 1141, titulo: "El comprador europeo", detalle: "Acceso por concesión explícita, con vencimiento y revocable" },
  { t: 1179, titulo: "Pasaporte de origen con QR", detalle: "Del expediente aprobado a la percha del supermercado" },
  { t: 1327, titulo: "Asistente de IA conectado por MCP", detalle: "Consultar Terra Link conversando, con datos minimizados" },
  { t: 1427, titulo: "Auditoría", detalle: "Todo deja huella" },
  { t: 1517, titulo: "Cierre y ventajas diferenciadoras", detalle: "Agende una sesión en vivo con su propio caso" },
];

export const VIDEO = {
  titulo: "La demostración completa de Terra Link",
  bajada:
    "Mientras agendamos su sesión en vivo, recorra rol por rol el camino real que sigue un lote de cacao: del productor y sus documentos hasta el expediente de debida diligencia, el comprador europeo y el pasaporte de origen con código QR.",
  aviso:
    "Grabado sobre una organización de demostración con datos y documentos ficticios. Terra Link prepara la evidencia y el expediente; no certifica conformidad EUDR ni presenta la declaración de diligencia debida (DDS): esa la presenta el operador o importador en el sistema oficial de la UE.",
};

export type Fuente = { tipo: "youtube" | "vimeo"; embed: string } | { tipo: "mp4"; src: string } | null;

/** Interpreta NEXT_PUBLIC_VIDEO_DEMO_URL. Cualquier otra cosa se ignora (no se incrusta lo que no se reconoce). */
export function fuenteVideo(url = process.env.NEXT_PUBLIC_VIDEO_DEMO_URL ?? ""): Fuente {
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
