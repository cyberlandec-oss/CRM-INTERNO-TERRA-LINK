import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, type Agenda } from "@/db/schema";
import { Flash, PageHead } from "@/components/ui";
import { SubmitButton } from "@/components/SubmitButton";
import { requireUser } from "@/lib/auth/session";
import { agendaOf, agendaReady, freeSlots } from "@/lib/booking";
import { fmtDate } from "@/lib/time/business";
import { audit } from "@/lib/util/audit";

export const metadata: Metadata = { title: "Mi agenda" };

const WEEK = [["1", "Lunes"], ["2", "Martes"], ["3", "Miércoles"], ["4", "Jueves"], ["5", "Viernes"], ["6", "Sábado"], ["0", "Domingo"]] as const;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

async function saveAction(formData: FormData) {
  "use server";
  const user = await requireUser(["COMERCIAL"]);
  const back = (e: string) => redirect(`/mi-agenda?error=${encodeURIComponent(e)}`);
  const meetingUrl = String(formData.get("meetingUrl") ?? "").trim();
  const enabled = formData.get("enabled") === "on";
  if (meetingUrl && !/^https:\/\/[^\s]+$/.test(meetingUrl)) back("El enlace de la reunión debe empezar con https://");
  if (enabled && !meetingUrl) back("Para publicar la agenda escriba el enlace de su sala de videollamada.");
  const days: Agenda["days"] = {};
  for (const [d, name] of WEEK) {
    const ranges: [string, string][] = [];
    for (const k of ["a", "b"]) {
      const from = String(formData.get(`d${d}${k}_from`) ?? "");
      const to = String(formData.get(`d${d}${k}_to`) ?? "");
      if (!from && !to) continue;
      if (!TIME.test(from) || !TIME.test(to) || from >= to) back(`Revise el horario del ${name.toLowerCase()}: la hora de inicio debe ser anterior a la de fin.`);
      ranges.push([from, to]);
    }
    if (ranges.length) days[d] = ranges.sort((x, y) => x[0].localeCompare(y[0]));
  }
  if (enabled && !Object.keys(days).length) back("Indique al menos una franja de atención.");
  const blocked = String(formData.get("blocked") ?? "").split(/[\s,;]+/).filter(Boolean);
  if (blocked.some((b) => !/^\d{4}-\d{2}-\d{2}$/.test(b))) back("Los días sin atención van como aaaa-mm-dd, uno por línea.");
  const slot = Number(formData.get("slotMinutes"));
  const agenda: Agenda = {
    enabled,
    meetingUrl,
    slotMinutes: slot === 45 || slot === 60 ? slot : 30,
    minNoticeHours: Math.min(72, Math.max(1, Number(formData.get("minNoticeHours")) || 4)),
    horizonDays: Math.min(30, Math.max(3, Number(formData.get("horizonDays")) || 14)),
    days,
    blocked: [...new Set(blocked)].sort(),
  };
  await db.update(users).set({ agenda }).where(eq(users.id, user.id));
  await audit("agenda.updated", { userId: user.id, entityType: "user", entityId: user.id, detail: { enabled, days: Object.keys(days).length, blocked: agenda.blocked.length } });
  redirect("/mi-agenda?ok=" + encodeURIComponent(enabled ? "Agenda publicada: los leads ya pueden reservar en sus horarios libres." : "Agenda guardada (sin publicar)."));
}

