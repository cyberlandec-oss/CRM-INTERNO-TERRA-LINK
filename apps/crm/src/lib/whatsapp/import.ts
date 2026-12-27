import "server-only";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { activities, contacts, whatsappMessages } from "@/db/schema";
import { parseWhatsappExport } from "./parse";

export const WA_MAX_BYTES = 2 * 1024 * 1024;
const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/**
 * Importa un chat exportado a la ficha del contacto. Idempotente: un mensaje ya importado no se repite.
 * «Quién es el contacto»: el nombre que indica la persona; si no, el autor cuyo nombre contiene el nombre del contacto.
 * No cierra el SLA ni cuenta como primer contacto (son mensajes pasados); deja una actividad con el resumen.
 */
export async function importWhatsappChat(contactId: string, text: string, userId: string, contactAlias?: string | null) {
  const [c] = await db.select().from(contacts).where(eq(contacts.id, contactId));
  if (!c) return { ok: false as const, error: "Contacto inexistente." };
  const msgs = parseWhatsappExport(text);
  if (!msgs.length) return { ok: false as const, error: "El archivo no parece un chat exportado de WhatsApp (.txt de «Exportar chat»)." };
  const alias = norm(contactAlias ?? "");
  const first = norm(c.firstName);
  const isContact = (author: string) => (alias ? norm(author) === alias : first.length > 1 && norm(author).includes(first));
  let inserted = 0;
  for (let i = 0; i < msgs.length; i += 200) {
    const chunk = msgs.slice(i, i + 200).map((m) => ({ contactId, key: m.key, at: m.at, author: m.author.slice(0, 80), fromContact: isContact(m.author), body: m.body.slice(0, 4000), media: m.media, importedById: userId }));
    const rows = await db.insert(whatsappMessages).values(chunk).onConflictDoNothing().returning({ id: whatsappMessages.id });
    inserted += rows.length;
  }
  const authors = [...new Set(msgs.map((m) => m.author))];
  const from = msgs[0].at, to = msgs[msgs.length - 1].at;
  if (inserted) {
    await db.insert(activities).values({ type: "whatsapp", outcome: "chat_importado", body: `Chat de WhatsApp importado: ${inserted} mensajes nuevos (${msgs.length} en el archivo) del ${from.toISOString().slice(0, 10)} al ${to.toISOString().slice(0, 10)}.`, at: to, isHumanContact: false, contactId, accountId: c.accountId, userId });
  }
  return { ok: true as const, total: msgs.length, inserted, duplicates: msgs.length - inserted, authors, contactMatched: msgs.some((m) => isContact(m.author)) };
}

/** Corrige quién es el contacto en los mensajes ya importados. */
export async function setWhatsappContactAuthor(contactId: string, author: string) {
  await db.update(whatsappMessages).set({ fromContact: sql`${whatsappMessages.author} = ${author}` }).where(eq(whatsappMessages.contactId, contactId));
}

export async function whatsappSummary(contactId: string, limit = 60) {
  const [stats] = await db.select({ n: sql<number>`count(*)::int`, first: sql<Date | null>`min(${whatsappMessages.at})`, last: sql<Date | null>`max(${whatsappMessages.at})` }).from(whatsappMessages).where(eq(whatsappMessages.contactId, contactId));
  const recent = await db.select().from(whatsappMessages).where(eq(whatsappMessages.contactId, contactId)).orderBy(sql`${whatsappMessages.at} DESC`).limit(limit);
  const authors = await db.select({ author: whatsappMessages.author, n: sql<number>`count(*)::int`, isContact: sql<boolean>`bool_or(${whatsappMessages.fromContact})` }).from(whatsappMessages).where(eq(whatsappMessages.contactId, contactId)).groupBy(whatsappMessages.author);
  return { n: stats?.n ?? 0, first: stats?.first ? new Date(stats.first) : null, last: stats?.last ? new Date(stats.last) : null, recent: recent.reverse(), authors };
}

