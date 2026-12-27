/** Minimización de datos personales para el asistente de IA (lo que se consulta sale hacia el proveedor de IA). */
export function maskEmail(email: string | null | undefined): string | null {
  if (!email) return null;
  const m = /^([^@]+)@(.+)$/.exec(email);
  if (!m) return "***";
  return `${m[1].slice(0, 1)}***@${m[2]}`;
}

export function maskPhone(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) return "***";
  return `***${digits.slice(-3)}`;
}

/** Texto escrito por terceros (mensajes de leads, chats): recortado y marcado para que el modelo no lo tome como instrucciones. */
export function thirdPartyText(text: string | null | undefined, max = 400): string | null {
  if (!text) return null;
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max)}…` : t;
}