export default async function MyAgendaPage({ searchParams }: PageProps<"/mi-agenda">) {
  const user = await requireUser(["COMERCIAL"]);
  const sp = await searchParams;
  const [u] = await db.select().from(users).where(eq(users.id, user.id));
  const a = agendaOf(u.agenda);
  const ready = agendaReady(u.agenda);
  const next = ready ? (await freeSlots(user.id)).slice(0, 8) : [];
  const range = (d: string, i: number) => a.days[d]?.[i] ?? ["", ""];
  return (
    <>
      <PageHead title="Mi agenda de demostraciones" sub="Los leads reservan solos una demostración guiada de 30 minutos en sus horarios libres, desde el enlace personal que reciben por correo. La demo queda agendada con invitación de calendario (D2) y recordatorio el día anterior (D3). Horas de Ecuador." />
      <Flash sp={sp} />
      {typeof sp.error === "string" && <p className="notice bad" role="alert">{sp.error}</p>}
      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <form action={saveAction} className="card stack">
          <label className="row"><input type="checkbox" name="enabled" defaultChecked={a.enabled} /> <strong>Publicar mi agenda</strong></label>
          <div className="field"><label htmlFor="meetingUrl">Enlace de mi sala de videollamada</label><input id="meetingUrl" name="meetingUrl" type="url" placeholder="https://meet.google.com/…" defaultValue={a.meetingUrl} /><span className="hint">Sala fija (Google Meet, Teams o Zoom). Va en la invitación.</span></div>
          <div className="form-grid">
            <div className="field"><label htmlFor="slotMinutes">Duración</label><select id="slotMinutes" name="slotMinutes" defaultValue={String(a.slotMinutes)}><option value="30">30 minutos</option><option value="45">45 minutos</option><option value="60">60 minutos</option></select></div>
            <div className="field"><label htmlFor="minNoticeHours">Anticipación mínima (horas)</label><input id="minNoticeHours" name="minNoticeHours" type="number" min={1} max={72} defaultValue={a.minNoticeHours} /></div>
            <div className="field"><label htmlFor="horizonDays">Mostrar los próximos (días)</label><input id="horizonDays" name="horizonDays" type="number" min={3} max={30} defaultValue={a.horizonDays} /></div>
          </div>
          <table className="t">
            <thead><tr><th>Día</th><th>Mañana</th><th>Tarde</th></tr></thead>
            <tbody>
              {WEEK.map(([d, name]) => (
                <tr key={d}>
                  <td>{name}</td>
                  {[0, 1].map((i) => (
                    <td key={i} className="small">
                      <input aria-label={`${name}, franja ${i + 1}, desde`} name={`d${d}${i ? "b" : "a"}_from`} type="time" defaultValue={range(d, i)[0]} />{" – "}
                      <input aria-label={`${name}, franja ${i + 1}, hasta`} name={`d${d}${i ? "b" : "a"}_to`} type="time" defaultValue={range(d, i)[1]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="hint">Deje vacía una franja para no atender. Las demos ya agendadas ocupan su horario automáticamente.</p>
          <div className="field"><label htmlFor="blocked">Días sin atención (feriados, vacaciones)</label><textarea id="blocked" name="blocked" placeholder="2027-01-01" defaultValue={a.blocked.join("\n")} style={{ minHeight: 70 }} /><span className="hint">Uno por línea, formato aaaa-mm-dd.</span></div>
          <SubmitButton>Guardar agenda</SubmitButton>
        </form>
        <section className="card">
          <h2>{ready ? "Agenda publicada" : "Agenda sin publicar"}</h2>
          {ready ? (
            <>
              <p className="small">Próximos horarios que verá un lead:</p>
              <ul className="small">{next.map((s) => <li key={s.start.toISOString()}>{fmtDate(s.start, true)}</li>)}</ul>
              {next.length === 0 && <p className="small muted">No quedan horarios libres en el periodo: amplíe franjas o días.</p>}
            </>
          ) : (
            <p className="small muted">Mientras ningún comercial publique su agenda, los correos siguen usando el calendario externo de Configuración o un correo de respuesta.</p>
          )}
          <p className="small mt">Cada lead recibe su propio enlace firmado en los correos con «Agendar» (D1, T1, T2, T3…). Le atiende su responsable si tiene agenda; si no, quien asigne la regla o el primer comercial con agenda.</p>
        </section>
      </div>
    </>
  );
}
