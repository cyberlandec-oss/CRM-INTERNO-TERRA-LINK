import { execFile } from "node:child_process";
import { mkdirSync, readdirSync, statSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);

/**
 * Respaldo automático de la base del CRM (entrega 10, 2026-12-27).
 * pg_dump en formato propio (comprimido) a BACKUP_DIR, verificado con pg_restore --list y con retención de
 * BACKUP_KEEP copias (14 por defecto). Sin BACKUP_DIR configurado no hace nada.
 * En producción BACKUP_DIR debe estar fuera del servidor de la aplicación o copiarse a otro lugar (otro disco o almacenamiento externo).
 * La URL de la base nunca se imprime ni se guarda en el registro.
 */
export const backupDir = () => process.env.BACKUP_DIR?.trim() || null;
export const backupKeep = () => Math.max(1, Math.min(365, Number(process.env.BACKUP_KEEP) || 14));
const PATTERN = /^crm-\d{8}-\d{4}\.dump$/;

export type BackupFile = { name: string; bytes: number; at: Date };
export function listBackups(dir = backupDir()): BackupFile[] {
  if (!dir) return [];
  try {
    return readdirSync(dir).filter((f) => PATTERN.test(f)).map((f) => { const st = statSync(join(dir, f)); return { name: f, bytes: st.size, at: st.mtime }; }).sort((a, b) => b.name.localeCompare(a.name));
  } catch {
    return [];
  }
}

const stamp = (d: Date) => new Date(d.getTime() - 5 * 3_600_000).toISOString().replace(/[-:]/g, "").replace("T", "-").slice(0, 13);

export async function runBackup(now = new Date()): Promise<{ ok: true; file: BackupFile; tables: number; removed: string[] } | { ok: false; error: string }> {
  const dir = backupDir();
  if (!dir) return { ok: false, error: "BACKUP_DIR no está configurado." };
  const url = process.env.DATABASE_URL;
  if (!url) return { ok: false, error: "DATABASE_URL no está configurado." };
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const name = `crm-${stamp(now)}.dump`;
  const file = join(dir, name);
  try {
    await run("pg_dump", ["--format=custom", "--compress=6", "--no-owner", "--no-privileges", `--file=${file}`, `--dbname=${url}`], { timeout: 10 * 60_000 });
    const { stdout } = await run("pg_restore", ["--list", file], { timeout: 60_000, maxBuffer: 32 * 1024 * 1024 });
    const tables = stdout.split("\n").filter((l) => / TABLE DATA /.test(l)).length;
    if (!tables) throw new Error("el respaldo no contiene tablas");
    const all = listBackups(dir);
    const removed = all.slice(backupKeep()).map((f) => f.name);
    for (const f of removed) unlinkSync(join(dir, f));
    const st = statSync(file);
    return { ok: true, file: { name, bytes: st.size, at: st.mtime }, tables, removed };
  } catch (e) {
    const msg = (e as Error).message.replaceAll(url, "[base]").split("\n")[0].slice(0, 300);
    try { unlinkSync(file); } catch { /* no quedó archivo */ }
    return { ok: false, error: msg };
  }
}

/** ¿Ya hay respaldo hoy (fecha de Ecuador)? El motor respalda una vez al día desde las 02:00. */
export function backupDueToday(now = new Date()) {
  const local = new Date(now.getTime() - 5 * 3_600_000);
  if (local.getUTCHours() < 2) return false;
  const today = stamp(now).slice(0, 8);
  return !listBackups().some((f) => f.name.startsWith(`crm-${today}`));
}
