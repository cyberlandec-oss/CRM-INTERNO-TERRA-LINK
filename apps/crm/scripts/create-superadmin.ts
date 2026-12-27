/**
 * Crea (o restablece) el SUPERUSUARIO del CRM.
 *   npm run superadmin -- --email gerencia@su-dominio.ec --name "Nombre Apellido"
 * La contraseña se pide por consola (no queda en el historial). En servidores sin consola puede usarse
 * SUPERADMIN_PASSWORD como variable de entorno temporal. Al primer ingreso el sistema obliga a cambiarla.
 */
import { createInterface } from "node:readline/promises";
import { eq } from "drizzle-orm";
import { db, getPool } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, passwordProblem } from "@/lib/auth/password";
import { audit } from "@/lib/util/audit";

function arg(name: string) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

async function askHidden(question: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  const out = process.stdout as unknown as { write: (s: string) => boolean };
  const orig = out.write.bind(out);
  let muted = false;
  out.write = (s: string) => (muted && !s.startsWith(question) ? true : orig(s));
  const p = rl.question(question);
  muted = true;
  const answer = await p;
  muted = false;
  out.write = orig;
  rl.close();
  orig("\n");
  return answer;
}

async function main() {
  const email = (arg("email") ?? process.env.SUPERADMIN_EMAIL ?? "").trim().toLowerCase();
  const name = arg("name") ?? process.env.SUPERADMIN_NAME ?? "Superusuario";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Error("Indique --email válido");
  let password = process.env.SUPERADMIN_PASSWORD ?? "";
  if (!password) {
    password = await askHidden("Contraseña (12+ caracteres, letras y números): ");
    const again = await askHidden("Repita la contraseña: ");
    if (password !== again) throw new Error("Las contraseñas no coinciden");
  }
  const problem = passwordProblem(password, email);
  if (problem) throw new Error(problem);
  const passwordHash = await hashPassword(password);
  const [existing] = await db.select().from(users).where(eq(users.email, email));
  if (existing) {
    await db.update(users).set({ role: "SUPERADMIN", active: true, passwordHash, mustChangePassword: true, failedLogins: 0, lockedUntil: null }).where(eq(users.id, existing.id));
    await audit("superadmin.reset", { entityType: "user", entityId: existing.id, detail: { via: "script" } });
    console.log(`Superusuario restablecido: ${email}. Deberá cambiar la contraseña al ingresar.`);
  } else {
    const [u] = await db.insert(users).values({ email, name, role: "SUPERADMIN", passwordHash, mustChangePassword: true, title: "Administrador del CRM" }).returning();
    await audit("superadmin.create", { entityType: "user", entityId: u.id, detail: { via: "script" } });
    console.log(`Superusuario creado: ${email}. Deberá cambiar la contraseña al ingresar.`);
  }
  await getPool().end();
}
main().catch(async (e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
