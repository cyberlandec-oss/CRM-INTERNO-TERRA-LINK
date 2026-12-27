import "server-only";
import { and, asc, desc, eq, gte, ilike, isNotNull, isNull, lt, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { activities, contacts, handoffs, opportunities, tasks, trials, users, whatsappMessages, type OpportunityStage } from "@/db/schema";
import { afterChange } from "@/lib/engine/lifecycle";
import { createHandoff, logActivity } from "@/lib/engine/handoff";
import { notify } from "@/lib/engine/notify";
import { channelLabel, originOf } from "@/lib/origin";
import { inboundFunnel, originMetrics, salesForecast } from "@/lib/metrics";
import { applyStageChange } from "@/lib/opportunity";
import { LOSS_REASONS, STAGE_LABEL } from "@/lib/options";
import { completeTask, createManualTask, postponeTask } from "@/lib/tasks";
import { addBusinessHours, parseLocalDateTime } from "@/lib/time/business";
import { audit } from "@/lib/util/audit";
import { env } from "@/lib/util/env";
import type { AssistantUser } from "./key";
import { maskEmail, maskPhone, thirdPartyText } from "./mask";
import { parseWhen as parseWhenRaw } from "./when";

/**
 * Herramientas del asistente de IA del CRM (conector MCP de uso personal del superusuario).
 * - Lectura: resumen del día, equipo, contactos, tareas, oportunidades e indicadores; datos personales minimizados.
 * - Acciones de bajo riesgo, con las mismas reglas que la pantalla: crear, cerrar o posponer tareas, registrar
 *   actividades, mover oportunidades, asignar responsable y avisar al equipo. Todas quedan en Auditoría.
 * - Fuera de alcance a propósito: borrar, exportar en masa, enviar correos a contactos, cambiar consentimientos,
 *   usuarios o configuración.
 */
export class AssistantError extends Error {
  constructor(readonly status: number, readonly code: string, message: string) { super(message); }
}
type Args = Record<string, unknown>;
type Handler = (a: Args, u: AssistantUser) => Promise<unknown>;

// ---------------------------------------------------------------- argumentos
const bad = (msg: string) => new AssistantError(422, "ARGUMENTO_INVALIDO", msg);
function parseWhen(v: string | undefined, k: string): Date | undefined {
  const r = parseWhenRaw(v);
  if (r === null) throw bad(`«${k}» debe ser una fecha aaaa-mm-dd o aaaa-mm-ddThh:mm (hora de Ecuador).`);
  return r;
}
function str(a: Args, k: string, max = 200, required = false): string | undefined {
  const v = a[k];
  if (v === undefined || v === null || v === "") { if (required) throw bad(`Falta «${k}».`); return undefined; }
  if (typeof v !== "string") throw bad(`«${k}» debe ser texto.`);
  const t = v.trim();
  if (required && !t) throw bad(`Falta «${k}».`);
  return t.slice(0, max);
}
function num(a: Args, k: string, min: number, max: number): number | undefined {
  const v = a[k];
  if (v === undefined || v === null || v === "") return undefined;
  const n = Number(v);
  if (!Number.isFinite(n) || n < min || n > max) throw bad(`«${k}» debe ser un número entre ${min} y ${max}.`);
  return Math.round(n);
}
const ID = /^[0-9a-f-]{36}$/i;
function idArg(a: Args, k: string, required = true): string | undefined {
  const v = str(a, k, 40, required);
  if (v && !ID.test(v)) throw bad(`«${k}» debe ser un identificador (UUID) devuelto por otra herramienta.`);
  return v;
}
// ---------------------------------------------------------------- utilidades
const link = (path: string) => `${env.publicUrl}${path}`;
const iso = (d: Date | null | undefined) => (d ? d.toISOString() : null);
const name = (c: { firstName: string; lastName: string; company: string | null }) => `${c.firstName} ${c.lastName}`.trim() + (c.company ? ` (${c.company})` : "");
const endOfToday = () => {
  // fin del día en Ecuador (UTC-5)
  const now = new Date(Date.now() - 5 * 3_600_000);
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59) + 5 * 3_600_000);
};

