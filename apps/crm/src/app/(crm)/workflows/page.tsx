import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, desc, eq, gte, lte } from "drizzle-orm";
import { db } from "@/db";
import { contacts, engineRuns, enrollments } from "@/db/schema";
import { SubmitButton } from "@/components/SubmitButton";
import { Badge, Flash, PageHead } from "@/components/ui";
import { can, requireUser } from "@/lib/auth/session";
import { runEngine } from "@/lib/engine/run";
import { WORKFLOW_STEPS, workflowCounts } from "@/lib/engine/workflows";
import { getSetting } from "@/lib/settings";
import { fmtDate } from "@/lib/time/business";
import { audit } from "@/lib/util/audit";
import { describeEngine } from "@/lib/engine/summary-labels";
import { back } from "@/lib/util/form";

export const metadata: Metadata = { title: "Workflows" };

async function runNow() {
  "use server";
  const user = await requireUser(["MARKETING"]);
  const r = await runEngine("manual");
  await audit("engine.run", { userId: user.id, detail: r as unknown as Record<string, unknown> });
  if (r.skipped) back("/workflows", { error: "El motor ya se está ejecutando. Intente en un minuto." });
  back("/workflows", { ok: `Motor ejecutado: ${describeEngine(r.summary)}.` });
}

export default async function WorkflowsPage({ searchParams }: PageProps<"/workflows">) {
  const user = await requireUser();
  const sp = await searchParams;
  const general = await getSetting("general");
  const scoring = await getSetting("scoring");
  const [counts, runs, upcoming] = await Promise.all([
    workflowCounts(),
    db.select().from(engineRuns).orderBy(desc(engineRuns.startedAt)).limit(10),
    db
      .select({ e: enrollments, name: contacts.firstName, last: contacts.lastName, company: contacts.company })
      .from(enrollments)
      .innerJoin(contacts, eq(contacts.id, enrollments.contactId))
      .where(and(eq(enrollments.status, "ACTIVE"), gte(enrollments.nextRunAt, new Date(Date.now() - 86_400_000)), lte(enrollments.nextRunAt, new Date(Date.now() + 7 * 86_400_000))))
      .orderBy(asc(enrollments.nextRunAt))
      .limit(40),
  ]);
  const c = (wf: string, st: string) => counts.find((x) => x.workflow === wf && x.status === st)?.n ?? 0;
  const WF = [
    { id: "WF-01", title: "Captación y registro", unit: "Contacto + cuenta", how: "Automático en cada formulario del sitio: valida, deduplica por correo, crea o actualiza el contacto, asocia la cuenta por dominio, calcula ICP y score inicial, asigna segmento y decide la ruta.", live: "—" },
    { id: "WF-02", title: "Nurturing educativo", unit: "Contacto", how: `30 días, 10 correos (n00 transaccional + n01…n09). Solo con opt-in. Máx. 1 correo automatizado cada ${general.frequencyDays} días sumando workflows. Módulos por segmento en los correos 2 y 6.`, live: `${c("WF-02", "ACTIVE")} activos · ${c("WF-02", "PAUSED")} pausados` },
    { id: "WF-03", title: "Diagnóstico y track MQL (BOFU)", unit: "Contacto + cuenta", how: `El diagnóstico recalcula el score y la cuenta. Al llegar a MQL (≥ ${scoring.thresholds.mql} + ICP) sale de WF-02 y recibe B1 (diagnóstico o demo) y B2 a los ${general.bofuAfterDays} días.`, live: `${c("WF-03", "ACTIVE")} activos` },
    { id: "WF-04", title: "Conversión BOFU", unit: "Contacto + oportunidad", how: `Demo, contacto, intención o SQL → pausa nurturing, ficha de handoff, asignación, aviso, D1. SLA ${general.slaBusinessHours} h hábiles; reasignación a las ${general.reassignBusinessHours} h. D3 automático 24 h antes.`, live: "Ver Demos y handoff" },
    { id: "WF-05", title: "ABM", unit: "Cuenta", how: `Cuentas con Account Score ≥ ${scoring.thresholds.abmEligible} generan aviso para decidir Tier. Tier 1 con estrategia activa pausa el nurturing de sus contactos. Alerta si un Tier 1 pasa ${general.abmNoActivityDays} días sin actividad.`, live: "Ver Cuentas ABM" },
    { id: "WF-06", title: "Re-engagement", unit: "Contacto", how: `${general.inactivityDays} días sin engagement significativo → R1 (día 0), R2 (día 7), R3 (día 15). Sin respuesta al día 20 → INACTIVE (se conserva, sin automatizaciones frecuentes).`, live: `${c("WF-06", "ACTIVE")} activos` },
  ];
  return (
    <>
      <PageHead
        title="Workflows y motor"
        sub="Prioridad (MKT-00 §7): MARKETING_SUPPRESSED → STOP · intención crítica o ventas activas → WF-04 · ABM Tier 1 → WF-05 · MQL → WF-03 · nurturing → WF-02 · inactivo → WF-06. Una condición superior pausa a la inferior."
        actions={can(user, ["MARKETING"]) ? <form action={runNow}><SubmitButton pendingText="Ejecutando…">Ejecutar motor ahora</SubmitButton></form> : null}
      />
      <Flash sp={sp} />
      <div className="grid grid-3">
        {WF.map((w) => (
          <section className="card" key={w.id}>
            <div className="row-between"><h2>{w.id} · {w.title}</h2><Badge tone="brand">{w.unit}</Badge></div>
            <p className="small mt">{w.how}</p>
            <p className="small"><strong>{w.live}</strong></p>
            {w.id in WORKFLOW_STEPS && (
              <details className="box">
                <summary>Pasos y plantillas</summary>
                <ol className="small" style={{ paddingLeft: 18 }}>
                  {WORKFLOW_STEPS[w.id as keyof typeof WORKFLOW_STEPS].map((s, i) => {
                    const sample = s.template({ contact: { segment: "exportador" } as never, hasDiagnosis: false, downloaded: new Set() });
                    return <li key={i}>Día {s.day}: {sample ? <Link href={`/correos/plantillas/${sample}`}>{sample.replace("_exportador", "_{segmento}")}</Link> : "evaluación final"}</li>;
                  })}
                </ol>
              </details>
            )}
          </section>
        ))}
      </div>
      <div className="grid grid-2 mt">
        <section className="card">
          <h2>Próximos envíos (7 días)</h2>
          <table className="t mt">
            <thead><tr><th>Contacto</th><th>Workflow</th><th className="num">Paso</th><th>Programado</th></tr></thead>
            <tbody>
              {upcoming.map(({ e, name, last, company }) => <tr key={e.id}><td><Link href={`/contactos/${e.contactId}`}>{name} {last}</Link><div className="small muted">{company}</div></td><td>{e.workflow}</td><td className="num">{e.step + 1}</td><td className="small">{fmtDate(e.nextRunAt, true)}</td></tr>)}
              {!upcoming.length && <tr><td colSpan={4} className="empty">Nada programado.</td></tr>}
            </tbody>
          </table>
        </section>
        <section className="card">
          <h2>Ejecuciones del motor</h2>
          <p className="small muted">Se ejecuta cada 5 minutos (cron) o con el botón. Ventana de envío {general.sendWindowStart}:00–{general.sendWindowEnd}:00, hora de Ecuador.</p>
          <table className="t mt">
            <thead><tr><th>Inicio</th><th>Origen</th><th>Resumen</th></tr></thead>
            <tbody>
              {runs.map((r) => <tr key={r.id}><td className="small">{fmtDate(r.startedAt, true)}</td><td className="small">{({ cron: "Programado", manual: "Manual", autorun: "Automático", script: "Script" } as Record<string, string>)[r.trigger] ?? r.trigger}</td><td className="small">{r.error ? <Badge tone="bad">Error</Badge> : null} {describeEngine(r.summary)}</td></tr>)}
              {!runs.length && <tr><td colSpan={3} className="empty">Aún no se ha ejecutado.</td></tr>}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}
