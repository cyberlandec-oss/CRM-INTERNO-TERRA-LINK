import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { contacts } from "@/db/schema";
import { SubmitButton } from "@/components/SubmitButton";
import { bookSlot, bookingOwner, freeSlots, readBookingToken } from "@/lib/booking";
import { findOpenHandoff } from "@/lib/engine/handoff";
import { fmtLongDate, fmtTime } from "@/lib/time/business";

export const metadata: Metadata = { title: "Agendar su demostración de Terra Link", robots: { index: false } };

async function bookAction(token: string, formData: FormData) {
  "use server";
  const contactId = readBookingToken(token);
  if (!contactId) redirect(`/agendar/${encodeURIComponent(token)}`);
  const res = await bookSlot(contactId, String(formData.get("slot") ?? ""));
  if (!res.ok) redirect(`/agendar/${encodeURIComponent(token)}?error=${encodeURIComponent(res.error)}`);
  redirect(`/agendar/${encodeURIComponent(token)}?listo=1`);
}

const DAY = new Intl.DateTimeFormat("es-EC", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

export default async function BookingPage({ params, searchParams }: PageProps<"/agendar/[token]">) {
  const { token } = await params;
  const sp = await searchParams;
  const contactId = readBookingToken(decodeURIComponent(token));
  const [contact] = contactId ? await db.select().from(contacts).where(eq(contacts.id, contactId)) : [];
  const open = contact ? await findOpenHandoff(contact.id) : null;
  const owner = contact ? await bookingOwner(contact) : null;
  const slots = owner ? await freeSlots(owner.id, new Date(), open?.id) : [];
  const byDay = new Map<string, typeof slots>();
  for (const s of slots) byDay.set(s.day, [...(byDay.get(s.day) ?? []), s]);
  const booked = open?.status === "AGENDADA" && open.scheduledFor && open.scheduledFor > new Date() ? open.scheduledFor : null;
  const error = typeof sp.error === "string" ? sp.error : null;
  return (
    <main className="auth booking">
      <div className="auth-card booking-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="auth-logo" src="/marca/terra-link-lockup-oficial-color-56px@1x.png" srcSet="/marca/terra-link-lockup-oficial-color-56px@1x.png 1x, /marca/terra-link-lockup-oficial-color-56px@2x.png 2x" alt="Terra Link" height={56} />
        {!contact ? (
          <>
            <h1 className="booking-title">Enlace no válido</h1>
            <p>Este enlace no es válido o está incompleto. Responda al último correo que le enviamos y le ayudamos a agendar.</p>
          </>
        ) : (
          <>
            <h1 className="booking-title">{booked ? "Su demostración está agendada" : "Agende su demostración guiada"}</h1>
            {sp.listo && booked && <p className="notice ok" role="status">Listo, {contact.firstName}. Le enviamos la invitación de calendario a {contact.email}.</p>}
            {booked ? (
              <p className="booking-when"><strong>{fmtLongDate(booked)}</strong> a las <strong>{fmtTime(booked)}</strong> (hora de Ecuador) con {owner?.name ?? "nuestro equipo"}. 30 minutos por videollamada; el enlace está en la invitación.</p>
            ) : (
              <p>30 minutos por videollamada con {owner ? <strong>{owner.name}</strong> : "nuestro equipo"}: recorremos Terra Link con un caso como el de {contact.company ?? "su empresa"} y resolvemos sus preguntas. Horario de Ecuador (GMT-5).</p>
            )}
            {error && <p className="notice bad" role="alert">{error}</p>}
            {!owner || slots.length === 0 ? (
              !booked && <p className="notice bad">No hay horarios publicados en este momento. Responda al correo o escríbanos por WhatsApp y le proponemos uno.</p>
            ) : (
              <form action={bookAction.bind(null, decodeURIComponent(token))} className="stack">
                <fieldset className="booking-days">
                  <legend>{booked ? "¿Necesita cambiarla? Elija otro horario" : "Elija un horario"}</legend>
                  {[...byDay.entries()].slice(0, 5).map(([day, list]) => (
                    <div key={day} className="booking-day">
                      <h2>{DAY.format(new Date(`${day}T00:00:00Z`))}</h2>
                      <div className="booking-slots">
                        {list.map((s) => (
                          <label key={s.start.toISOString()} className="booking-slot">
                            <input type="radio" name="slot" value={s.start.toISOString()} required />
                            <span>{s.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </fieldset>
                <SubmitButton>{booked ? "Cambiar a este horario" : "Confirmar este horario"}</SubmitButton>
                <p className="small muted">Al confirmar le enviamos la invitación de calendario y un recordatorio el día anterior. Puede volver a este mismo enlace para cambiar la hora.</p>
              </form>
            )}
          </>
        )}
      </div>
    </main>
  );
}