async function activeUsers() {
  return db.select({ id: users.id, name: users.name, email: users.email, role: users.role, title: users.title }).from(users).where(eq(users.active, true)).orderBy(asc(users.name));
}

/** Persona del equipo por id, correo o nombre (único). */
async function resolveUser(ref: string | undefined, k: string) {
  if (!ref) throw bad(`Falta «${k}»: use el id, el correo o el nombre de una persona del equipo (herramienta equipo).`);
  const team = await activeUsers();
  const r = ref.toLowerCase();
  const exact = team.filter((u) => u.id === ref || u.email.toLowerCase() === r || u.name.toLowerCase() === r);
  const hits = exact.length ? exact : team.filter((u) => u.name.toLowerCase().includes(r));
  if (hits.length === 1) return hits[0];
  if (!hits.length) throw new AssistantError(404, "PERSONA_NO_ENCONTRADA", `No hay una persona activa del equipo que coincida con «${ref}».`);
  throw new AssistantError(409, "PERSONA_AMBIGUA", `«${ref}» coincide con varias personas: ${hits.map((u) => `${u.name} (${u.id})`).join(", ")}. Indique el id.`);
}

async function contactOr404(id: string) {
  const [c] = await db.select().from(contacts).where(eq(contacts.id, id));
  if (!c) throw new AssistantError(404, "CONTACTO_NO_ENCONTRADO", "El contacto no existe.");
  return c;
}

// ---------------------------------------------------------------- lectura
const quienSoy: Handler = async (_a, u) => ({ usuario: { id: u.id, nombre: u.name }, crm: env.publicUrl, hora_ecuador: new Date(Date.now() - 5 * 3_600_000).toISOString().slice(0, 16).replace("T", " ") });

const equipo: Handler = async () => {
  const team = await activeUsers();
  const now = new Date();
  const open = await db.select({ ownerId: tasks.ownerId, n: sql<number>`count(*)::int`, overdue: sql<number>`count(*) FILTER (WHERE ${tasks.dueAt} < ${now})::int` })
    .from(tasks).where(isNull(tasks.doneAt)).groupBy(tasks.ownerId);
  const opps = await db.select({ ownerId: opportunities.ownerId, n: sql<number>`count(*)::int` }).from(opportunities).where(isNull(opportunities.closedAt)).groupBy(opportunities.ownerId);
  return team.map((m) => ({
    id: m.id, nombre: m.name, cargo: m.title, rol: m.role,
    tareas_abiertas: open.find((o) => o.ownerId === m.id)?.n ?? 0,
    tareas_vencidas: open.find((o) => o.ownerId === m.id)?.overdue ?? 0,
    oportunidades_abiertas: opps.find((o) => o.ownerId === m.id)?.n ?? 0,
  }));
};

