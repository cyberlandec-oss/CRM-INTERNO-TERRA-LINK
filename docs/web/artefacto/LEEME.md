# Artefacto del sitio (vista previa navegable)

Versión estática del sitio de Terra Link que se publica como **artefacto de Claude**, con acceso público por enlace. Sirve para mostrar el sitio completo mientras no esté en el dominio definitivo. **No reemplaza al sitio real** (`apps/marketing`): los formularios no envían datos y no hay descargas.

| Carpeta / archivo | Qué es |
|---|---|
| `sitio/` | Copia exacta de lo publicado: 42 páginas, íconos, marca y miniatura. Los PDF de recursos no se duplican: el generador los toma de `apps/marketing/public/recursos/archivos/`. |
| `generar.py` | Regenera el artefacto a partir del sitio real en marcha, usando `sitio/` como plantilla. |

## Cómo se genera

Cada página conserva el «armazón» del artefacto: navegación entre páginas, aviso de cookies y mapa de rutas a archivos. El generador le reemplaza el contenido por el que entrega el sitio real y actualiza el título, la descripción y los estilos.

Además, ajusta lo que en el artefacto no puede funcionar:

- el botón del conector `.mcpb` lleva a `integraciones.html#asistentes-ia`;
- el enlace a `/preferencias` lleva a `contacto.html`.

Antes de terminar, el generador verifica:

- que no haya enlaces rotos entre páginas;
- que no queden rutas del servidor (`/descargas`, `/preferencias`, `/api`);
- que la cabecera de cada página no esté duplicada;
- que no aparezca la marca antigua.

```bash
npm run build:marketing
npm run start --workspace=@agrodevec/marketing -- -p 3001        # en otra terminal
python3 docs/web/artefacto/generar.py --salida /tmp/artefacto      # genera en una carpeta aparte y verifica
```

Si el sitio no cambió, el resultado es idéntico a `sitio/`. Para agregar una página nueva del sitio, súmela al mapa (`NUEVOS_ARTICULOS` o `MAP[...]`) en `generar.py`.

## Cómo se publica

El artefacto es `f04c76c3-5fe9-4e35-83c5-8a71eb07b181`, titulado «Terra Link: trazabilidad del cacao y EUDR · AGRODEVEC», con acceso público por enlace. Se republica desde Claude con las páginas `.html` que cambiaron; el resto de los archivos se conserva. Después de publicar, copie la salida a `sitio/` (o genere sin `--salida`) y confirme en git, para que el repositorio siempre tenga lo publicado.

Versión publicada al 27-12-2026: `1798350875-c7ba`. En esta versión se quitaron las cabeceras repetidas que dejaban las generaciones anteriores.

## Limitaciones conocidas

- Los botones que descargan los PDF de recursos (después del formulario) no descargan dentro del visor de artefactos, que no permite descargas a visitantes externos. En el sitio real funcionan.
- Los formularios (diagnóstico, demo, contacto) se simulan: no llegan al CRM.
