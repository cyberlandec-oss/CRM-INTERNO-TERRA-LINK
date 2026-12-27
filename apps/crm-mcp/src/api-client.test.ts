import { describe, expect, it } from 'vitest';
import { ApiError, ConfigError, CrmApi, leerConfig } from './api-client.js';

const CLAVE = `crm_${'a'.repeat(43)}`;

describe('configuración', () => {
  it('exige una clave con formato válido', () => {
    expect(() => leerConfig({})).toThrow(ConfigError);
    expect(() => leerConfig({ CRM_ASISTENTE_CLAVE: 'tl_pat_xxx' })).toThrow(ConfigError);
    expect(leerConfig({ CRM_ASISTENTE_CLAVE: CLAVE }).crmUrl.origin).toBe('http://localhost:3002');
  });
  it('exige https fuera de localhost y rechaza credenciales en la URL', () => {
    expect(() => leerConfig({ CRM_ASISTENTE_CLAVE: CLAVE, CRM_URL: 'http://crm.ejemplo.ec' })).toThrow(/https/);
    expect(() => leerConfig({ CRM_ASISTENTE_CLAVE: CLAVE, CRM_URL: 'https://u:p@crm.ejemplo.ec' })).toThrow(/credenciales/);
    expect(leerConfig({ CRM_ASISTENTE_CLAVE: CLAVE, CRM_URL: 'https://crm.ejemplo.ec/ruta/' }).crmUrl.toString()).toBe('https://crm.ejemplo.ec/');
  });
});

describe('cliente', () => {
  const config = leerConfig({ CRM_ASISTENTE_CLAVE: CLAVE, CRM_URL: 'https://crm.ejemplo.ec' });

  it('envía POST con la clave, sin seguir redirecciones y sin argumentos vacíos', async () => {
    let visto: { url: string; init: RequestInit } | null = null;
    const api = new CrmApi(config, (async (url: URL, init: RequestInit) => {
      visto = { url: url.toString(), init };
      return new Response(JSON.stringify({ ok: true, datos: { n: 1 } }), { status: 200 });
    }) as typeof fetch);
    expect(await api.llamar('equipo', { a: 1, b: '', c: undefined })).toEqual({ n: 1 });
    expect(visto!.url).toBe('https://crm.ejemplo.ec/api/asistente/equipo');
    expect(visto!.init.method).toBe('POST');
    expect(visto!.init.redirect).toBe('error');
    expect((visto!.init.headers as Record<string, string>).Authorization).toBe(`Bearer ${CLAVE}`);
    expect(visto!.init.body).toBe('{"a":1}');
  });

  it('traduce errores del CRM sin filtrar detalles internos', async () => {
    const api = (status: number, body: unknown) => new CrmApi(config, (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch);
    await expect(api(401, { ok: false, error: { codigo: 'NO_AUTORIZADO', mensaje: 'Clave revocada' } }).llamar('equipo')).rejects.toMatchObject({ status: 401, code: 'NO_AUTORIZADO', message: 'Clave revocada' });
    await expect(api(500, { ok: false, error: { codigo: 'X', mensaje: 'stack interno' } }).llamar('equipo')).rejects.toMatchObject({ message: 'El CRM tuvo un error interno. Reintente más tarde.' });
    const caido = new CrmApi(config, (async () => { throw new TypeError('fetch failed'); }) as unknown as typeof fetch);
    await expect(caido.llamar('equipo')).rejects.toBeInstanceOf(ApiError);
  });

  it('no permite nombres de herramienta arbitrarios', async () => {
    const api = new CrmApi(config, (async () => new Response('{}')) as unknown as typeof fetch);
    await expect(api.llamar('../usuarios')).rejects.toThrow('Herramienta no permitida');
  });
});
