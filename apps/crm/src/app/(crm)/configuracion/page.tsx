import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { SubmitButton } from "@/components/SubmitButton";
import { Badge, Flash, PageHead } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { smtpSummary } from "@/lib/email/transport";
import { COMPANY_TYPES, MARKETS, TRACEABILITY_STATUS } from "@/lib/options";
import { getSetting } from "@/lib/settings";
import { fmtDate } from "@/lib/time/business";
import { env } from "@/lib/util/env";
import { generateAssistantKeyAction, revokeAssistantKeyAction, createUserAction, recalcAllAction, resetPasswordAction, saveGeneralAction, saveWebAction, saveScoringAction, testSmtpAction, unlockUserAction, updateUserAction } from "./actions";

export const metadata: Metadata = { title: "Configuración" };

const TABS = [
  { id: "usuarios", label: "Usuarios y roles" },
  { id: "puntuacion", label: "Puntuación" },
  { id: "general", label: "Operación y metas" },
  { id: "envio", label: "Envío de correo" },
  { id: "integracion", label: "Integración con el sitio" },
  { id: "web", label: "Sitio web y cookies" },
  { id: "asistente", label: "Asistente IA" },
];
const ROLE_NAME = { SUPERADMIN: "Superusuario", MARKETING: "Marketing", COMERCIAL: "Comercial", LECTURA: "Solo lectura" } as const;
const ROLE_HELP = {
  SUPERADMIN: "Control total: usuarios, ajustes, puntuación, plantillas, motor, auditoría y eliminación de datos.",
  MARKETING: "Contactos, plantillas, campañas, workflows y ajustes manuales de puntaje.",
  COMERCIAL: "Contactos, demos, oportunidades y cuentas ABM.",
  LECTURA: "Solo consulta de dashboards y fichas.",
} as const;

