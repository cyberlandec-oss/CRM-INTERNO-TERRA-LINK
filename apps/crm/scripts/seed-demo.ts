/**
 * Datos de DEMOSTRACIÓN para revisar el CRM (todo ficticio: personas, empresas y dominios .demo).
 * Uso: DATABASE_URL apuntando a una base VACÍA y aparte (p. ej. terra_link_crm_demo), luego
 *   npm run db:deploy && npm run db:seed && npm run db:seed:demo
 * Crea 4 usuarios de prueba (uno por rol) con la contraseña de DEMO_PASSWORD. Nunca usar en producción.
 */
import { randomUUID } from "node:crypto";
import { count, eq, sql } from "drizzle-orm";
import { db, getPool } from "@/db";
import { accounts, contacts, handoffs, users, type Role } from "@/db/schema";
import { hashPassword } from "@/lib/auth/password";
import { recomputeAccount } from "@/lib/engine/accounts";
import { recordEvent } from "@/lib/engine/events";
import { logActivity, scheduleDemo, setHandoffStatus } from "@/lib/engine/handoff";
import { applyPreference, ingestDiagnosis, ingestLead, type LeadPayload } from "@/lib/engine/ingest";
import { afterChange } from "@/lib/engine/lifecycle";
import { runEngine } from "@/lib/engine/run";
import { getSetting, saveSetting } from "@/lib/settings";
import { ACCOUNT_CRITERIA } from "@/lib/scoring/config";

const PASSWORD = process.env.DEMO_PASSWORD ?? "";
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)];

const FIRST = ["Ana", "Luis", "Carla", "Pedro", "Sofía", "Diego", "Valeria", "Andrés", "Camila", "Jorge", "Paula", "Mateo", "Daniela", "Ricardo", "Gabriela", "Fernando", "Lucía", "Esteban", "María", "Javier", "Isabel", "Tomás", "Elena", "Martín"];
const LAST = ["Andrade", "Vera", "Mora", "Salazar", "Ortiz", "Cevallos", "Paredes", "Ruiz", "Villacís", "Zambrano", "Torres", "Aguirre", "Benítez", "Cárdenas"];
const COMPANIES: [string, string, string][] = [
  ["Northstar Studio (demo)", "northstar.demo", "servicios"],
  ["Brightline Software (demo)", "brightline.demo", "tecnologia"],
  ["Cedar Works (demo)", "cedarworks.demo", "manufactura"],
  ["Open Market Group (demo)", "openmarket.demo", "comercio"],
  ["Fieldnote Consulting (demo)", "fieldnote.demo", "profesional"],
  ["Waypoint Creative (demo)", "waypoint.demo", "servicios"],
  ["Goodday Systems (demo)", "goodday.demo", "tecnologia"],
  ["Common Ground Supply (demo)", "commonground.demo", "comercio"],
  ["Arbor Manufacturing (demo)", "arborworks.demo", "manufactura"],
  ["Clearpath Advisors (demo)", "clearpath.demo", "profesional"],
  ["Signal House (demo)", "signalhouse.demo", "servicios"],
  ["Evergreen Commerce (demo)", "evergreen.demo", "comercio"],
];
const TITLES = ["Gerente general", "Jefe de calidad", "Coordinadora de exportaciones", "Gerente de sostenibilidad", "Analista de compras", "Jefe de acopio", "Directora comercial", "Asistente administrativo", "Head of sourcing", "Técnico de campo"];
const SOURCES: Record<string, string>[] = [
  { utm_source: "linkedin", utm_medium: "organic", utm_campaign: "brand_awareness_2026q4", utm_content: "carousel_a" },
  { utm_source: "linkedin", utm_medium: "organic", utm_campaign: "lead_generation_2026q4", utm_content: "post_audience" },
  { utm_source: "google", utm_medium: "organic", utm_campaign: "website_content_2026q4", utm_content: "blog_marketing" },
  { utm_source: "event", utm_medium: "qr", utm_campaign: "networking_2026q4", utm_content: "event_booth" },
  { utm_source: "email", utm_medium: "email", utm_campaign: "nurturing_2026q4", utm_content: "email_followup" },
  {},
];
const CTAS = ["hero_contact", "hero_services", "segment_small", "segment_growing", "services_contact", "final_contact", "solutions_contact"];

