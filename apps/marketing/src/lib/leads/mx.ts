import { resolveMx, resolve4 } from "node:dns/promises";

/**
 * Primera validación de existencia del correo (servidor): el dominio debe poder recibir correo (registro MX,
 * o en su defecto un registro A según RFC 5321). La prueba definitiva es el enlace de confirmación.
 * Si el DNS no responde a tiempo no se bloquea al visitante: solo se rechazan dominios que con certeza no existen.
 */
const cache = new Map<string, { ok: boolean; at: number }>();
const TTL = 6 * 3_600_000;

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([p, new Promise<T>((_, reject) => setTimeout(() => reject(Object.assign(new Error("timeout"), { code: "ETIMEOUT" })), ms))]);
}

/** ¿Funciona el DNS? Si ni siquiera resuelve un dominio conocido, no se puede concluir nada y no se bloquea. */
let probe: { ok: boolean; at: number } | null = null;
async function dnsWorks(): Promise<boolean> {
  if (probe && Date.now() - probe.at < 5 * 60_000) return probe.ok;
  let ok = false;
  try { ok = (await withTimeout(resolveMx("gmail.com"), 3000)).length > 0; } catch { ok = false; }
  probe = { ok, at: Date.now() };
  return ok;
}

export async function domainAcceptsMail(email: string): Promise<boolean> {
  const domain = email.split("@")[1]?.trim().toLowerCase();
  if (!domain) return false;
  if (process.env.SKIP_MX_CHECK === "1") return true;
  const hit = cache.get(domain);
  if (hit && Date.now() - hit.at < TTL) return hit.ok;
  let ok = true;
  try {
    const mx = await withTimeout(resolveMx(domain), 3000);
    ok = mx.some((r) => r.exchange && r.exchange !== ".");
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code === "ENOTFOUND" || code === "ENODATA") {
      try {
        ok = (await withTimeout(resolve4(domain), 2000)).length > 0;
      } catch (e2) {
        const c2 = (e2 as { code?: string }).code;
        ok = !(c2 === "ENOTFOUND" || c2 === "ENODATA");
      }
    }
  }
  if (!ok && !(await dnsWorks())) return true; // DNS caído: no se castiga al visitante
  cache.set(domain, { ok, at: Date.now() });
  if (cache.size > 2000) cache.clear();
  return ok;
}

export const MX_ERROR = "Este dominio no recibe correos. Revise que esté bien escrito.";