const resumenDelDia: Handler = async () => {
  const now = new Date();
  const eod = endOfToday();
  const tomorrowEnd = new Date(eod.getTime() + 86_400_000);
  const dueTasks = await db.select({ t: tasks, owner: users.name, first: contacts.firstName, last: contacts.lastName, company: contacts.company })
    .from(tasks).leftJoin(users, eq(users.id, tasks.ownerId)).leftJoin(contacts, eq(contacts.id, tasks.contactId))
    .where(and(isNull(tasks.doneAt), lt(tasks.dueAt, eod))).orderBy(asc(tasks.dueAt)).limit(200);
  const byOwner = new Map<string, { persona: string; vencidas: number; hoy: number; tareas: unknown[] }>();
  for (const r of dueTasks) {
    const key = r.owner ?? "Sin responsable";
    const g = byOwner.get(key) ?? { persona: key, vencidas: 0, hoy: 0, tareas: [] };
    if (r.t.dueAt < now) g.vencidas++; else g.hoy++;
    if (g.tareas.length < 8) g.tareas.push({ id: r.t.id, titulo: r.t.title, vence: iso(r.t.dueAt), vencida: r.t.dueAt < now, contacto: r.first ? name({ firstName: r.first, lastName: r.last ?? "", company: r.company }) : null });
    byOwner.set(key, g);
  }
  const demos = await db.select({ h: handoffs, first: contacts.firstName, last: contacts.lastName, company: contacts.company, owner: users.name })
    .from(handoffs).innerJoin(contacts, eq(contacts.id, handoffs.contactId)).leftJoin(users, eq(users.id, handoffs.ownerId))
    .where(and(eq(handoffs.status, "AGENDADA"), gte(handoffs.scheduledFor, new Date(now.getTime() - 3_600_000)), lt(handoffs.scheduledFor, tomorrowEnd))).orderBy(asc(handoffs.scheduledFor));
  const waiting = await db.select({ h: handoffs, first: contacts.firstName, last: contacts.lastName, company: contacts.company, owner: users.name })
    .from(handoffs).innerJoin(contacts, eq(contacts.id, handoffs.contactId)).leftJoin(users, eq(users.id, handoffs.ownerId))
    .where(and(eq(handoffs.status, "SOLICITADA"), isNull(handoffs.firstContactAt), eq(contacts.isTest, false))).orderBy(asc(handoffs.slaDueAt)).limit(30);
  const stuckOpps = await db.select({ o: opportunities, owner: users.name }).from(opportunities).leftJoin(users, eq(users.id, opportunities.ownerId))
    .where(and(isNull(opportunities.closedAt), lt(opportunities.nextStepAt, now))).orderBy(asc(opportunities.nextStepAt)).limit(20);
  const trialsEnding = await db.select({ id: trials.id, contactId: trials.contactId, endsAt: trials.expiresAt, first: contacts.firstName, last: contacts.lastName, company: contacts.company })
    .from(trials).innerJoin(contacts, eq(contacts.id, trials.contactId))
    .where(and(isNotNull(trials.expiresAt), isNull(trials.closedAt), gte(trials.expiresAt, now), lt(trials.expiresAt, new Date(now.getTime() + 2 * 86_400_000)))).limit(20);
  return {
    tareas_por_persona: [...byOwner.values()].sort((a, b) => b.vencidas - a.vencidas),
    demos_hoy_y_manana: demos.map((d) => ({ handoff_id: d.h.id, contacto_id: d.h.contactId, contacto: name({ firstName: d.first, lastName: d.last, company: d.company }), hora: iso(d.h.scheduledFor), responsable: d.owner, abrir: link(`/demos/${d.h.id}`) })),
    solicitudes_sin_primer_contacto: waiting.map((w) => ({ handoff_id: w.h.id, contacto_id: w.h.contactId, contacto: name({ firstName: w.first, lastName: w.last, company: w.company }), es_demo: w.h.isDemo, plazo_sla: iso(w.h.slaDueAt), sla_vencido: w.h.slaDueAt < now, responsable: w.owner })),
    oportunidades_con_proximo_paso_vencido: stuckOpps.map((s) => ({ id: s.o.id, nombre: s.o.name, etapa: STAGE_LABEL[s.o.stage], proximo_paso: s.o.nextStep, debia_ser: iso(s.o.nextStepAt), responsable: s.owner })),
    demos_autoservicio_que_terminan: trialsEnding.map((t) => ({ trial_id: t.id, contacto_id: t.contactId, contacto: name({ firstName: t.first, lastName: t.last, company: t.company }), termina: iso(t.endsAt) })),
  };
};