function lead(i: number, type: LeadPayload["type"], extra: Partial<LeadPayload> = {}): LeadPayload {
  const [company, domain, companyType] = COMPANIES[i % COMPANIES.length];
  const first = FIRST[i % FIRST.length];
  const last = LAST[(i * 5) % LAST.length];
  const utms = pick(SOURCES);
  const market = companyType === "manufactura" ? "global" : pick(["ecuador", "latam", "norteamerica", "europa", "global", "otro"]);
  return {
    requestId: randomUUID(),
    type,
    firstName: first,
    lastName: last,
    company,
    jobTitle: pick(TITLES),
    email: `${first.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")}.${i}@${domain}`,
    companyType,
    market,
    businessNeed: pick(["generar_contactos", "organizar_campanas", "mejorar_seguimiento", "medir_resultados"]),
    consent: true,
    privacyPolicyVersion: "2026-10-04",
    marketingOptIn: rnd() > 0.2,
    attribution: { first_touch: { utms, page: "/", at: new Date().toISOString() }, last_touch: { utms, page: "/", cta_id: pick(CTAS) } },
    ...extra,
  };
}

const ANSWERS = (strong: boolean, next: string) => ({
  a1_customers: strong ? "gt2000" : pick(["50_500", "500_2000"]),
  a2_leads: strong ? "500_2000" : "50_500",
  a3_team_size: strong ? "2_5" : "1",
  b1_activities: strong ? ["lead_generation", "content", "opportunities"] : ["lead_generation"],
  b2_shared_system: pick(["si", "parcial", "no"]),
  b3_history: pick(["si", "lento", "no"]),
  b4_ownership: pick(["si", "parcial", "no"]),
  c1_audience: pick(["documented", "some", "none"]),
  c2_calendar: pick(["sistema", "archivos", "papel"]),
  c3_messaging: pick(["ocasional", "no"]),
  d1_attribution: strong ? "most" : pick(["few", "some", "none"]),
  d2_reporting: strong ? "regular" : pick(["sometimes", "no"]),
  d3_channels: pick(["parcial", "no"]),
  d4_alignment: pick(["informal", "no"]),
  e1_tools: pick(["papel", "excel", "erp"]),
  e2_connected_tools: pick(["si", "quiza", "no"]),
  e3_evaluation: strong ? "activo" : "considerando",
  f1_priority: pick(["leads", "audiences", "followup", "measurement"]),
  f2_timeline: strong ? "lt3" : "gt6",
  f3_next_step: next,
});

async function shiftContact(id: string, days: number) {
  const iv = `${days} days`;
  await db.execute(sql`UPDATE contacts SET created_at = created_at - ${iv}::interval, first_conversion_at = first_conversion_at - ${iv}::interval, last_conversion_at = last_conversion_at - ${iv}::interval, consent_at = consent_at - ${iv}::interval, last_meaningful_engagement_at = last_meaningful_engagement_at - ${iv}::interval, mql_at = mql_at - ${iv}::interval, sql_at = sql_at - ${iv}::interval WHERE id = ${id}`);
  await db.execute(sql`UPDATE events SET occurred_at = occurred_at - ${iv}::interval WHERE contact_id = ${id}`);
  await db.execute(sql`UPDATE email_messages SET created_at = created_at - ${iv}::interval, sent_at = sent_at - ${iv}::interval WHERE contact_id = ${id}`);
  await db.execute(sql`UPDATE diagnoses SET created_at = created_at - ${iv}::interval WHERE contact_id = ${id}`);
  await db.execute(sql`UPDATE enrollments SET started_at = started_at - ${iv}::interval, next_run_at = next_run_at - ${iv}::interval WHERE contact_id = ${id}`);
  await db.execute(sql`UPDATE handoffs SET requested_at = requested_at - ${iv}::interval, sla_due_at = sla_due_at - ${iv}::interval, reassign_due_at = reassign_due_at - ${iv}::interval, created_at = created_at - ${iv}::interval WHERE contact_id = ${id}`);
}

