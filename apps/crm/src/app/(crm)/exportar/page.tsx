import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Flash, PageHead } from "@/components/ui";
import { SubmitButton } from "@/components/SubmitButton";
import { requireUser } from "@/lib/auth/session";
import { backupDir, backupKeep, listBackups, runBackup } from "@/lib/backup";
import { EXPORTS } from "@/lib/export/crm";
import { fmtDate } from "@/lib/time/business";
import { audit } from "@/lib/util/audit";

export const metadata: Metadata = { title: "Exportar y respaldos" };

async function backupNowAction() {
  "use server";
  const user = await requireUser(["SUPERADMIN"]);
  const r = await runBackup();
  await audit("backup.manual", { userId: user.id, detail: r.ok ? { file: r.file.name, bytes: r.file.bytes, tables: r.tables, removed: r.removed.length } : { error: r.error } });
  redirect(`/exportar?${new URLSearchParams(r.ok ? { ok: `Respaldo creado y verificado: ${r.file.name} (${r.tables} tablas).` } : { error: `No se pudo respaldar: ${r.error}` })}`);
}

const size = (b: number) => (b > 1_048_576 ? `${(b / 1_048_576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export default async function ExportPage({ searchParams }: PageProps<"/exportar">) {
  await requireUser(["SUPERADMIN"]);
  const sp = await searchParams;
  const dir = backupDir();
  const files = listBackups();
  return (
    <>
      <PageHead title="Exportar y respaldos" sub="Descargas en Excel para análisis y respaldo diario automático de la base del CRM. Las descargas contienen datos personales: guárdelas con cuidado (LOPDP). Cada descarga y cada respaldo quedan en Auditoría." />
      <Flash sp={sp} />
      {typeof sp.error === "string" && <p className="notice bad" role="alert">{sp.error}</p>}
      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <section className="card">
          <h2>Exportar a Excel</h2>
          <ul className="stack" style={{ listStyle: "none", padding: 0 }}>
            <li><a className="btn" href="/api/exportar?libro=todo">Libro completo (todas las hojas)</a></li>
            {Object.entries(EXPORTS).map(([k, label]) => <li key={k}><a className="btn ghost" href={`/api/exportar?libro=${k}`}>{label}</a></li>)}
          </ul>
          <p className="hint">Archivo .xlsx con la primera fila fija y filtros. No incluye contraseñas, sesiones ni enlaces de acceso.</p>
        </section>
        <section className="card">
          <h2>Respaldo automático de la base</h2>
          {dir ? (
            <>
              <p className="small">Cada día desde las 02:00 (hora de Ecuador) el motor crea una copia comprimida y verificada. Se guardan las últimas {backupKeep()} copias.</p>
              <table className="t">
                <thead><tr><th>Copia</th><th className="num">Tamaño</th><th>Fecha</th></tr></thead>
                <tbody>
                  {files.map((f) => <tr key={f.name}><td className="small"><code>{f.name}</code></td><td className="num small">{size(f.bytes)}</td><td className="small">{fmtDate(f.at, true)}</td></tr>)}
                  {!files.length && <tr><td colSpan={3} className="empty">Aún no hay copias.</td></tr>}
                </tbody>
              </table>
              <form action={backupNowAction} className="mt"><SubmitButton>Crear respaldo ahora</SubmitButton></form>
              <p className="hint">Las copias quedan en el servidor y no se descargan desde aquí. Para restaurar: <code>pg_restore --clean --dbname=… archivo.dump</code>, siempre primero en una base de prueba.</p>
            </>
          ) : (
            <p className="notice bad">El respaldo automático está apagado: configure <code>BACKUP_DIR</code> (una carpeta fuera del servidor de la aplicación, o que se copie a otro lugar) y, si quiere, <code>BACKUP_KEEP</code>.</p>
          )}
        </section>
      </div>
    </>
  );
}
