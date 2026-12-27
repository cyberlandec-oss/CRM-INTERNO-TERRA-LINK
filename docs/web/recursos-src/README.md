# Fuentes de los PDF de recursos

- `checklist.html` se genera con `python3 gen_checklist.py` (edite los puntos ahí).
- `guia.html` se edita directamente.
- `brand.css` contiene los estilos de marca (Inter autoalojada desde `apps/marketing`).

Para regenerar los PDF, desde la raíz del repo: `node docs/web/recursos-src/render.mjs`. Usa Playwright y deja los dos PDF en `apps/marketing/public/recursos/archivos/` con el mismo formato y pie de página.

Después actualice las portadas de las landings:
`pdftoppm -f N -l N -r 96 -jpeg -singlefile <pdf> apps/landings/public/portadas/<checklist|guia>-pN`, con N = 1, 2, 3.

Contacto en la última página: solo WhatsApp hasta tener dominio. El dominio anterior se retiró el 27-12-2026.