const buscarContactos: Handler = async (a) => {
  const q = str(a, "texto", 100);
  const lifecycle = str(a, "etapa", 20)?.toUpperCase();
  const limit = num(a, "limite", 1, 50) ?? 20;
  const conds = [
    eq(contacts.isTest, false),
    q ? or(ilike(contacts.firstName, `%${q}%`), ilike(contacts.lastName, `%${q}%`), ilike(contacts.company, `%${q}%`), ilike(contacts.email, `%${q}%`)) : undefined,
    lifecycle && ["LEAD", "MQL", "SQL", "OPPORTUNITY", "CUSTOMER"].includes(lifecycle) ? eq(contacts.lifecycle, lifecycle as "LEAD") : undefined,
  ];
  const owner = str(a, "responsable", 120);
  if (owner) conds.push(eq(contacts.ownerId, (await resolveUser(owner, "responsable")).id));
  if (a.sin_responsable === true) conds.push(isNull(contacts.ownerId));
  const rows = await db.select({ c: contacts, owner: users.name }).from(contacts).leftJoin(users, eq(users.id, contacts.ownerId))
    .where(and(...conds)).orderBy(desc(contacts.leadScore), desc(contacts.createdAt)).limit(limit);
  return rows.map(({ c, owner }) => ({
    id: c.id, nombre: `${c.firstName} ${c.lastName}`, empresa: c.company, cargo: c.jobTitle, correo: maskEmail(c.email),
    etapa: c.lifecycle, puntaje: c.leadScore, responsable: owner, canal_origen: channelLabel(originOf(c).channel), creado: iso(c.createdAt), abrir: link(`/contactos/${c.id}`),
  }));
};

const verContacto: Handler = async (a, u) => {
  const id = idArg(a, "contacto_id")!;
  const full = a.datos_contacto === true;
  const c = await contactOr404(id);
  const [owner] = c.ownerId ? await db.select({ name: users.name }).from(users).where(eq(users.id, c.ownerId)) : [];
  const acts = await db.select({ a: activities, by: users.name }).from(activities).leftJoin(users, eq(users.id, activities.userId)).where(eq(activities.contactId, id)).orderBy(desc(activities.at)).limit(15);
  const openTasks = await db.select({ t: tasks, owner: users.name }).from(tasks).leftJoin(users, eq(users.id, tasks.ownerId)).where(and(eq(tasks.contactId, id), isNull(tasks.doneAt))).orderBy(asc(tasks.dueAt));
  const opps = await db.select().from(opportunities).where(eq(opportunities.contactId, id)).orderBy(desc(opportunities.createdAt));
  const hs = await db.select().from(handoffs).where(eq(handoffs.contactId, id)).orderBy(desc(handoffs.requestedAt)).limit(3);
  const wa = await db.select().from(whatsappMessages).where(eq(whatsappMessages.contactId, id)).orderBy(desc(whatsappMessages.at)).limit(10);
  await audit("assistant.ver_contacto", { userId: u.id, entityType: "contact", entityId: id, detail: { datos_contacto: full } });
  return {
    id: c.id, nombre: `${c.firstName} ${c.lastName}`, empresa: c.company, cargo: c.jobTitle,
    correo: full ? c.email : maskEmail(c.email), telefono: full ? c.phone : maskPhone(c.phone),
    tipo_empresa: c.companyType, mercado: c.market, estado_trazabilidad: c.traceabilityStatus,
    etapa: c.lifecycle, puntaje: c.leadScore, responsable: owner?.name ?? null, canal_origen: channelLabel(originOf(c).channel),
    suprimido_marketing: c.suppressed, correo_verificado: Boolean(c.emailVerifiedAt), visitas_web: c.webPageviews, ultima_visita_web: iso(c.webLastSeenAt),
    actividades_recientes: acts.map(({ a: x, by }) => ({ fecha: iso(x.at), tipo: x.type, resultado: x.outcome, detalle: thirdPartyText(x.body, 300), por: by })),
    tareas_abiertas: openTasks.map(({ t, owner: o }) => ({ id: t.id, titulo: t.title, vence: iso(t.dueAt), responsable: o })),
    oportunidades: opps.map((o) => ({ id: o.id, nombre: o.name, etapa: STAGE_LABEL[o.stage], valor_usd: o.amountUsd, cierre_estimado: iso(o.expectedCloseAt), proximo_paso: o.nextStep, fecha_proximo_paso: iso(o.nextStepAt) })),
    solicitudes: hs.map((h) => ({ id: h.id, es_demo: h.isDemo, estado: h.status, solicitada: iso(h.requestedAt), primer_contacto: iso(h.firstContactAt), demo_agendada: iso(h.scheduledFor) })),
    whatsapp_ultimos_mensajes: wa.reverse().map((m) => ({ fecha: iso(m.at), de: m.fromContact ? "contacto" : "equipo", texto: thirdPartyText(m.body, 300), adjunto: m.media })),
    abrir: link(`/contactos/${c.id}`),
  };
};

