# Fuentes de los PDF de recursos

- `checklist.html` se genera con `python3 gen_checklist.py` (edite los puntos ahí).
- `guia.html` se edita directamente.
- `brand.css` contiene los estilos de marca (Inter autoalojada desde `apps/marketing`).

Para regenerar los PDF, abra cada HTML en Chrome y use **Imprimir → Guardar como PDF** (A4, márgenes predeterminados, gráficos de fondo activados),
o con Playwright: `page.pdf({ format: "A4", printBackground: true, preferCSSPageSize: true })`.
Copie el resultado a `apps/marketing/public/recursos/archivos/` con el mismo nombre de archivo.