export default async function SettingsPage({ searchParams }: PageProps<"/configuracion">) {
  const me = await requireUser(["SUPERADMIN"]);
  const sp = await searchParams;
  const tab = TABS.find((t) => t.id === sp.tab)?.id ?? "usuarios";
  const [team, general, scoring, web] = await Promise.all([db.select().from(users).orderBy(asc(users.name)), getSetting("general"), getSetting("scoring"), getSetting("web")]);
  const tempRaw = (await cookies()).get("crm_temp_pw")?.value;
  const temp = tempRaw ? (JSON.parse(tempRaw) as { email: string; temp: string }) : null;
  const smtp = smtpSummary();
  const newKey = (await cookies()).get("crm_assistant_key")?.value ?? null;
  const meRow = team.find((u) => u.id === me.id);
  const now = new Date();
  return (
    <>
      <PageHead title="Configuración" sub="Solo el superusuario. Todos los cambios quedan en la auditoría." />
      <Flash sp={sp} />
      <nav className="tabs" aria-label="Configuración">{TABS.map((t) => <Link key={t.id} href={`/configuracion?tab=${t.id}`} aria-current={t.id === tab ? "page" : undefined}>{t.label}</Link>)}</nav>

      {tab === "usuarios" && (
        <div className="stack" style={{ gap: 16 }}>
          {temp && (
            <p className="notice warn" role="status">
              Contraseña temporal de <strong>{temp.email}</strong>: <code style={{ fontSize: 15 }}>{temp.temp}</code>. Se muestra solo durante 2 minutos. Entréguela por un canal seguro (no por el mismo correo); el sistema pedirá cambiarla al ingresar.
            </p>
          )}
          <section className="card">
            <h2>Equipo</h2>
            <div className="table-wrap mt">
              <table className="t">
                <thead><tr><th>Usuario</th><th>Rol</th><th>Estado</th><th>Último ingreso</th><th>Editar</th><th>Seguridad</th></tr></thead>
                <tbody>
                  {team.map((u) => (
                    <tr key={u.id}>
                      <td><strong>{u.name}</strong>{u.id === me.id && <Badge tone="brand">usted</Badge>}<div className="small muted">{u.email}{u.title ? ` · ${u.title}` : ""}</div></td>
                      <td><Badge tone={u.role === "SUPERADMIN" ? "dark" : undefined}>{ROLE_NAME[u.role]}</Badge></td>
                      <td>{u.active ? <Badge tone="ok">Activo</Badge> : <Badge tone="bad">Desactivado</Badge>}{u.lockedUntil && u.lockedUntil > now && <div><Badge tone="warn">Bloqueado</Badge></div>}{u.mustChangePassword && <div className="small muted">Debe cambiar contraseña</div>}</td>
                      <td className="small">{fmtDate(u.lastLoginAt, true)}</td>
                      <td>
                        <form action={updateUserAction.bind(null, u.id)} className="row">
                          <input name="name" type="text" defaultValue={u.name} aria-label="Nombre" style={{ width: 140 }} />
                          <input name="title" type="text" defaultValue={u.title ?? ""} placeholder="Cargo" aria-label="Cargo" style={{ width: 120 }} />
                          <select name="role" defaultValue={u.role} aria-label="Rol">{Object.keys(ROLE_HELP).map((r) => <option key={r} value={r}>{ROLE_NAME[r as keyof typeof ROLE_NAME]}</option>)}</select>
                          <label className="checkbox"><input type="checkbox" name="active" defaultChecked={u.active} /> Activo</label>
                          <SubmitButton className="btn btn-secondary btn-sm">Guardar</SubmitButton>
                        </form>
                      </td>
                      <td><div className="row">
                        <form action={resetPasswordAction.bind(null, u.id)}><SubmitButton className="btn btn-ghost btn-sm" confirm={`¿Restablecer la contraseña de ${u.email}? Se cerrarán sus sesiones.`}>Restablecer clave</SubmitButton></form>
                        {u.lockedUntil && u.lockedUntil > now && <form action={unlockUserAction.bind(null, u.id)}><SubmitButton className="btn btn-ghost btn-sm">Desbloquear</SubmitButton></form>}
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <div className="grid grid-2">
            <section className="card">
              <h2>Nuevo usuario</h2>
              <form action={createUserAction} className="form-grid mt">
                <div className="field"><label htmlFor="name">Nombre</label><input id="name" name="name" type="text" required /></div>
                <div className="field"><label htmlFor="email">Correo (usuario)</label><input id="email" name="email" type="email" required /></div>
                <div className="field"><label htmlFor="title">Cargo (firma de correos)</label><input id="title" name="title" type="text" /></div>
                <div className="field"><label htmlFor="role">Rol</label><select id="role" name="role" defaultValue="COMERCIAL">{Object.keys(ROLE_HELP).map((r) => <option key={r} value={r}>{ROLE_NAME[r as keyof typeof ROLE_NAME]}</option>)}</select></div>
                <div className="full"><SubmitButton>Crear y generar contraseña temporal</SubmitButton></div>
              </form>
            </section>
            <section className="card">
              <h2>Roles</h2>
              <dl className="kv mt">{Object.entries(ROLE_HELP).map(([k, v]) => <div key={k} style={{ display: "contents" }}><dt>{ROLE_NAME[k as keyof typeof ROLE_NAME]}</dt><dd>{v}</dd></div>)}</dl>
              <p className="small muted mt">Seguridad: contraseñas de 12+ caracteres con bcrypt, sesiones de 12 horas, bloqueo de 15 minutos tras 5 intentos fallidos y límite por conexión. Siempre queda al menos un superusuario activo.</p>
            </section>
          </div>
        </div>
      )}

      {tab === "puntuacion" && (
        <form action={saveScoringAction} className="stack" style={{ gap: 16 }}>
          <p className="notice info">Lead Score = Fit (≤ 40) + Engagement (≤ 40) + Señales comerciales (≤ 20). Los topes y la lógica de salida vienen del plan (MKT-00 §6) y no se editan aquí. Los puntos del formulario y de las conversiones son una propuesta inicial a calibrar con los primeros 30 leads.</p>
          <div className="grid grid-3">
            <section className="card">
              <h2>Umbrales</h2>
              <div className="form-grid mt">
                <div className="field"><label htmlFor="t_mql">MQL (con ICP)</label><input id="t_mql" name="t_mql" type="number" defaultValue={scoring.thresholds.mql} /></div>
                <div className="field"><label htmlFor="t_sql">SQL mínimo (con intención)</label><input id="t_sql" name="t_sql" type="number" defaultValue={scoring.thresholds.sqlMinScore} /></div>
                <div className="field"><label htmlFor="t_abm">ABM eligible</label><input id="t_abm" name="t_abm" type="number" defaultValue={scoring.thresholds.abmEligible} /></div>
                <div className="field"><label htmlFor="t_abml">ABM ligero</label><input id="t_abml" name="t_abml" type="number" defaultValue={scoring.thresholds.abmLight} /></div>
              </div>
              <h3 className="mt">Tipos de empresa dentro del ICP</h3>
              <div className="stack mt" style={{ gap: 4 }}>{COMPANY_TYPES.map((t) => <label key={t.value} className="checkbox"><input type="checkbox" name="icp" value={t.value} defaultChecked={scoring.icpCompanyTypes.includes(t.value)} /> {t.label}</label>)}</div>
            </section>
            <section className="card">
              <h2>Fit del formulario (≤ 40)</h2>
              <h3 className="mt">Tipo de empresa (máx. sugerido 16)</h3>
              {COMPANY_TYPES.map((t) => <div key={t.value} className="row-between small"><label htmlFor={`ct_${t.value}`}>{t.label}</label><input id={`ct_${t.value}`} name={`ct_${t.value}`} type="number" style={{ width: 70 }} defaultValue={scoring.fitForm.companyType[t.value] ?? 0} /></div>)}
              <h3 className="mt">Mercado (máx. 10)</h3>
              {MARKETS.map((t) => <div key={t.value} className="row-between small"><label htmlFor={`mk_${t.value}`}>{t.label}</label><input id={`mk_${t.value}`} name={`mk_${t.value}`} type="number" style={{ width: 70 }} defaultValue={scoring.fitForm.market[t.value] ?? 0} /></div>)}
            </section>
            <section className="card">
              <h3>Cargo (máx. 6)</h3>
              {(["senior", "mid", "other"] as const).map((k) => <div key={k} className="row-between small"><label htmlFor={`sn_${k}`}>{k === "senior" ? "Gerencia, dirección, jefatura" : k === "mid" ? "Coordinación, técnico, analista" : "Otro"}</label><input id={`sn_${k}`} name={`sn_${k}`} type="number" style={{ width: 70 }} defaultValue={scoring.fitForm.seniority[k]} /></div>)}
              <div className="row-between small"><label htmlFor="corp">Correo corporativo</label><input id="corp" name="corp" type="number" style={{ width: 70 }} defaultValue={scoring.fitForm.corporateEmail} /></div>
              <h3 className="mt">Trazabilidad declarada (máx. 4)</h3>
              {TRACEABILITY_STATUS.map((t) => <div key={t.value} className="row-between small"><label htmlFor={`tr_${t.value}`}>{t.label}</label><input id={`tr_${t.value}`} name={`tr_${t.value}`} type="number" style={{ width: 70 }} defaultValue={scoring.fitForm.traceability[t.value] ?? 0} /></div>)}
            </section>
          </div>
          <section className="card">
            <h2>Comportamiento y señales (con topes anti-inflado)</h2>
            <div className="table-wrap mt">
              <table className="t">
                <thead><tr><th>Evento</th><th>Tope</th><th className="num">Engagement</th><th className="num">Comercial</th><th>Decisión que habilita</th></tr></thead>
                <tbody>
                  {Object.entries(scoring.events).map(([k, r]) => (
                    <tr key={k}>
                      <td><strong>{r.label}</strong><div className="small mono muted">{k}</div></td>
                      <td className="small">{r.limit === "once" ? "1 vez" : r.limit === "per_key" ? "1 vez por recurso/correo" : r.limit === "cooldown" ? `1 vez cada ${r.cooldownDays} días` : "—"}{r.weeklyMax ? ` · máx. +${r.weeklyMax}/semana` : ""}</td>
                      <td className="num"><input name={`ev_${k}_e`} type="number" style={{ width: 70 }} defaultValue={r.engagement ?? 0} aria-label={`${r.label} engagement`} /></td>
                      <td className="num"><input name={`ev_${k}_c`} type="number" style={{ width: 70 }} defaultValue={r.commercial ?? 0} aria-label={`${r.label} comercial`} /></td>
                      <td className="small">{r.decision}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="small muted mt">El diagnóstico suma su propio delta (Fit ≤ {scoring.diagnosisFitCap} y Comercial ≤ 20) según MKT-05 §4. La apertura de correo no puntúa.</p>
          </section>
          <div className="row"><SubmitButton>Guardar reglas</SubmitButton></div>
        </form>
      )}
      {tab === "puntuacion" && (
        <form action={recalcAllAction} className="mt"><SubmitButton className="btn btn-secondary" confirm="¿Recalcular el puntaje de todos los contactos con las reglas actuales?">Recalcular todos los contactos</SubmitButton></form>
      )}

      {tab === "general" && (
        <form action={saveGeneralAction} className="grid grid-2">
          <section className="card form-grid">
            <h2 className="full">Empresa y remitente</h2>
            <div className="field full"><label htmlFor="companyLegalName">Razón social (pie legal de los correos)</label><input id="companyLegalName" name="companyLegalName" type="text" defaultValue={general.companyLegalName} />{general.companyLegalName.startsWith("[") && <span className="hint" style={{ color: "var(--aviso)" }}>Pendiente de la empresa: complételo antes de activar el envío real.</span>}</div>
            <div className="field full"><label htmlFor="siteUrl">Sitio público</label><input id="siteUrl" name="siteUrl" type="url" defaultValue={general.siteUrl} /></div>
            <div className="field"><label htmlFor="senderName">Firma por defecto (si el contacto no tiene responsable)</label><input id="senderName" name="senderName" type="text" defaultValue={general.senderName} /></div>
            <div className="field"><label htmlFor="senderTitle">Cargo o área de la firma por defecto</label><input id="senderTitle" name="senderTitle" type="text" defaultValue={general.senderTitle} /></div>
            <div className="field"><label htmlFor="replyTo">Responder a</label><input id="replyTo" name="replyTo" type="email" defaultValue={general.replyTo} /></div>
            <div className="field"><label htmlFor="bookingUrl">Calendario de reservas (D4)</label><input id="bookingUrl" name="bookingUrl" type="url" defaultValue={general.bookingUrl} /></div>
            <div className="field full"><label htmlFor="testDomains">Dominios de prueba (excluidos de dashboards)</label><input id="testDomains" name="testDomains" type="text" defaultValue={general.testDomains.join(", ")} /></div>
          </section>
          <section className="card form-grid">
            <h2 className="full">SLA, frecuencia y metas</h2>
            <div className="field"><label htmlFor="slaBusinessHours">SLA primer contacto (h hábiles)</label><input id="slaBusinessHours" name="slaBusinessHours" type="number" defaultValue={general.slaBusinessHours} /></div>
            <div className="field"><label htmlFor="reassignBusinessHours">Reasignar después de (h hábiles)</label><input id="reassignBusinessHours" name="reassignBusinessHours" type="number" defaultValue={general.reassignBusinessHours} /></div>
            <div className="field"><label htmlFor="businessStart">Inicio de jornada</label><input id="businessStart" name="businessStart" type="text" defaultValue={general.businessStart} /></div>
            <div className="field"><label htmlFor="businessEnd">Fin de jornada</label><input id="businessEnd" name="businessEnd" type="text" defaultValue={general.businessEnd} /></div>
            <label className="checkbox full"><input type="checkbox" name="autoReassign" defaultChecked={general.autoReassign} /> Reasignar automáticamente al vencer el plazo</label>
            <div className="field"><label htmlFor="sendWindowStart">Envíos desde (hora)</label><input id="sendWindowStart" name="sendWindowStart" type="number" defaultValue={general.sendWindowStart} /></div>
            <div className="field"><label htmlFor="sendWindowEnd">Envíos hasta (hora)</label><input id="sendWindowEnd" name="sendWindowEnd" type="number" defaultValue={general.sendWindowEnd} /></div>
            <div className="field"><label htmlFor="frequencyDays">Máx. 1 correo automatizado cada (días)</label><input id="frequencyDays" name="frequencyDays" type="number" defaultValue={general.frequencyDays} /></div>
            <div className="field"><label htmlFor="inactivityDays">WF-06 tras (días sin engagement)</label><input id="inactivityDays" name="inactivityDays" type="number" defaultValue={general.inactivityDays} /></div>
            <div className="field"><label htmlFor="bofuAfterDays">B2 del track MQL (días)</label><input id="bofuAfterDays" name="bofuAfterDays" type="number" defaultValue={general.bofuAfterDays} /></div>
            <div className="field"><label htmlFor="abmNoActivityDays">Alerta Tier 1 sin actividad (días)</label><input id="abmNoActivityDays" name="abmNoActivityDays" type="number" defaultValue={general.abmNoActivityDays} /></div>
            <div className="field"><label htmlFor="campaignStart">Inicio del periodo de 90 días</label><input id="campaignStart" name="campaignStart" type="date" defaultValue={general.campaignStart} /></div>
            <div className="field"><label htmlFor="goalLeads">Meta leads</label><input id="goalLeads" name="goalLeads" type="number" defaultValue={general.goalLeads} /></div>
            <div className="field"><label htmlFor="goalMql">Meta MQL</label><input id="goalMql" name="goalMql" type="number" defaultValue={general.goalMql} /></div>
            <div className="field"><label htmlFor="goalDemos">Meta demos</label><input id="goalDemos" name="goalDemos" type="number" defaultValue={general.goalDemos} /></div>
            <div className="field full"><label className="checkbox"><input type="checkbox" name="weeklyReportEnabled" defaultChecked={general.weeklyReportEnabled} /> Enviar el informe semanal a la gerencia (lunes desde las 08:00)</label></div>
            <div className="field full"><label htmlFor="managementEmails">Destinatarios del informe semanal</label><input id="managementEmails" name="managementEmails" type="text" placeholder="gerencia@empresa.ec, socio@empresa.ec" defaultValue={general.managementEmails.join(", ")} /><span className="hint">Separados por coma. Vista previa en Administración → Informe semanal.</span></div>
            <div className="full"><SubmitButton>Guardar</SubmitButton></div>
          </section>
        </form>
      )}

      {tab === "envio" && (
        <section className="card" style={{ maxWidth: 760 }}>
          <h2>Servidor de correo (SMTP)</h2>
          <dl className="kv mt">
            <dt>Estado</dt><dd>{smtp.configured ? <Badge tone="ok">Configurado: envío real</Badge> : <Badge tone="warn">Modo prueba: los correos quedan en la bandeja</Badge>}</dd>
            <dt>Servidor</dt><dd>{smtp.host ?? "—"}:{smtp.port} {smtp.secure ? "(TLS)" : "(STARTTLS)"}</dd>
            <dt>Remitente</dt><dd>{smtp.from ?? "—"}</dd>
            <dt>Usuario</dt><dd>{smtp.user ?? "—"}</dd>
          </dl>
          <p className="small mt">Las credenciales se configuran solo en el servidor (variables SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASSWORD, SMTP_FROM_EMAIL). Nunca se guardan en la base de datos ni se muestran aquí. Antes de activar: SPF, DKIM y DMARC del dominio agtech.ec.</p>
          <form action={testSmtpAction} className="mt"><SubmitButton className="btn btn-secondary">Probar conexión</SubmitButton></form>
        </section>
      )}

      {tab === "web" && (
        <form action={saveWebAction} className="grid grid-2">
          <section className="card form-grid">
            <h2 className="full">Clasificación de páginas</h2>
            <p className="small full">Una regla por línea: <span className="mono">prefijo | grupo | tipo</span>. Tipos: producto (suma PRODUCT_VIEWED, +3 cada 7 días), contenido (lectura de artículos y recursos), conversion, institucional, otro. «/*» al final abarca las subpáginas; gana la regla más específica. Actualícelas cuando cambien las páginas del sitio.</p>
            <div className="field full"><label htmlFor="rules">Reglas</label><textarea id="rules" name="rules" rows={16} className="mono" defaultValue={web.rules} /></div>
            <div className="field full"><label htmlFor="highIntent">Páginas de alta intención (aviso si las visita en 2 días distintos de una semana)</label><input id="highIntent" name="highIntent" type="text" defaultValue={web.highIntent.join(", ")} /></div>
          </section>
          <section className="card form-grid">
            <h2 className="full">Señales, avisos y retención</h2>
            <label className="checkbox full"><input type="checkbox" name="enabled" defaultChecked={web.enabled} /> Registrar la actividad web (solo visitantes que aceptaron cookies analíticas)</label>
            <label className="checkbox full"><input type="checkbox" name="alertReturningHandoff" defaultChecked={web.alertReturningHandoff} /> Avisar al responsable cuando un lead con demo o contacto sin atender vuelve al sitio</label>
            <div className="field"><label htmlFor="readSeconds">Lectura de un artículo: segundos visibles</label><input id="readSeconds" name="readSeconds" type="number" defaultValue={web.readSeconds} /></div>
            <div className="field"><label htmlFor="readScroll">… o % de desplazamiento</label><input id="readScroll" name="readScroll" type="number" defaultValue={web.readScroll} /></div>
            <div className="field"><label htmlFor="anonymousEventsDays">Páginas de visitantes anónimos (días)</label><input id="anonymousEventsDays" name="anonymousEventsDays" type="number" defaultValue={web.anonymousEventsDays} /></div>
            <div className="field"><label htmlFor="anonymousVisitorDays">Visitante anónimo sin visitas (días)</label><input id="anonymousVisitorDays" name="anonymousVisitorDays" type="number" defaultValue={web.anonymousVisitorDays} /></div>
            <div className="field"><label htmlFor="contactEventsDays">Páginas de contactos (días)</label><input id="contactEventsDays" name="contactEventsDays" type="number" defaultValue={web.contactEventsDays} /></div>
            <p className="small full muted">Sin consentimiento de analítica, o con «Global Privacy Control» activo en el navegador, el sitio no crea la cookie agrodevec_vid ni envía visitas. Si la persona retira el consentimiento se borran su visitante y sus páginas. Detalle en MKT-15.</p>
            <div className="full"><SubmitButton>Guardar</SubmitButton></div>
          </section>
        </form>
      )}

      {tab === "integracion" && (
        <section className="card" style={{ maxWidth: 860 }}>
          <h2>Integración con el sitio (apps/marketing)</h2>
          <dl className="kv mt">
            <dt>URL pública del CRM</dt><dd className="mono">{env.publicUrl}</dd>
            <dt>Clave de integración</dt><dd>{env.ingestSecret.length >= 32 ? <Badge tone="ok">Configurada</Badge> : <Badge tone="bad">Falta CRM_INGEST_SECRET (32+ caracteres)</Badge>}</dd>
            <dt>Cron del motor</dt><dd>{env.cronSecret.length >= 32 ? <Badge tone="ok">Configurado</Badge> : <Badge tone="warn">Falta CRM_CRON_SECRET</Badge>} · GET {env.publicUrl}/api/cron cada 5 minutos con «Authorization: Bearer …»</dd>
            <dt>Endpoints firmados</dt><dd className="mono small">/api/ingest/pending (+ /confirm, /status, /resend) · /api/ingest/web (+ /forget) · /api/ingest/consent · /api/ingest/lead · /api/ingest/diagnosis · /api/ingest/event · /api/ingest/preferences</dd>
            <dt>Públicos</dt><dd className="mono small">/r/… (clics) · /preferencias?t=… · /api/public/unsubscribe/… · /api/health</dd>
          </dl>
          <p className="small mt">El sitio firma cada envío con HMAC-SHA256 (cabeceras x-crm-timestamp y x-crm-signature). En el sitio se configuran CRM_URL y la misma CRM_INGEST_SECRET. Ver docs/marketing/MKT-14-CRM.md.</p>
        </section>
      )}

      {tab === "asistente" && (
        <div className="grid grid-2">
          <section className="card">
            <h2>Clave del asistente de IA</h2>
            <p className="small">Conecta Claude con el CRM a través del conector «CRM Terra Link» (MCP). Es de <strong>uso personal</strong>: actúa con su usuario de superusuario y cada consulta o acción queda en la Auditoría a su nombre.</p>
            {newKey && (
              <p className="notice warn" role="status">
                Su clave: <code style={{ fontSize: 14, wordBreak: "break-all" }}>{newKey}</code><br />Cópiela ahora en el conector: se muestra solo durante 2 minutos y el CRM no la guarda (solo su huella). No la comparta ni la envíe por correo.
              </p>
            )}
            <table className="t mt">
              <tbody>
                <tr><th>Estado</th><td>{meRow?.assistantKeyHash ? <Badge tone="ok">Activa</Badge> : <Badge tone="info">Sin clave</Badge>}</td></tr>
                {meRow?.assistantKeyHash && <tr><th>Clave</th><td><code>{meRow.assistantKeyHint}</code></td></tr>}
                {meRow?.assistantKeyHash && <tr><th>Creada</th><td>{fmtDate(meRow.assistantKeyCreatedAt, true)}</td></tr>}
                {meRow?.assistantKeyHash && <tr><th>Último uso</th><td>{meRow.assistantKeyLastUsedAt ? fmtDate(meRow.assistantKeyLastUsedAt, true) : "Aún no se ha usado"}</td></tr>}
              </tbody>
            </table>
            <div className="row mt">
              <form action={generateAssistantKeyAction}><SubmitButton confirm={meRow?.assistantKeyHash ? "La clave actual dejará de funcionar. ¿Generar una nueva?" : undefined}>{meRow?.assistantKeyHash ? "Generar una clave nueva (reemplaza la actual)" : "Generar clave"}</SubmitButton></form>
              {meRow?.assistantKeyHash && <form action={revokeAssistantKeyAction}><SubmitButton className="btn btn-danger" confirm="¿Revocar la clave? El asistente dejará de tener acceso al CRM de inmediato.">Revocar clave</SubmitButton></form>}
            </div>
          </section>
          <section className="card">
            <h2>Qué puede hacer el asistente</h2>
            <ul className="small">
              <li><strong>Consultar:</strong> resumen del día, equipo, contactos, tareas, oportunidades e indicadores. Correos y teléfonos llegan ocultos salvo que los pida.</li>
              <li><strong>Actuar (pide su confirmación en Claude):</strong> crear, cerrar o posponer tareas; registrar llamadas y reuniones; mover oportunidades; asignar responsables; avisar al equipo (aviso en el CRM y por correo).</li>
              <li><strong>Nunca:</strong> borrar, exportar en masa, enviar correos a contactos, cambiar consentimientos, usuarios ni esta configuración.</li>
            </ul>
            <p className="small mt">Lo que consulta sale hacia el proveedor de IA (datos personales, LOPDP): use un plan de Claude que no entrene con sus datos. Si pierde el equipo o sospecha un uso indebido, revoque la clave: el acceso se corta al instante.</p>
          </section>
        </div>
      )}
    </>
  );
}