const listarTareas: Handler = async (a) => {
  const estado = str(a, "estado", 20) ?? "abiertas";
  const persona = str(a, "persona", 120);
  const limit = num(a, "limite", 1, 100) ?? 40;
  const now = new Date();
  const conds = [
    estado === "hechas" ? isNotNull(tasks.doneAt) : isNull(tasks.doneAt),
    estado === "vencidas" ? lt(tasks.dueAt, now) : estado === "hoy" ? lt(tasks.dueAt, endOfToday()) : undefined,
  ];
  if (!["abiertas", "vencidas", "hoy", "hechas"].includes(estado)) throw bad("«estado» debe ser abiertas, vencidas, hoy o hechas.");
  if (persona && persona !== "todos") conds.push(eq(tasks.ownerId, (await resolveUser(persona, "persona")).id));
  const rows = await db.select({ t: tasks, owner: users.name, first: contacts.firstName, last: contacts.lastName, company: contacts.company })
    .from(tasks).leftJoin(users, eq(users.id, tasks.ownerId)).leftJoin(contacts, eq(contacts.id, tasks.contactId))
    .where(and(...conds)).orderBy(estado === "hechas" ? desc(tasks.doneAt) : asc(tasks.dueAt)).limit(limit);
  return rows.map((r) => ({
    id: r.t.id, titulo: r.t.title, notas: thirdPartyText(r.t.notes, 300), vence: iso(r.t.dueAt), vencida: !r.t.doneAt && r.t.dueAt < now,
    automatica: r.t.kind === "AUTO", responsable: r.owner, contacto_id: r.t.contactId,
    contacto: r.first ? name({ firstName: r.first, lastName: r.last ?? "", company: r.company }) : null, hecha: iso(r.t.doneAt), resolucion: r.t.resolution,
  }));
};

const listarOportunidades: Handler = async (a) => {
  const etapa = str(a, "etapa", 20)?.toUpperCase();
  if (etapa && !(etapa in STAGE_LABEL)) throw bad(`«etapa» debe ser una de: ${Object.keys(STAGE_LABEL).join(", ")}.`);
  const conds = [etapa ? eq(opportunities.stage, etapa as OpportunityStage) : a.incluir_cerradas === true ? undefined : isNull(opportunities.closedAt)];
  const persona = str(a, "responsable", 120);
  if (persona) conds.push(eq(opportunities.ownerId, (await resolveUser(persona, "responsable")).id));
  const rows = await db.select({ o: opportunities, owner: users.name, company: contacts.company }).from(opportunities)
    .leftJoin(users, eq(users.id, opportunities.ownerId)).leftJoin(contacts, eq(contacts.id, opportunities.contactId))
    .where(and(...conds)).orderBy(asc(opportunities.nextStepAt)).limit(num(a, "limite", 1, 100) ?? 50);
  return rows.map(({ o, owner, company }) => ({
    id: o.id, nombre: o.name, empresa: company, etapa: o.stage, etapa_nombre: STAGE_LABEL[o.stage], plan: o.plan, valor_usd: o.amountUsd, probabilidad: o.probability,
    cierre_estimado: iso(o.expectedCloseAt), proximo_paso: o.nextStep, fecha_proximo_paso: iso(o.nextStepAt), vencido: !o.closedAt && o.nextStepAt < new Date(),
    responsable: owner, contacto_id: o.contactId, abrir: link(`/oportunidades?abrir=${o.id}`),
  }));
};

