#!/usr/bin/env node
// Empaqueta el conector MCP del CRM como EXTENSIÓN DE CLAUDE DESKTOP (`.mcpb`, MCP Bundle).
//
// Uso personal del superusuario: doble clic al archivo, Claude Desktop pide la clave del asistente (CRM › Configuración ›
// Asistente IA) y la dirección del CRM, y queda instalado (Claude Desktop trae su propio Node).
// El `.mcpb` es un ZIP con `manifest.json` (esquema oficial v0.3, copiado en `mcpb/` con su licencia MIT) y el servidor
// en UN archivo (`server/index.mjs`, generado con esbuild a partir de `dist/`). Mismo método que el conector de Terra Link.
//
// Uso:  npm run pack:mcpb -w apps/crm-mcp     → apps/crm-mcp/paquete/crm-terra-link-<versión>.mcpb (+ .sha256)
// Dirección por omisión que verá al instalar (puede cambiarla): CRM_MCPB_URL (por omisión http://localhost:3002).
//
// Antes de escribir el paquete se COMPRUEBA: el manifiesto contra el esquema, y el servidor empaquetado arrancado como lo
// haría Claude Desktop (stdio) contra un CRM simulado: herramientas, consulta, acción y clave en la cabecera.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, deflateRawSync } from 'node:zlib';
import Ajv from 'ajv';
import { build } from 'esbuild';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TMP = join(RAIZ, 'paquete', '.contenido');
const fallar = (msg) => { process.stderr.write(`✗ ${msg}\n`); process.exit(1); };
const urlValida = (nombre, v) => {
  let u; try { u = new URL(v); } catch { fallar(`${nombre} no es una URL válida`); }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname);
  if (u.protocol !== 'https:' && !(local && u.protocol === 'http:')) fallar(`${nombre} debe usar https (http solo en localhost)`);
  return u.origin;
};
const CRM_POR_OMISION = urlValida('CRM_MCPB_URL', process.env.CRM_MCPB_URL ?? 'http://localhost:3002');

const { crearServidor, VERSION } = await import(join(RAIZ, 'dist', 'server.js')).catch(() => fallar('Falta compilar: npm run build -w apps/crm-mcp'));

// 1) Servidor en un solo archivo, sin node_modules. Banner: los paquetes CommonJS empaquetados usan `require`.
rmSync(TMP, { recursive: true, force: true });
mkdirSync(join(TMP, 'server'), { recursive: true });
const salida = await build({
  entryPoints: [join(RAIZ, 'dist', 'main.js')], bundle: true, platform: 'node', format: 'esm', target: 'node18',
  outfile: join(TMP, 'server', 'index.mjs'), legalComments: 'eof', metafile: true, logLevel: 'warning',
  banner: { js: "import { createRequire as __crmCreateRequire } from 'node:module'; const require = __crmCreateRequire(import.meta.url);" },
});

