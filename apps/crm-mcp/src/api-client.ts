// Cliente delgado del servicio del asistente del CRM (POST /api/asistente/<herramienta>).
// No accede a la base: cada llamada pasa por la clave, el límite de frecuencia, las reglas y la auditoría del CRM.

export interface Config {
  crmUrl: URL;
  clave: string;
  timeoutMs: number;
}

export class ConfigError extends Error {}

const LOCAL = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);
export const CLAVE_RE = /^crm_[A-Za-z0-9_-]{43}$/;

export function leerConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const clave = (env.CRM_ASISTENTE_CLAVE ?? '').trim();
  if (!CLAVE_RE.test(clave)) {
    throw new ConfigError('Falta CRM_ASISTENTE_CLAVE o no tiene el formato de la clave del asistente (crm_…). Genérela en el CRM › Configuración › Asistente IA.');
  }
  const v = (env.CRM_URL ?? 'http://localhost:3002').trim();
  let u: URL;
  try { u = new URL(v); } catch { throw new ConfigError('CRM_URL no es una dirección válida.'); }
  // La clave viaja en cada petición: fuera del propio equipo, solo por HTTPS.
  if (u.protocol !== 'https:' && !(u.protocol === 'http:' && LOCAL.has(u.hostname))) throw new ConfigError('CRM_URL debe usar https (http solo se admite en localhost).');
  if (u.username || u.password) throw new ConfigError('CRM_URL no puede incluir credenciales.');
  const timeout = Number(env.CRM_TIMEOUT_MS ?? 20_000);
  return { crmUrl: new URL(u.origin), clave, timeoutMs: Number.isFinite(timeout) && timeout >= 1000 && timeout <= 120_000 ? timeout : 20_000 };
}

/** Error del CRM con su código estable; nunca incluye la clave ni detalles internos. */
export class ApiError extends Error {
  constructor(readonly status: number, readonly code: string, message: string) { super(message); }
}

export type Fetch = typeof fetch;
const HERRAMIENTA = /^[a-z_]{3,40}$/;

export class CrmApi {
  constructor(private readonly config: Config, private readonly fetchImpl: Fetch = fetch) {}

  get crmUrl(): URL { return this.config.crmUrl; }

  async llamar<T = unknown>(herramienta: string, args: Record<string, unknown> = {}): Promise<T> {
    if (!HERRAMIENTA.test(herramienta)) throw new Error('Herramienta no permitida');
    const u = new URL(`/api/asistente/${herramienta}`, this.config.crmUrl);
    if (u.origin !== this.config.crmUrl.origin) throw new Error('Ruta no permitida');
    // Quita argumentos vacíos para que el CRM aplique sus valores por omisión.
    const limpio = Object.fromEntries(Object.entries(args).filter(([, v]) => v !== undefined && v !== null && v !== ''));
    let res: Response;
    try {
      res = await this.fetchImpl(u, {
        method: 'POST',
        headers: { Authorization: `Bearer ${this.config.clave}`, 'Content-Type': 'application/json', Accept: 'application/json', 'User-Agent': 'crm-terra-link-mcp' },
        body: JSON.stringify(limpio),
        // Una redirección podría llevar la clave a otro destino: no se sigue.
        redirect: 'error',
        signal: AbortSignal.timeout(this.config.timeoutMs),
      });
    } catch (e) {
      const porTiempo = e instanceof Error && (e.name === 'TimeoutError' || e.name === 'AbortError');
      throw new ApiError(0, porTiempo ? 'CRM_TIEMPO_AGOTADO' : 'CRM_INALCANZABLE',
        porTiempo ? 'El CRM no respondió a tiempo. Reintente en un momento.' : 'No se pudo conectar con el CRM. Compruebe que esté en marcha y la dirección configurada.');
    }
    const cuerpo = await res.json().catch(() => null) as { ok?: boolean; datos?: T; error?: { codigo?: string; mensaje?: string } } | null;
    if (!res.ok || !cuerpo?.ok) {
      const code = typeof cuerpo?.error?.codigo === 'string' ? cuerpo.error.codigo : `HTTP_${res.status}`;
      const msg = res.status >= 500 ? 'El CRM tuvo un error interno. Reintente más tarde.' : (typeof cuerpo?.error?.mensaje === 'string' ? cuerpo.error.mensaje : 'La solicitud no se pudo completar.');
      throw new ApiError(res.status, code, msg);
    }
    return cuerpo.datos as T;
  }
}