const indicadores: Handler = async (a) => {
  const to = parseWhen(str(a, "hasta", 20), "hasta") ?? new Date();
  const from = parseWhen(str(a, "desde", 20), "desde") ?? new Date(to.getTime() - 30 * 86_400_000);
  if (from >= to) throw bad("«desde» debe ser anterior a «hasta».");
  const f = { from, to };
  const [embudo, origen, proyeccion] = await Promise.all([inboundFunnel(f), originMetrics(f), salesForecast()]);
  return { periodo: { desde: iso(from), hasta: iso(to) }, embudo, origen_de_leads: origen, proyeccion_de_ventas: proyeccion, nota: "Contactos de prueba excluidos. La proyección es una estimación interna, no un compromiso del cliente." };
};

// ---------------------------------------------------------------- acciones
const crearTarea: Handler = async (a, u) => {
  const titulo = str(a, "titulo", 200, true)!;
  const vence = parseWhen(str(a, "vence", 30, true), "vence")!;
  const owner = await resolveUser(str(a, "asignar_a", 120) ?? u.id, "asignar_a");
  const contactId = idArg(a, "contacto_id", false) ?? null;
  if (contactId) await contactOr404(contactId);
  const notas = str(a, "notas", 2000) ?? null;
  const t = await createManualTask({ title: titulo, dueAt: vence, ownerId: owner.id, contactId, notes: notas, createdById: u.id });
  let avisado = false;
  if (owner.id !== u.id && a.avisar !== false) {
    avisado = (await notify({ kind: "tarea_asignada", title: `Nueva tarea de ${u.name}: ${titulo}`, body: `Vence: ${vence.toLocaleString("es-EC", { timeZone: "America/Guayaquil", dateStyle: "medium", timeStyle: "short" })}${notas ? ` · ${notas}` : ""}`, href: contactId ? `/contactos/${contactId}#tareas` : "/tareas", userIds: [owner.id], dedupeKey: `task_assigned:${t.id}`, email: true })) > 0;
  }
  await audit("assistant.crear_tarea", { userId: u.id, entityType: "task", entityId: t.id, detail: { ownerId: owner.id, contactId, avisado } });
  return { tarea_id: t.id, asignada_a: owner.name, vence: iso(vence), avisado_por_correo_y_en_el_crm: avisado, abrir: link("/tareas") };
};

async function taskOr404(id: string) {
  const [t] = await db.select().from(tasks).where(eq(tasks.id, id));
  if (!t) throw new AssistantError(404, "TAREA_NO_ENCONTRADA", "La tarea no existe.");
  return t;
}

const completarTarea: Handler = async (a, u) => {
  const id = idArg(a, "tarea_id")!;
  const t = await taskOr404(id);
  if (t.doneAt) return { tarea_id: id, estado: "ya estaba cerrada", resolucion: t.resolution };
  const descartar = a.descartar === true;
  await completeTask(id, u.id, descartar ? "descartada" : "hecha");
  await audit("assistant.completar_tarea", { userId: u.id, entityType: "task", entityId: id, detail: { descartar } });
  return { tarea_id: id, estado: descartar ? "descartada" : "hecha" };
};

const posponerTarea: Handler = async (a, u) => {
  const id = idArg(a, "tarea_id")!;
  const t = await taskOr404(id);
  if (t.doneAt) throw new AssistantError(409, "TAREA_CERRADA", "La tarea ya está cerrada.");
  const hasta = parseWhen(str(a, "hasta", 30), "hasta");
  const horas = num(a, "horas_habiles", 1, 200);
  let until: Date;
  if (hasta) {
    // Posponer nunca adelanta una tarea.
    if (hasta <= t.dueAt) throw bad("«hasta» debe ser posterior al vencimiento actual de la tarea.");
    until = hasta;
  } else {
    until = addBusinessHours(new Date(Math.max(Date.now(), t.dueAt.getTime())), horas ?? 9);
  }
  await postponeTask(id, until);
  await audit("assistant.posponer_tarea", { userId: u.id, entityType: "task", entityId: id, detail: { until: until.toISOString() } });
  return { tarea_id: id, nuevo_vencimiento: iso(until) };
};

