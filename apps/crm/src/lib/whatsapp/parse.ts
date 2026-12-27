import { createHash } from "node:crypto";

/**
 * Lector del chat exportado desde WhatsApp («Exportar chat» → sin archivos), entrega 9 (2026-12-27). Función pura.
 * Formatos admitidos (los de Android y iPhone en español e inglés):
 *   27/12/26, 09:15 - Ana Pérez: Hola            (Android, 24 h)
 *   27/12/2026 9:15 a. m. - Ana Pérez: Hola      (Android, 12 h)
 *   [27/12/26, 09:15:03] Ana Pérez: Hola         (iPhone)
 * Las líneas que no abren un mensaje continúan el anterior. Los avisos del sistema (cifrado, cambios de grupo) se omiten.
 * Las horas se interpretan en hora de Ecuador (GMT-5), la del teléfono del equipo.
 */
export type ChatMessage = { at: Date; author: string; body: string; media: boolean; key: string };

const HEAD = /^\u200e?\[?(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([ap]\.?\s?m\.?)?\]?\s*(?:-\s+)?([^:]{1,80}?):\s([\s\S]*)$/i;
const SYSTEM = /^\u200e?\[?\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4},?\s+\d{1,2}:\d{2}/;
const MEDIA = /<(multimedia omitido|media omitted|archivo omitido)>|(imagen|video|audio|sticker|documento|image|video|audio) omitid[oa]|\u200e?(image|video|audio|sticker|document|GIF) omitted/i;

export function parseWhatsappExport(text: string, dayFirst = true): ChatMessage[] {
  const out: ChatMessage[] = [];
  const lines = text.replace(/\r\n?/g, "\n").replace(/[\u202f\u00a0]/g, " ").split("\n");
  let cur: Omit<ChatMessage, "key" | "media"> | null = null;
  const push = () => {
    if (!cur) return;
    const body = cur.body.trim();
    if (body) out.push({ ...cur, body, media: MEDIA.test(body), key: createHash("sha256").update(`${cur.at.toISOString()}|${cur.author}|${body}`).digest("hex").slice(0, 40) });
    cur = null;
  };
  for (const raw of lines) {
    const line = raw.replace(/^\u200e/, "");
    const m = line.match(HEAD);
    if (m) {
      push();
      const [, a, b, y, hh, mm, ss, ampm, author, body] = m;
      const day = Number(dayFirst ? a : b);
      const month = Number(dayFirst ? b : a);
      const year = Number(y.length === 2 ? `20${y}` : y);
      let hour = Number(hh);
      if (ampm) {
        const pm = /^p/i.test(ampm);
        if (pm && hour < 12) hour += 12;
        if (!pm && hour === 12) hour = 0;
      }
      if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23) continue;
      const at = new Date(Date.UTC(year, month - 1, day, hour + 5, Number(mm), Number(ss ?? 0)));
      cur = { at, author: author.trim().replace(/^\u200e/, ""), body };
    } else if (SYSTEM.test(line)) {
      push(); // aviso del sistema con fecha pero sin autor
    } else if (cur) {
      cur.body += `\n${line}`;
    }
  }
  push();
  return out;
}

/** Autores con su número de mensajes (para que la persona elija cuál es el contacto). */
export function authorsOf(msgs: ChatMessage[]) {
  const m = new Map<string, number>();
  for (const x of msgs) m.set(x.author, (m.get(x.author) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n }));
}
