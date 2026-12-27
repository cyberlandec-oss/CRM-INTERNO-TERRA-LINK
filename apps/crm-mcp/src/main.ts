#!/usr/bin/env node
// Conector MCP del CRM de AGRODEVEC por stdio, para Claude Desktop / Claude Code en el equipo del superusuario.
// stdout es el canal del protocolo: los mensajes para la persona van a stderr.
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { ConfigError, leerConfig } from './api-client.js';
import { crearServidor } from './server.js';

try {
  const server = crearServidor(leerConfig());
  await server.connect(new StdioServerTransport());
  process.stderr.write('CRM Terra Link MCP listo por stdio.\n');
} catch (e) {
  process.stderr.write(`CRM Terra Link MCP no pudo iniciar: ${e instanceof ConfigError ? e.message : 'error inesperado'}\n`);
  process.exit(1);
}