// Avisos de terceros: cada paquete incluido en el archivo, con su licencia declarada.
const paquetes = new Map();
for (const entrada of Object.keys(salida.metafile.inputs)) {
  const ruta = entrada.replaceAll('\\', '/');
  // El paquete es el del ÚLTIMO node_modules de la ruta (los anidados también cuentan).
  const m = [...ruta.matchAll(/node_modules\/((?:@[^/]+\/)?[^/]+)\//g)].at(-1);
  if (!m) continue;
  const base = ruta.slice(0, m.index) + `node_modules/${m[1]}`;
  if (paquetes.has(base)) continue;
  const pj = JSON.parse(readFileSync(resolve(RAIZ, base, 'package.json'), 'utf8'));
  paquetes.set(base, `${pj.name}@${pj.version} — ${pj.license ?? 'licencia no declarada'}`);
}
const sinLicenciaPermisiva = [...paquetes.values()].filter((l) => !/(MIT|ISC|BSD|Apache-2\.0)/.test(l));
if (sinLicenciaPermisiva.length) fallar(`Paquetes sin licencia permisiva reconocida: ${sinLicenciaPermisiva.join('; ')}`);
writeFileSync(join(TMP, 'THIRD_PARTY_NOTICES.txt'),
  `CRM Terra Link MCP ${VERSION} incluye estos paquetes de terceros (texto de sus licencias al final de server/index.mjs cuando lo declaran):\n\n${[...new Set(paquetes.values())].sort().join('\n')}\n`);

// 2) Herramientas declaradas en el manifiesto = las que expone el servidor (no una lista escrita a mano).
const [a, b] = InMemoryTransport.createLinkedPair();
const cliente = new Client({ name: 'empaquetar', version: '1' });
await Promise.all([crearServidor({ crmUrl: new URL('http://localhost:1'), clave: `crm_${'x'.repeat(43)}`, timeoutMs: 1000 }).connect(a), cliente.connect(b)]);
const { tools } = await cliente.listTools();
await cliente.close();
if (!tools.length || tools.some((t) => t.annotations?.destructiveHint !== false || typeof t.annotations?.readOnlyHint !== 'boolean')) fallar('Toda herramienta debe declarar readOnlyHint y destructiveHint=false');
const lectura = tools.filter((t) => t.annotations.readOnlyHint).length;

const manifiesto = {
  manifest_version: '0.3',
  name: 'crm-terra-link',
  display_name: 'CRM Terra Link (AGRODEVEC)',
  version: VERSION,
  description: 'Gestione el CRM comercial de AGRODEVEC desde Claude: el día del equipo, tareas, avisos, contactos y oportunidades.',
  long_description: [
    'Conector de uso personal del gerente (superusuario) del CRM interno de AGRODEVEC.',
    '',
    '- **Consultar**: resumen del día, equipo y carga, contactos, tareas, oportunidades e indicadores del embudo.',
    '- **Organizar al equipo**: crear y asignar tareas, avisar a las personas (en el CRM y por correo), asignar responsables.',
    '- **Registrar**: llamadas, reuniones y mensajes; mover oportunidades con las reglas del CRM.',
    '- **Nunca**: borrar, exportar en masa, enviar correos a contactos, cambiar consentimientos, usuarios ni configuración.',
    '- **Auditado y revocable**: cada consulta y acción queda en Auditoría; revoque la clave y el acceso se corta al instante.',
    '',
    'Necesita la clave del asistente: CRM › Configuración › Asistente IA › Generar clave.',
    'Lo que consulta sale hacia el proveedor de IA: correos y teléfonos llegan ocultos salvo que los pida.',
  ].join('\n'),
  author: { name: 'AGRODEVEC — Terra Link' },
  keywords: ['crm', 'agrodevec', 'terra-link', 'ventas', 'tareas'],
  server: {
    type: 'node',
    entry_point: 'server/index.mjs',
    mcp_config: {
      command: 'node',
      args: ['${__dirname}/server/index.mjs'],
      env: { CRM_ASISTENTE_CLAVE: '${user_config.clave}', CRM_URL: '${user_config.crm_url}' },
    },
  },
  tools: tools.map((t) => ({ name: t.name, description: (t.description ?? '').split('\n')[0] })),
  compatibility: { platforms: ['darwin', 'win32', 'linux'], runtimes: { node: '>=18.0.0' } },
  user_config: {
    clave: {
      type: 'string', title: 'Clave del asistente del CRM', sensitive: true, required: true,
      description: 'Empieza con crm_. Genérela en el CRM › Configuración › Asistente IA (se muestra una sola vez).',
    },
    crm_url: {
      type: 'string', title: 'Dirección del CRM', required: true, default: CRM_POR_OMISION,
      description: 'Debe usar https, salvo que el CRM corra en su propio equipo (localhost).',
    },
  },
};
const esquema = JSON.parse(readFileSync(join(RAIZ, 'mcpb', 'mcpb-manifest-v0.3.schema.json'), 'utf8'));
const validar = new Ajv({ strict: false, validateFormats: false, allErrors: true }).compile(esquema);
if (!validar(manifiesto)) fallar(`Manifiesto inválido: ${JSON.stringify(validar.errors)}`);
writeFileSync(join(TMP, 'manifest.json'), `${JSON.stringify(manifiesto, null, 2)}\n`);
writeFileSync(join(TMP, 'README.md'), readFileSync(join(RAIZ, 'mcpb', 'LEEME.md'), 'utf8'));

// 3) Comprobación del servidor EMPAQUETADO, arrancado como Claude Desktop (node + stdio + variables del manifiesto).
const CLAVE = `crm_${'k'.repeat(43)}`;
const vistas = [];
const crm = createServer((req, res) => {
  let cuerpo = '';
  req.on('data', (d) => { cuerpo += d; });
  req.on('end', () => {
    vistas.push(`${req.method} ${req.url} ${req.headers.authorization === `Bearer ${CLAVE}` ? 'con-clave' : 'SIN-CLAVE'} ${cuerpo}`);
    res.setHeader('content-type', 'application/json');
    const datos = { '/api/asistente/quien_soy': { usuario: { id: 'usuario-de-prueba-1', nombre: 'Gerencia' } }, '/api/asistente/crear_tarea': { tarea_id: 'tarea-1', asignada_a: 'Ana' } }[req.url];
    res.statusCode = datos ? 200 : 404;
    res.end(JSON.stringify(datos ? { ok: true, datos } : { ok: false, error: { codigo: 'HERRAMIENTA_DESCONOCIDA', mensaje: 'x' } }));
  });
});
await new Promise((r) => crm.listen(0, '127.0.0.1', r));
const env = Object.fromEntries(Object.entries(manifiesto.server.mcp_config.env).map(([k, v]) => [k, v
  .replace('${user_config.clave}', CLAVE).replace('${user_config.crm_url}', `http://127.0.0.1:${crm.address().port}`)]));
const prueba = new Client({ name: 'comprobacion-mcpb', version: '1' });
try {
  await prueba.connect(new StdioClientTransport({
    command: process.execPath, args: manifiesto.server.mcp_config.args.map((x) => x.replace('${__dirname}', TMP)),
    env: { PATH: process.env.PATH ?? '', ...env }, stderr: 'ignore',
  }));
  const lista = await prueba.listTools();
  if (lista.tools.length !== tools.length) fallar('El servidor empaquetado no expone las mismas herramientas');
  const r = await prueba.callTool({ name: 'quien_soy', arguments: {} });
  if (r.isError || !JSON.stringify(r).includes('usuario-de-prueba-1')) fallar(`El servidor empaquetado no consultó el CRM: ${JSON.stringify(r).slice(0, 300)}`);
  const t = await prueba.callTool({ name: 'crear_tarea', arguments: { titulo: 'Llamar a la exportadora', vence: '2027-01-15', asignar_a: 'Ana' } });
  if (t.isError || !JSON.stringify(t).includes('tarea-1')) fallar('El servidor empaquetado no ejecutó la acción');
  if (!vistas.every((v) => v.startsWith('POST ') && v.includes('con-clave'))) fallar('La clave no viajó en la cabecera');
  if (!vistas.some((v) => v.includes('"asignar_a":"Ana"'))) fallar('Los argumentos no llegaron al CRM');
} finally { await prueba.close().catch(() => undefined); crm.close(); }

// 4) ZIP (método «deflate»), en orden estable.
function zip(archivos) {
  const locales = []; const centrales = []; let desplazamiento = 0;
  for (const [nombre, datos] of archivos) {
    const n = Buffer.from(nombre, 'utf8'); const comp = deflateRawSync(datos, { level: 9 }); const crc = crc32(datos);
    const loc = Buffer.alloc(30); loc.writeUInt32LE(0x04034b50, 0); loc.writeUInt16LE(20, 4); loc.writeUInt16LE(0x0800, 6); loc.writeUInt16LE(8, 8);
    loc.writeUInt16LE(0, 10); loc.writeUInt16LE(0x21, 12); loc.writeUInt32LE(crc, 14); loc.writeUInt32LE(comp.length, 18); loc.writeUInt32LE(datos.length, 22); loc.writeUInt16LE(n.length, 26);
    const cen = Buffer.alloc(46); cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(0x0314, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(0x0800, 8); cen.writeUInt16LE(8, 10);
    cen.writeUInt16LE(0, 12); cen.writeUInt16LE(0x21, 14); cen.writeUInt32LE(crc, 16); cen.writeUInt32LE(comp.length, 20); cen.writeUInt32LE(datos.length, 24); cen.writeUInt16LE(n.length, 28);
    cen.writeUInt32LE((0o100644 << 16) >>> 0, 38); cen.writeUInt32LE(desplazamiento, 42);
    locales.push(loc, n, comp); centrales.push(cen, n); desplazamiento += 30 + n.length + comp.length;
  }
  const central = Buffer.concat(centrales);
  const fin = Buffer.alloc(22); fin.writeUInt32LE(0x06054b50, 0); fin.writeUInt16LE(archivos.length, 8); fin.writeUInt16LE(archivos.length, 10);
  fin.writeUInt32LE(central.length, 12); fin.writeUInt32LE(desplazamiento, 16);
  return Buffer.concat([...locales, central, fin]);
}
const contenido = ['manifest.json', 'README.md', 'THIRD_PARTY_NOTICES.txt', 'server/index.mjs'].map((f) => [f, readFileSync(join(TMP, f))]);
const paquete = zip(contenido);
const destino = join(RAIZ, 'paquete', `crm-terra-link-${VERSION}.mcpb`);
writeFileSync(destino, paquete);
const huella = createHash('sha256').update(paquete).digest('hex');
writeFileSync(`${destino}.sha256`, `${huella}  crm-terra-link-${VERSION}.mcpb\n`);
rmSync(TMP, { recursive: true, force: true });
process.stdout.write(`✓ ${destino} (${(paquete.length / 1024).toFixed(0)} KiB, ${tools.length} herramientas: ${lectura} de consulta y ${tools.length - lectura} de acción)\n  SHA-256 ${huella}\n  CRM por omisión ${CRM_POR_OMISION}\n`);
