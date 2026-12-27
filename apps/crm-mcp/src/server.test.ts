import { readFileSync } from 'node:fs';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { describe, expect, it } from 'vitest';
import { leerConfig } from './api-client.js';
import { crearServidor } from './server.js';
import { HERRAMIENTAS } from './tools.js';

const CLAVE = `crm_${'b'.repeat(43)}`;

async function conectar(fetchImpl: typeof fetch) {
  const server = crearServidor(leerConfig({ CRM_ASISTENTE_CLAVE: CLAVE }), fetchImpl);
  const [a, b] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'prueba', version: '1' });
  await Promise.all([server.connect(a), client.connect(b)]);
  return client;
}

describe('servidor MCP', () => {
  it('coincide con las herramientas que expone el CRM', () => {
    const crm = readFileSync(new URL('../../crm/src/lib/assistant/handlers.ts', import.meta.url), 'utf8');
    const bloque = crm.slice(crm.indexOf('export const HANDLERS'));
    const nombres = [...bloque.matchAll(/^\s+([a-z_]+): \{ write:/gm)].map((m) => m[1]).sort();
    expect(HERRAMIENTAS.map((h) => h.nombre).sort()).toEqual(nombres);
  });

  it('lista herramientas con anotaciones correctas y prompts', async () => {
    const client = await conectar((async () => new Response('{}')) as unknown as typeof fetch);
    const { tools } = await client.listTools();
    expect(tools).toHaveLength(15);
    const lectura = tools.filter((t) => t.annotations?.readOnlyHint);
    expect(lectura.map((t) => t.name)).toContain('resumen_del_dia');
    expect(lectura).toHaveLength(8);
    for (const t of tools) expect(t.annotations?.destructiveHint).toBe(false);
    expect(tools.find((t) => t.name === 'crear_tarea')?.annotations?.openWorldHint).toBe(true);
    const { prompts } = await client.listPrompts();
    expect(prompts.map((p) => p.name)).toEqual(['plan_del_dia', 'seguimiento_persona', 'revision_semanal']);
  });

  it('llama al CRM y devuelve datos con aviso; sin esquema no envía el contexto', async () => {
    const cuerpos: string[] = [];
    const client = await conectar((async (_u: URL, init: RequestInit) => {
      cuerpos.push(String(init.body));
      return new Response(JSON.stringify({ ok: true, datos: Array.from({ length: 60 }, (_, i) => ({ i })) }));
    }) as typeof fetch);
    const r = await client.callTool({ name: 'equipo', arguments: {} });
    expect(cuerpos[0]).toBe('{}');
    const sc = r.structuredContent as { aviso: string; datos: unknown[]; recortes: string[] };
    expect(sc.aviso).toMatch(/terceros/);
    expect(sc.datos).toHaveLength(50);
    expect(sc.recortes[0]).toMatch(/50 de 60/);
  });

  it('valida argumentos antes de llamar al CRM y devuelve errores legibles', async () => {
    let llamadas = 0;
    const client = await conectar((async () => { llamadas++; return new Response(JSON.stringify({ ok: false, error: { codigo: 'TAREA_NO_ENCONTRADA', mensaje: 'La tarea no existe.' } }), { status: 404 }); }) as unknown as typeof fetch);
    const mal = await client.callTool({ name: 'completar_tarea', arguments: { tarea_id: 'no-es-uuid' } });
    expect(mal.isError).toBe(true);
    expect(llamadas).toBe(0);
    const r = await client.callTool({ name: 'completar_tarea', arguments: { tarea_id: '00000000-0000-4000-8000-000000000000' } });
    expect(r.isError).toBe(true);
    expect(JSON.stringify(r.content)).toMatch(/TAREA_NO_ENCONTRADA/);
  });
});
