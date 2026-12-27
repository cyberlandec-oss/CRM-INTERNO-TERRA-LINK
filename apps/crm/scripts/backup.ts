/** Respaldo manual o programado (cron del sistema): `npm run backup`. Requiere DATABASE_URL y BACKUP_DIR. */
import { runBackup } from "@/lib/backup";

runBackup().then((r) => {
  if (r.ok) console.log(`Respaldo ${r.file.name} · ${r.file.bytes} bytes · ${r.tables} tablas · eliminadas ${r.removed.length} copias antiguas`);
  else { console.error(`Respaldo fallido: ${r.error}`); process.exitCode = 1; }
});
