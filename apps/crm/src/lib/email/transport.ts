import nodemailer, { type Transporter } from "nodemailer";

/**
 * Envío por SMTP genérico (Zoho Mail, Google Workspace, Microsoft 365…).
 * Sin SMTP_HOST el CRM funciona en MODO PRUEBA: los correos se guardan con estado OUTBOX y se ven en Correos → Bandeja.
 */
export type OutgoingMail = {
  to: string;
  fromName: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
  attachments?: { filename: string; content: string; contentType: string }[];
};

let transporter: Transporter | null = null;

export function smtpConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_FROM_EMAIL);
}

export function smtpSummary() {
  return {
    configured: smtpConfigured(),
    host: process.env.SMTP_HOST ?? null,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    from: process.env.SMTP_FROM_EMAIL ?? null,
    user: process.env.SMTP_USER ? process.env.SMTP_USER.replace(/^(.).*(@.*)$/, "$1***$2") : null,
  };
}

function getTransporter(): Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined,
      pool: true,
      maxConnections: 3,
      rateDelta: 1000,
      rateLimit: Number(process.env.SMTP_RATE_PER_SECOND ?? 5),
    });
  }
  return transporter;
}

export async function deliver(mail: OutgoingMail): Promise<{ status: "SENT" | "OUTBOX"; providerId?: string }> {
  if (!smtpConfigured()) return { status: "OUTBOX" };
  const from = `"${mail.fromName.replace(/"/g, "")}" <${process.env.SMTP_FROM_EMAIL}>`;
  const info = await getTransporter().sendMail({
    from,
    to: mail.to,
    replyTo: mail.replyTo || process.env.SMTP_REPLY_TO || undefined,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    headers: mail.headers,
    attachments: mail.attachments,
  });
  return { status: "SENT", providerId: info.messageId };
}

export async function verifySmtp(): Promise<{ ok: boolean; error?: string }> {
  if (!smtpConfigured()) return { ok: false, error: "SMTP no configurado (modo prueba)" };
  try {
    await getTransporter().verify();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

/** Invitación de calendario (.ics) para el correo D2 (MKT-06). */
export function buildIcs(opts: { uid: string; start: Date; minutes: number; title: string; description: string; url?: string; organizerEmail?: string; attendeeEmail: string }) {
  const f = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end = new Date(opts.start.getTime() + opts.minutes * 60_000);
  const escIcs = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AG TECH EC//CRM//ES",
    "METHOD:REQUEST",
    "BEGIN:VEVENT",
    `UID:${opts.uid}@agtech.ec`,
    `DTSTAMP:${f(new Date())}`,
    `DTSTART:${f(opts.start)}`,
    `DTEND:${f(end)}`,
    `SUMMARY:${escIcs(opts.title)}`,
    `DESCRIPTION:${escIcs(opts.description)}`,
    opts.url ? `LOCATION:${escIcs(opts.url)}` : "",
    opts.url ? `URL:${opts.url}` : "",
    opts.organizerEmail ? `ORGANIZER;CN=AG TECH EC:mailto:${opts.organizerEmail}` : "",
    `ATTENDEE;ROLE=REQ-PARTICIPANT;RSVP=TRUE:mailto:${opts.attendeeEmail}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter(Boolean);
  return lines.join("\r\n");
}
