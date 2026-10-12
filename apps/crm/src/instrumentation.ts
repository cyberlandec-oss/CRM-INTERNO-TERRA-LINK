/**
 * Motor automático para servidores propios (una sola instancia): con ENGINE_AUTORUN_SECONDS=300 el motor se ejecuta
 * cada 5 minutos dentro del proceso. En Vercel u otros entornos serverless use el cron de /api/cron.
 * El candado de PostgreSQL evita ejecuciones simultáneas si hay más de una instancia.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const seconds = Number(process.env.ENGINE_AUTORUN_SECONDS ?? 0);
  if (!seconds || seconds < 60) return;
  const { runEngine } = await import("./lib/engine/run");
  const tick = () => runEngine("autorun").catch((e) => console.error(JSON.stringify({ level: "error", msg: "engine_autorun_failed", error: String(e) })));
  setTimeout(tick, 15_000);
  setInterval(tick, seconds * 1000);
}