const TIPOS = ["llamada", "correo", "whatsapp", "reunion", "linkedin", "nota"];
const RESULTADOS = ["contesto", "sin_respuesta", "agendo", "intencion", "no_interesado"];
const registrarActividad: Handler = async (a, u) => {
  const id = idArg(a, "contacto_id")!;
  const tipo = str(a, "tipo", 20, true)!;
  if (!TIPOS.includes(tipo)) throw bad(`«tipo» debe ser uno de: ${TIPOS.join(", ")}.`);
  const resultado = str(a, "resultado", 30) ?? null;
  if (resultado && !RESULTADOS.includes(resultado)) throw bad(`«resultado» debe ser uno de: ${RESULTADOS.join(", ")}.`);
  const detalle = str(a, "detalle", 4000) ?? null;
  const at = parseWhen(str(a, "fecha", 30), "fecha") ?? new Date();
  if (at.getTime() > Date.now() + 5 * 60_000) throw bad("Una actividad no puede tener fecha futura: para algo pendiente use crear_tarea.");
  const c = await contactOr404(id);
  await logActivity({ contactId: id, type: tipo, outcome: resultado, body: detalle, userId: u.id, at });
  if (resultado === "intencion") {
    await afterChange(id, { meaningful: true });
    await createHandoff(c, tipo === "whatsapp" ? "whatsapp" : tipo === "correo" ? "respuesta_correo" : "intencion_comercial", { sendConfirmation: false, userId: u.id });
  }
  await afterChange(id);
  await audit("assistant.registrar_actividad", { userId: u.id, entityType: "contact", entityId: id, detail: { tipo, resultado } });
  return { contacto_id: id, registrada: { tipo, resultado, fecha: iso(at) }, abrir: link(`/contactos/${id}`) };
};

const moverOportunidad: Handler = async (a, u) => {
  const id = idArg(a, "oportunidad_id")!;
  const [o] = await db.select().from(opportunities).where(eq(opportunities.id, id));
  if (!o) throw new AssistantError(404, "OPORTUNIDAD_NO_ENCONTRADA", "La oportunidad no existe.");
  const etapa = (str(a, "etapa", 20) ?? o.stage).toUpperCase() as OpportunityStage;
  if (!(etapa in STAGE_LABEL)) throw bad(`«etapa» debe ser una de: ${Object.keys(STAGE_LABEL).join(", ")}.`);
  const motivo = str(a, "motivo_perdida", 30);
  if (etapa === "PERDIDA" && !LOSS_REASONS.some((r) => r.value === motivo)) throw bad(`Para marcarla perdida indique «motivo_perdida»: ${LOSS_REASONS.map((r) => r.value).join(", ")}.`);
  const closed = etapa === "GANADA" || etapa === "PERDIDA";
  const proximo = str(a, "proximo_paso", 300);
  const fechaProximo = parseWhen(str(a, "fecha_proximo_paso", 30), "fecha_proximo_paso");
  const cierre = parseWhen(str(a, "cierre_estimado", 30), "cierre_estimado");
  const prob = num(a, "probabilidad", 0, 100);
  const valor = num(a, "valor_usd", 0, 100_000_000);
  const amount = valor ?? o.amountUsd;
  const expectedCloseAt = cierre ?? o.expectedCloseAt;
  if (!closed && (amount ?? 0) > 0 && !expectedCloseAt) throw bad("Con un valor estimado, indique también «cierre_estimado» para proyectar ventas.");
  await db.update(opportunities).set({
    stage: etapa,
    amountUsd: amount,
    expectedCloseAt,
    probability: prob ?? o.probability,
    nextStep: proximo ?? o.nextStep,
    nextStepAt: fechaProximo ?? o.nextStepAt,
    lossReason: etapa === "PERDIDA" ? motivo! : null,
    closedAt: closed ? o.closedAt ?? new Date() : null,
  }).where(eq(opportunities.id, id));
  await applyStageChange(o, etapa, u.id);
  if (o.contactId) await afterChange(o.contactId);
  await audit("assistant.mover_oportunidad", { userId: u.id, entityType: "opportunity", entityId: id, detail: { de: o.stage, a: etapa, valor_usd: amount, probabilidad: prob ?? o.probability } });
  return { oportunidad_id: id, etapa_anterior: STAGE_LABEL[o.stage], etapa: STAGE_LABEL[etapa], abrir: link(`/oportunidades?abrir=${id}`) };
};

