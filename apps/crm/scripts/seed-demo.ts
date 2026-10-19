/**
 * Datos de DEMOSTRACIÓN para revisar el CRM (todo ficticio: personas, empresas y dominios .demo).
 * Uso: DATABASE_URL apuntando a una base VACÍA y aparte (p. ej. terra_link_crm_demo), luego
 *   npm run db:deploy && npm run db:seed && npm run db:seed:demo
 * Crea 4 usuarios de prueba (uno por rol) con la contraseña de DEMO_PASSWORD. Nunca usar en producción.
 */
import { linkVisitor } from "@/lib/engine/web";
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
  ["Cacao del Litoral (demo)", "cacaolitoral.demo", "exportador"],
  ["Exportadora Río Guayas (demo)", "rioguayas.demo", "exportador"],
  ["Procesadora Andina (demo)", "procandina.demo", "procesador"],
  ["Acopio Los Ríos (demo)", "acopiolosrios.demo", "acopiador"],
  ["Cooperativa Fino de Aroma (demo)", "finoaroma.demo", "cooperativa"],
  ["Asociación Esmeraldas Verde (demo)", "esmeraldasverde.demo", "cooperativa"],
  ["Chocolates Europa GmbH (demo)", "chocoeuropa.demo", "importador"],
  ["Cocoa Trading BV (demo)", "cocoatrading.demo", "importador"],
  ["Fábrica Dulce Quito (demo)", "dulcequito.demo", "fabricante"],
  ["Hacienda El Mirador (demo)", "elmirador.demo", "productor"],
  ["Agroexport Manabí (demo)", "agromanabi.demo", "exportador"],
  ["Beneficio San Pedro (demo)", "sanpedro.demo", "procesador"],
];
const TITLES = ["Gerente general", "Jefe de calidad", "Coordinadora de exportaciones", "Gerente de sostenibilidad", "Analista de compras", "Jefe de acopio", "Directora comercial", "Asistente administrativo", "Head of sourcing", "Técnico de campo"];
const SOURCES: Record<string, string>[] = [
  { utm_source: "linkedin", utm_medium: "organico", utm_campaign: "in_eudr_checklist_2026q4", utm_content: "carrusel_a" },
  { utm_source: "linkedin", utm_medium: "organico", utm_campaign: "in_guia_trazabilidad_2026q4", utm_content: "post_parcelas" },
  { utm_source: "google", utm_medium: "organico", utm_campaign: "in_seo_blog_2026q4", utm_content: "blog_eudr_fechas" },
  { utm_source: "evento", utm_medium: "qr", utm_campaign: "in_feria_cacao_2026q4", utm_content: "qr_stand" },
  { utm_source: "email", utm_medium: "email", utm_campaign: "in_nurturing_2026q4", utm_content: "email_n04" },
  {},
];
const CTAS = ["home_hero_demo", "home_hero_diagnosis", "resource_checklist_eudr", "resource_guia_trazabilidad", "eudr_section_cta", "final_cta_demo", "solution_exportadores_demo"];

function lead(i: number, type: LeadPayload["type"], extra: Partial<LeadPayload> = {}): LeadPayload {
  const [company, domain, companyType] = COMPANIES[i % COMPANIES.length];
  const first = FIRST[i % FIRST.length];
  const last = LAST[(i * 5) % LAST.length];
  const utms = pick(SOURCES);
  const market = companyType === "importador" ? "ue" : pick(["ue", "ue", "norteamerica", "otro", "latam", "nacional"]);
  return {
    requestId: randomUUID(),
    type,
    firstName: first,
    lastName: `${last} (demo)`,
    company,
    jobTitle: pick(TITLES),
    email: `${first.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")}.${i}@${domain}`,
    companyType,
    market,
    traceabilityStatus: pick(["sin_sistema", "parcial_manual", "parcial_manual", "mejorar_reemplazar", "sistema_implementado"]),
    consent: true,
    privacyPolicyVersion: "2026-10-04",
    marketingOptIn: rnd() > 0.2,
    attribution: { first_touch: { utms, page: "/", at: new Date().toISOString() }, last_touch: { utms, page: "/", cta_id: pick(CTAS) } },
    ...extra,
  };
}

