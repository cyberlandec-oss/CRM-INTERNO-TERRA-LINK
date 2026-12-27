# Despliegue de `apps/marketing` en Vercel

**Sitio:** AGRODEVEC (Home H01) · **Dominio:** `<dominio>` (dominio por comprar: reemplace `<dominio>` por el definitivo)
**Repositorio:** `github.com/cyberlandec-oss/CRM-INTERNO-TERRA-LINK` · **Carpeta de la app:** `apps/marketing`

La configuración de build ya está en `apps/marketing/vercel.json`: instala solo las dependencias de la app de marketing (42 paquetes, unos 10 s) y ejecuta `next build`. Esto se probó en una copia del monorepo con el `package-lock.json` actualizado.

---

## 1. Subir los cambios a GitHub

Desde la raíz del repositorio:

```bash
git checkout -b feat/h01-marketing-home
git add apps/marketing package.json package-lock.json docs/web
git status          # revisar que no entren .env, node_modules ni .next
git commit -m "feat(marketing): Home H01 de AGRODEVEC en apps/marketing"
git push -u origin feat/h01-marketing-home
```

Abrir un Pull Request hacia `main` y fusionarlo cuando el CI pase. El job `typecheck` del CI ya incluye la app nueva.

> Si prefieres publicar sin PR, haz el commit directamente en `main`. No es lo recomendado.

## 2. Crear el proyecto en Vercel

1. Entrar en <https://vercel.com> con la cuenta de GitHub que tiene acceso al repositorio.
2. **Add New → Project →** importar `CRM-INTERNO-TERRA-LINK`. Si no aparece, pulsar *Adjust GitHub App Permissions* y dar acceso al repositorio.
3. En la pantalla de configuración:

| Campo | Valor |
|---|---|
| Project Name | `agtech-ec-web` (o el que prefieras) |
| Framework Preset | Next.js (se detecta solo) |
| **Root Directory** | **`apps/marketing`** ← obligatorio |
| Build / Install Command | dejar por defecto (los toma de `vercel.json`) |
| Environment Variables | ninguna obligatoria. Opcional: `NEXT_PUBLIC_SITE_URL=https://<dominio>` |

4. **Deploy.** Al terminar, Vercel muestra una URL del tipo `agtech-ec-web.vercel.app`.
5. En **Settings → General → Node.js Version**, elegir **22.x** (la misma del CI).
6. En **Settings → Git**, la rama de producción debe ser `main`. Cada PR genera una URL de vista previa (Vercel las marca como `noindex`).

## 3. Verificar en la URL `.vercel.app`

- [ ] La Home carga y el título es “Trazabilidad y evidencia para cadenas de cacao · AGRODEVEC”.
- [ ] El menú móvil abre y cierra; las pestañas de segmentos cambian.
- [ ] “Solicitar una demostración” lleva a `/demo` conservando `?utm_source=...`.
- [ ] Enviar el formulario de demo muestra “Gracias. Recibimos su solicitud.”
- [ ] En Vercel → **Logs**, aparece `lead_received` con nombre y email redactados.
- [ ] `/sitemap.xml` y `/robots.txt` responden.

## 4. Conectar el dominio `<dominio>`

1. En el proyecto: **Settings → Domains → Add** → `<dominio>`.
2. Añadir también `www.<dominio>` y elegir la opción de **redirigir `www` → `<dominio>`**.
3. Vercel muestra los registros DNS exactos que hay que crear. **Copiar los valores del panel**, porque pueden ser específicos del proyecto. Normalmente son:
   - `<dominio>` (raíz, `@`): registro **A** hacia la IP que indique Vercel.
   - `www`: registro **CNAME** hacia el destino que indique Vercel.
4. Crear esos registros en el panel DNS del proveedor del dominio. Si existen registros A o CNAME anteriores para `@` o `www`, hay que eliminarlos o reemplazarlos. **No tocar los registros MX** (correo).
5. Esperar la propagación (de minutos a unas horas). Vercel emite el certificado HTTPS automáticamente cuando el dominio aparece como *Valid Configuration*.

## 5. Antes de anunciar el sitio públicamente

El sitio funciona, pero algunos contenidos siguen siendo provisionales:

| Pendiente | Por qué importa |
|---|---|
| **Política de privacidad y de cookies reales** (`/privacidad`, `/cookies`) | El formulario recoge datos personales. La Ley Orgánica de Protección de Datos Personales de Ecuador exige informar finalidad, responsable y derechos. Hoy son páginas “Próximamente”. |
| Logos oficiales (SVG maestros) | `BrandMarks.tsx` muestra texto provisional |
| Revisión legal de claims (aviso EUDR) | Gobernanza del brand book §34 |
| Correo y ciudad del footer | Hoy aparecen como `[email de contacto]` y `[Ciudad]` |
| Destino real de los leads (CRM o correo) | Hoy solo quedan en los logs de Vercel |

Mientras tanto se puede compartir la URL `.vercel.app` para revisión interna sin conectar el dominio, o activar **Deployment Protection** en Vercel.

## 6. Recomendado después

- **Settings → Git → Ignored Build Step**, para no reconstruir la web cuando solo cambia el producto:
  `git diff --quiet HEAD^ HEAD -- apps/marketing package.json package-lock.json`
- **Vercel Web Analytics / Speed Insights** para medir Core Web Vitals (NFR01).
- Añadir `npm run build:marketing` al job `test-suite` del CI.