async function main() {
  if (PASSWORD.length < 12) throw new Error("Defina DEMO_PASSWORD (12+ caracteres, letras y números)");
  const [{ n }] = await db.select({ n: count() }).from(contacts);
  if (n > 0 && !process.argv.includes("--force")) throw new Error("La base ya tiene contactos. Use una base vacía y aparte para la demostración.");

  // Usuarios de prueba (uno por rol)
  const hash = await hashPassword(PASSWORD);
  const team: Record<string, string> = {};
  for (const [email, name, role, title] of [
    ["admin@demo.agtech.ec", "Superusuario Demo", "SUPERADMIN", "Administrador del CRM"],
    ["marketing@demo.agtech.ec", "Marta Marketing (demo)", "MARKETING", "Marketing"],
    ["comercial@demo.agtech.ec", "Carlos Comercial (demo)", "COMERCIAL", "Ejecutivo comercial"],
    ["lectura@demo.agtech.ec", "Lucía Lectura (demo)", "LECTURA", "Dirección"],
  ] as [string, string, Role, string][]) {
    const [u] = await db.insert(users).values({ email, name, role, title, passwordHash: hash, mustChangePassword: false }).onConflictDoUpdate({ target: users.email, set: { passwordHash: hash, role, active: true } }).returning();
    team[role] = u.id;
  }
  const general = await getSetting("general");
  const today = new Date(Date.now() - 5 * 3_600_000).toISOString().slice(0, 10);
  const start = new Date(Date.now() - 40 * 86_400_000 - 5 * 3_600_000).toISOString().slice(0, 10);
  await saveSetting("general", { ...general, senderName: "Carlos Comercial (demo)", senderTitle: "Ejecutivo comercial", companyLegalName: "AG TECH EC (demo)", campaignStart: start, sendWindowStart: 0, sendWindowEnd: 24 });
  void today;

  // Cuentas ficticias con criterios ABM
  const lv = ["Alto", "Medio", "Bajo", "Sin dato"];
  for (const [i, [name, domain, type]] of COMPANIES.entries()) {
    const strong = i < 4 || i === 6;
    const criteria = Object.fromEntries(ACCOUNT_CRITERIA.map((c) => [c.code, strong ? (rnd() > 0.25 ? "Alto" : "Medio") : pick(lv)]));
    await db.insert(accounts).values({
      name, domain, segment: type, country: "Ecuador", criteria, source: "Datos ficticios de demostración",
      tier: i < 3 ? "TIER_1" : i < 6 ? "TIER_2" : "NONE", abmStatus: i < 3 ? "CONTACTADA" : "INVESTIGADA", abmActive: i === 0, ownerId: team.COMERCIAL,
      tierReason: i < 3 ? "Demo: organización con prioridad comercial identificada" : null,
    }).onConflictDoNothing();
  }

  // 34 leads del sitio repartidos en 40 días
  const created: string[] = [];
  for (let i = 0; i < 34; i++) {
    const kind = i % 7 === 0 ? "demo" : "contact";
    const r = await ingestLead(lead(i, kind));
    if (r.ok) {
      created.push(r.contactId);
      await shiftContact(r.contactId, Math.floor(2 + rnd() * 36));
    }
  }
  // Diagnósticos (algunos con intención de demo)
  for (let i = 0; i < 9; i++) {
    const strong = i < 4;
    await ingestDiagnosis({ requestId: randomUUID(), contact: lead(i * 3 + 1, "diagnosis"), answers: ANSWERS(strong, strong ? (i % 2 ? "proyecto" : "contacto") : pick(["info", "conversacion", "info"])) });
  }
  // Clics y visitas a soluciones
  const all = await db.select().from(contacts);
  for (const c of all) {
    if (rnd() < 0.55) await recordEvent({ contactId: c.id, type: "PRODUCT_VIEWED", source: "site", data: { page: pick(["/servicios", "/soluciones/small-business", "/integraciones", "/contacto"]) } });
    if (rnd() < 0.4) await recordEvent({ contactId: c.id, type: "EMAIL_CLICKED", source: "email", key: randomUUID(), data: { template: pick(["n01", "n03", "n04"]) } });
    await afterChange(c.id, { meaningful: false });
  }
  // Avanzar las secuencias: varias ejecuciones del motor, moviendo los correos hacia atrás
  for (let k = 0; k < 4; k++) {
    await db.execute(sql`UPDATE email_messages SET created_at = created_at - interval '4 days' WHERE transactional = false`);
    await db.execute(sql`UPDATE enrollments SET next_run_at = now() - interval '1 minute' WHERE status = 'ACTIVE' AND next_run_at < now() + interval '30 days'`);
    await runEngine("script");
  }
  // Clics en correos reales de nurturing
  const mails = await db.execute(sql`SELECT id, contact_id, template_key, token FROM email_messages WHERE workflow = 'WF-02' AND transactional = false`);
  for (const m of mails.rows as { id: string; contact_id: string; template_key: string }[]) {
    if (rnd() < 0.18) {
      await db.execute(sql`UPDATE email_messages SET clicks = 1, first_click_at = created_at + interval '3 hours' WHERE id = ${m.id}`);
      await recordEvent({ contactId: m.contact_id, type: "EMAIL_CLICKED", source: "email", key: m.id, data: { template: m.template_key } });
      await afterChange(m.contact_id, { meaningful: true });
    }
  }
  // Ventas: contactos, demos agendadas y realizadas, oportunidades
  const hs = await db.select().from(handoffs);
  for (const [i, h] of hs.entries()) {
    if (i % 4 === 3) continue; // algunos quedan sin primer contacto (SLA)
    await logActivity({ contactId: h.contactId, handoffId: h.id, type: "llamada", outcome: i % 3 ? "contesto" : "sin_respuesta", userId: team.COMERCIAL, at: new Date(h.requestedAt.getTime() + (i % 2 ? 2 : 6) * 3_600_000) });
    if (i % 3 === 0) continue;
    const when = new Date(Date.now() + (i % 2 ? 2 : -3) * 86_400_000);
    if (when > new Date()) await scheduleDemo(h.id, when, "https://meet.google.com/demo-agtech", team.COMERCIAL, true);
    else {
      await db.update(handoffs).set({ status: "AGENDADA", scheduledFor: when, meetingUrl: "https://meet.google.com/demo-agtech" }).where(eq(handoffs.id, h.id));
      await recordEvent({ contactId: h.contactId, type: "DEMO_SCHEDULED", source: "user", userId: team.COMERCIAL });
      await setHandoffStatus(h.id, i % 5 === 0 ? "NO_ASISTIO" : "REALIZADA", team.COMERCIAL);
    }
  }
  const done = await db.select().from(handoffs).where(eq(handoffs.status, "REALIZADA"));
  const plans = ["piloto", "professional", "business"];
  for (const [i, h] of done.entries()) {
    const [c] = await db.select().from(contacts).where(eq(contacts.id, h.contactId));
    const stage = (["PILOTO", "PROPUESTA", "DESCUBRIMIENTO", "PERDIDA"] as const)[i % 4];
    await db.execute(sql`INSERT INTO opportunities (id, name, account_id, contact_id, stage, plan, amount_usd, next_step, next_step_at, loss_reason, missing_features, owner_id, closed_at)
      VALUES (${randomUUID()}, ${`${c.company} · ${plans[i % 3]}`}, ${c.accountId}, ${c.id}, ${stage}, ${plans[i % 3]}, ${[2500, 8388, 17988][i % 3]}, ${stage === "PERDIDA" ? "Cerrada" : "Enviar propuesta de piloto"}, ${new Date(Date.now() + (i % 2 ? 5 : -2) * 86_400_000)}, ${stage === "PERDIDA" ? "funcion_faltante" : null}, ${JSON.stringify(stage === "PERDIDA" ? ["captura_sin_conexion", "envio_traces"] : i % 2 ? ["sso"] : [])}::jsonb, ${team.COMERCIAL}, ${stage === "PERDIDA" ? new Date() : null})`);
    await recordEvent({ contactId: c.id, accountId: c.accountId, type: "OPPORTUNITY_CREATED", source: "user", userId: team.COMERCIAL });
    await db.update(contacts).set({ lifecycle: "OPPORTUNITY" }).where(eq(contacts.id, c.id));
  }
  // ABM: personas del buying committee en la cuenta Tier 1 principal y actividad
  const [tier1] = await db.select().from(accounts).where(eq(accounts.domain, COMPANIES[0][1]));
  const roles = ["DECISOR", "USUARIO_PRINCIPAL", "SOSTENIBILIDAD_CALIDAD"] as const;
  const people = await db.select().from(contacts).where(eq(contacts.accountId, tier1.id));
  for (const [i, p] of people.slice(0, 3).entries()) await db.update(contacts).set({ buyingRole: roles[i] }).where(eq(contacts.id, p.id));
  await logActivity({ accountId: tier1.id, type: "reunion", outcome: "contesto", body: "Reunión con gerencia y calidad (demo)", userId: team.COMERCIAL });
  // Una baja y una solicitud LOPDP
  const [u] = await db.select().from(contacts).limit(1).offset(5);
  if (u) await applyPreference(u, "baja", "token");
  await db.execute(sql`INSERT INTO data_requests (id, email, kind, notes) VALUES (${randomUUID()}, 'persona@ejemplo.demo', 'acceso', 'Solicitud de demostración')`);
  for (const a of await db.select({ id: accounts.id }).from(accounts)) await recomputeAccount(a.id);
  await runEngine("script");
  await saveSetting("general", { ...(await getSetting("general")), sendWindowStart: 8, sendWindowEnd: 18 });
  console.log(`Demo lista: ${all.length} contactos, ${hs.length} handoffs, ${done.length} oportunidades. Usuarios: admin@, marketing@, comercial@, lectura@demo.agtech.ec`);
  await getPool().end();
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