const ANSWERS = (strong: boolean, next: string) => ({
  a1_volumen: strong ? "gt2000" : pick(["50_500", "500_2000"]),
  a2_proveedores: strong ? "500_2000" : "50_500",
  a3_instalaciones: strong ? "2_5" : "1",
  b1_etapas: strong ? ["acopio", "beneficio", "exportacion"] : ["acopio"],
  b2_lotes: pick(["si", "parcial", "no"]),
  b3_atras: pick(["si", "lento", "no"]),
  b4_adelante: pick(["si", "parcial", "no"]),
  c1_cobertura: pick(["todas_punto", "parte", "ninguna"]),
  c2_almacen: pick(["sistema", "archivos", "papel"]),
  c3_deforestacion: pick(["ocasional", "no"]),
  d1_ue: strong ? "gt50" : pick(["lt10", "10_50", "0"]),
  d2_compradores: strong ? "si_plazo" : pick(["mencion", "no"]),
  d3_documentos: pick(["parcial", "no"]),
  d4_riesgo: pick(["informal", "no"]),
  e1_herramienta: pick(["papel", "excel", "erp"]),
  e2_integracion: pick(["si", "quiza", "no"]),
  e3_evaluando: strong ? "activo" : "considerando",
  f1_problema: pick(["compradores", "geolocalizacion", "lotes", "evidencia"]),
  f2_plazo: strong ? "lt3" : "gt6",
  f3_siguiente: next,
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
  // Nunca en producción: los datos ficticios (p. ej. «Luis Salazar (demo)») aparecerían como leads reales.
  const dbName = (process.env.DATABASE_URL ?? "").split("/").pop()?.split("?")[0] ?? "";
  if (process.env.NODE_ENV === "production" || !/demo|test|prueba/i.test(dbName)) {
    throw new Error(`Los datos de demostración solo se cargan en una base de prueba cuyo nombre contenga «demo», «test» o «prueba» (actual: «${dbName || "sin nombre"}») y nunca con NODE_ENV=production.`);
  }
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
      name, domain, segment: type === "importador" ? "comprador_ue" : type === "productor" ? "otro" : type, country: type === "importador" ? "Países Bajos" : "Ecuador", criteria, source: "Investigación ficticia de demostración",
      tier: i < 3 ? "TIER_1" : i < 6 ? "TIER_2" : "NONE", abmStatus: i < 3 ? "CONTACTADA" : "INVESTIGADA", abmActive: i === 0, ownerId: team.COMERCIAL,
      tierReason: i < 3 ? "Demo: exportador grande con compradores europeos" : null,
    }).onConflictDoNothing();
  }

  // 34 leads del sitio repartidos en 40 días
  const created: string[] = [];
  for (let i = 0; i < 34; i++) {
    const kind = i % 7 === 0 ? "demo" : i % 11 === 0 ? "contact" : "resource";
    const r = await ingestLead(lead(i, kind, kind === "resource" ? { resourceId: i % 2 ? "checklist-eudr" : "guia-trazabilidad" } : {}));
    if (r.ok) {
      created.push(r.contactId);
      await shiftContact(r.contactId, Math.floor(2 + rnd() * 36));
    }
  }
  // Diagnósticos (algunos con intención de demo)
  for (let i = 0; i < 9; i++) {
    const strong = i < 4;
    await ingestDiagnosis({ requestId: randomUUID(), contact: lead(i * 3 + 1, "diagnosis"), answers: ANSWERS(strong, strong ? (i % 2 ? "pilot" : "demo") : pick(["info", "conversation", "info"])) });
  }
  // Clics y visitas a soluciones
  const all = await db.select().from(contacts);
  for (const c of all) {
    if (rnd() < 0.55) await recordEvent({ contactId: c.id, type: "PRODUCT_VIEWED", source: "site", data: { page: pick(["/soluciones/exportadores", "/plataforma", "/precios", "/eudr"]) } });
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
  await seedWeb(all.map((c) => ({ id: c.id, firstConversionAt: c.firstConversionAt })));
  for (const a of await db.select({ id: accounts.id }).from(accounts)) await recomputeAccount(a.id);
  await runEngine("script");
  await saveSetting("general", { ...(await getSetting("general")), sendWindowStart: 8, sendWindowEnd: 18 });
  console.log(`Demo lista: ${all.length} contactos, ${hs.length} handoffs, ${done.length} oportunidades. Usuarios: admin@, marketing@, comercial@, lectura@demo.agtech.ec`);
  await getPool().end();
}
/** MKT-15 · Visitas ficticias con la cookie agtech_vid: anónimas y de contactos (recorrido previo unido). */
async function seedWeb(list: { id: string; firstConversionAt: Date | null }[]) {
  const PAGES: [string, string, string, string][] = [
    ["/", "Inicio", "institucional", "AG TECH EC · Trazabilidad del cacao"], ["/plataforma", "Plataforma", "producto", "Plataforma Terra Link · AG TECH EC"],
    ["/soluciones/exportadores", "Solución por segmento", "producto", "Exportadores y procesadores · AG TECH EC"], ["/precios", "Precios", "producto", "Precios · AG TECH EC"],
    ["/eudr", "EUDR", "producto", "EUDR y cacao · AG TECH EC"], ["/blog/geolocalizacion-y-parcelas", "Artículo del blog", "contenido", "Geolocalización y parcelas · AG TECH EC"],
    ["/blog/expediente-para-el-comprador-europeo", "Artículo del blog", "contenido", "Expediente para el comprador europeo · AG TECH EC"], ["/recursos/checklist-eudr", "Recurso descargable", "contenido", "Checklist EUDR · AG TECH EC"],
    ["/contacto", "Contacto", "conversion", "Contacto · AG TECH EC"], ["/soluciones/cooperativas", "Solución por segmento", "producto", "Acopio y cooperativas · AG TECH EC"],
  ];
  const SOURCES: ({ utms?: Record<string, string>; referrerHost?: string } | null)[] = [
    { utms: { utm_source: "linkedin", utm_medium: "organic", utm_campaign: "in_contenido_2026q4" } }, { referrerHost: "google.com" }, null,
    { utms: { utm_source: "email", utm_medium: "email", utm_campaign: "in_nurturing_2026q4" } }, { referrerHost: "lnkd.in" }, { referrerHost: "google.com" },
  ];
  let seq = 0;
  const rnd = () => { seq = (seq * 9301 + 49297) % 233280; return seq / 233280; };
  async function visit(vid: string, start: Date, sessions: number, contactId: string | null) {
    const src = SOURCES[Math.floor(rnd() * SOURCES.length)];
    await db.execute(sql`INSERT INTO visitors (id, first_seen_at, last_seen_at, first_touch, sessions, pageviews, device) VALUES (${vid}, ${start}, ${start}, ${JSON.stringify({ ...(src ?? {}), landing: "/", at: start.toISOString() })}::jsonb, 0, 0, ${rnd() > 0.4 ? "escritorio" : "movil"})`);
    let t = start.getTime();
    for (let si = 0; si < sessions; si++) {
      const sid = randomUUID();
      const n = 1 + Math.floor(rnd() * 4);
      for (let pi = 0; pi < n; pi++) {
        const [path, group, kind, title] = pi === 0 && si === 0 ? PAGES[[0, 2, 5][Math.floor(rnd() * 3)]] : PAGES[Math.floor(rnd() * PAGES.length)];
        const at = new Date(t);
        await db.execute(sql`INSERT INTO web_events (id, visitor_id, contact_id, session_id, type, path, page_group, title, referrer_host, utms, data, occurred_at)
          VALUES (${randomUUID()}, ${vid}, ${contactId}, ${sid}, 'page_view', ${path}, ${group}, ${title}, ${pi === 0 && si === 0 ? src?.referrerHost ?? null : null}, ${pi === 0 && si === 0 && src?.utms ? JSON.stringify(src.utms) : null}::jsonb, ${JSON.stringify({ kind })}::jsonb, ${at})`);
        if (kind === "contenido" && rnd() > 0.4) {
          await db.execute(sql`INSERT INTO web_events (id, visitor_id, contact_id, session_id, type, path, page_group, title, seconds, scroll, data, occurred_at)
            VALUES (${randomUUID()}, ${vid}, ${contactId}, ${sid}, 'page_engaged', ${path}, ${group}, ${title}, ${20 + Math.floor(rnd() * 160)}, ${30 + Math.floor(rnd() * 70)}, ${JSON.stringify({ kind })}::jsonb, ${new Date(t + 60_000)})`);
        }
        t += 90_000 + Math.floor(rnd() * 120_000);
      }
      t += (1 + Math.floor(rnd() * 3)) * 86_400_000;
    }
    await db.execute(sql`UPDATE visitors SET sessions = ${sessions}, pageviews = (SELECT count(*) FROM web_events WHERE visitor_id = ${vid} AND type = 'page_view'), last_seen_at = (SELECT max(occurred_at) FROM web_events WHERE visitor_id = ${vid}) WHERE id = ${vid}`);
  }
  // Visitantes anónimos (sin formulario)
  for (let i = 0; i < 70; i++) await visit(randomUUID(), new Date(Date.now() - (2 + Math.floor(rnd() * 40)) * 86_400_000), 1 + Math.floor(rnd() * 3), null);
  // Contactos: recorrido antes del formulario, unido como al confirmar el correo
  for (const c of list.slice(0, 16)) {
    if (!c.firstConversionAt) continue;
    const vid = randomUUID();
    const days = 1 + Math.floor(rnd() * 12);
    await visit(vid, new Date(c.firstConversionAt.getTime() - days * 86_400_000), 1 + Math.floor(rnd() * 3), null);
    await linkVisitor(vid, c.id);
  }
  await db.execute(sql`INSERT INTO consent_stats (day, decision, count) VALUES (${new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)}, 'todas', 61), (${new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)}, 'rechazo', 27), (${new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)}, 'personalizado', 9), (${new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)}, 'revocado', 2) ON CONFLICT DO NOTHING`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