const asignarResponsable: Handler = async (a, u) => {
  const id = idArg(a, "contacto_id")!;
  const c = await contactOr404(id);
  const owner = await resolveUser(str(a, "persona", 120, true), "persona");
  await db.update(contacts).set({ ownerId: owner.id }).where(eq(contacts.id, id));
  let avisado = false;
  if (owner.id !== u.id && a.avisar !== false) {
    avisado = (await notify({ kind: "tarea_asignada", title: `${u.name} le asignó un contacto: ${name(c)}`, body: str(a, "mensaje", 1000) ?? "Revise la ficha y registre el siguiente paso.", href: `/contactos/${id}`, userIds: [owner.id], dedupeKey: `contact_assigned:${id}:${owner.id}:${Date.now()}`, email: true })) > 0;
  }
  await audit("assistant.asignar_responsable", { userId: u.id, entityType: "contact", entityId: id, detail: { de: c.ownerId, a: owner.id, avisado } });
  return { contacto_id: id, responsable: owner.name, avisado_por_correo_y_en_el_crm: avisado };
};

const avisarAlEquipo: Handler = async (a, u) => {
  const titulo = str(a, "titulo", 160, true)!;
  const mensaje = str(a, "mensaje", 2000, true)!;
  const raw = a.personas;
  let ids: string[];
  if (raw === "todos") ids = (await activeUsers()).filter((m) => m.id !== u.id).map((m) => m.id);
  else if (Array.isArray(raw) && raw.length > 0 && raw.length <= 30 && raw.every((x) => typeof x === "string")) ids = [...new Set((await Promise.all(raw.map((r) => resolveUser(r, "personas")))).map((m) => m.id))];
  else throw bad("«personas» debe ser \"todos\" o una lista (máximo 30) de ids, correos o nombres del equipo.");
  if (!ids.length) throw bad("No hay a quién avisar.");
  const contactId = idArg(a, "contacto_id", false);
  if (contactId) await contactOr404(contactId);
  const porCorreo = a.por_correo !== false;
  const n = await notify({ kind: "aviso_gerencia", title: `${u.name}: ${titulo}`, body: mensaje, href: contactId ? `/contactos/${contactId}` : "/avisos", userIds: ids, dedupeKey: `aviso:${u.id}:${Date.now()}`, email: porCorreo });
  await audit("assistant.avisar_al_equipo", { userId: u.id, detail: { personas: ids.length, contactId: contactId ?? null, porCorreo } });
  return { avisados: n, por_correo: porCorreo };
};

export const HANDLERS: Record<string, { write: boolean; run: Handler }> = {
  quien_soy: { write: false, run: quienSoy },
  resumen_del_dia: { write: false, run: resumenDelDia },
  equipo: { write: false, run: equipo },
  buscar_contactos: { write: false, run: buscarContactos },
  ver_contacto: { write: false, run: verContacto },
  listar_tareas: { write: false, run: listarTareas },
  listar_oportunidades: { write: false, run: listarOportunidades },
  indicadores: { write: false, run: indicadores },
  crear_tarea: { write: true, run: crearTarea },
  completar_tarea: { write: true, run: completarTarea },
  posponer_tarea: { write: true, run: posponerTarea },
  registrar_actividad: { write: true, run: registrarActividad },
  mover_oportunidad: { write: true, run: moverOportunidad },
  asignar_responsable: { write: true, run: asignarResponsable },
  avisar_al_equipo: { write: true, run: avisarAlEquipo },
};

