#!/usr/bin/env python3
"""
Genera la versión estática del sitio que se publica como artefacto de Claude (vista previa navegable del sitio).

Toma como plantilla la última versión publicada (docs/web/artefacto/sitio/) y le reemplaza, página por página,
el contenido por el que entrega el sitio real (apps/marketing) en marcha. Conserva el «armazón» del artefacto
(navegación entre páginas, aviso de cookies, mapa de rutas) y actualiza títulos, descripciones y estilos.

Uso (desde la raíz del repositorio):
    npm run build:marketing
    npm run start --workspace=@agrodevec/marketing -- -p 3001      # en otra terminal
    python3 docs/web/artefacto/generar.py --salida /tmp/artefacto    # genera y verifica

Luego se publica la carpeta de salida como nueva versión del artefacto (ver LEEME.md).
Sin --salida, escribe sobre docs/web/artefacto/sitio/ (para guardar en git lo publicado).
"""
import argparse, glob, html, json, os, re, shutil, sys, urllib.request

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
MARKETING = os.path.join(RAIZ, "apps", "marketing")
PLANTILLA_POR_OMISION = os.path.join(RAIZ, "docs", "web", "artefacto", "sitio")

ap = argparse.ArgumentParser(description="Genera el artefacto estático del sitio Terra Link (AGRODEVEC).")
ap.add_argument("--plantilla", default=PLANTILLA_POR_OMISION, help="carpeta de la última versión publicada")
ap.add_argument("--salida", default=PLANTILLA_POR_OMISION, help="carpeta donde escribir la nueva versión")
ap.add_argument("--sitio", default="http://localhost:3001", help="URL del sitio en marcha (next start)")
a = ap.parse_args()
A, OUT, BASE = a.plantilla, a.salida, a.sitio.rstrip("/")

def get(p):
    return urllib.request.urlopen(BASE + p, timeout=30).read().decode()

# Mapa de rutas del sitio → archivo del artefacto (vive en la plantilla; se amplía con las páginas nuevas).
tmpl = open(f"{A}/eudr.html", encoding="utf-8").read()
MAP = json.loads(re.search(r"var MAP = (\{.*?\});", tmpl, re.S).group(1))
NUEVOS_ARTICULOS = ["como-solicitar-demo-terra-link", "terra-link-plataforma-pionera-ecuador-latam", "importar-parcelas-kml-shapefile-excel",
                    "traspasos-de-lotes-entre-organizaciones", "documentos-de-exportacion-y-lista-de-verificacion", "seguridad-de-datos-y-evidencia"]
for s in NUEVOS_ARTICULOS:
    MAP[f"/blog/{s}"] = f"blog-{s}.html"
MAP["/soluciones/exportadores"] = "soluciones.html"
MAP["/condiciones-demo"] = "condiciones-demo.html"
for k in [k for k in MAP if k.endswith(".pdf")]:
    del MAP[k]
for n in ["checklist-preparacion-eudr", "guia-practica-trazabilidad"]:
    MAP[f"/recursos/archivos/{n}-agrodevec.pdf"] = f"recursos/archivos/{n}-agrodevec.pdf"
    MAP[f"/recursos/archivos/{n}-agtech-ec.pdf"] = f"recursos/archivos/{n}-agrodevec.pdf"  # enlaces antiguos

# Estilos actuales del sitio compilado.
css_files = glob.glob(os.path.join(MARKETING, ".next", "static", "chunks", "*.css"))
if not css_files:
    sys.exit("✗ Falta compilar el sitio: npm run build:marketing")
CSS = open(css_files[0], encoding="utf-8").read().split("\n")

mapjs = "{\n" + ",\n".join(f"      {json.dumps(k)}: {json.dumps(v)}" for k, v in MAP.items()) + "\n  }"
pages = {"/": "index.html"}
for k, v in MAP.items():
    if v.endswith(".html") and k != "/soluciones/exportadores":
        pages[k] = v

ICONS = ('<link rel="icon" href="favicon.ico" sizes="any">\n<link rel="icon" type="image/png" sizes="32x32" href="favicon-circulo-verde-32x32.png">\n'
         '<link rel="icon" type="image/png" sizes="16x16" href="favicon-circulo-verde-16x16.png">\n<link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon-180x180.png">\n'
         '<link rel="manifest" href="site.webmanifest">\n<meta name="theme-color" content="#1A3D34">\n')
SEARCH = ("Sitio de Terra Link, la plataforma de AGRODEVEC para la trazabilidad, el riesgo y la debida diligencia del cacao de Ecuador hacia Europa. "
          "Presenta módulos, soluciones por tipo de organización, asistentes de IA conectados, doble lectura satelital, importación de parcelas, traspasos entre "
          "organizaciones, precios, recursos, una guía para solicitar la demo y blog. Sitio corporativo de software agrícola con secciones en verde bosque y marfil.")

# Enlaces del sitio que en el artefacto no existen: se llevan a su equivalente (el artefacto no ofrece descargas ni formularios con servidor).
ENLACES = [
    ('href="/descargas/terra-link.mcpb"', 'href="integraciones.html#asistentes-ia"'),
    ('href="/preferencias"', 'href="contacto.html"'),
    (' download="terra-link.mcpb"', ''),  # el visor no permite descargas: el botón lleva a la sección de asistentes
]

if os.path.abspath(OUT) != os.path.abspath(A):
    os.makedirs(OUT, exist_ok=True)
    for root, _, files in os.walk(A):  # íconos, marca, miniatura y manifiesto
        for f in files:
            if not f.endswith(".html"):
                rel = os.path.relpath(os.path.join(root, f), A)
                os.makedirs(os.path.dirname(os.path.join(OUT, rel)), exist_ok=True)
                shutil.copy2(os.path.join(root, f), os.path.join(OUT, rel))
os.makedirs(os.path.join(OUT, "recursos", "archivos"), exist_ok=True)
for pdf in glob.glob(os.path.join(MARKETING, "public", "recursos", "archivos", "*-agrodevec.pdf")):
    shutil.copy2(pdf, os.path.join(OUT, "recursos", "archivos", os.path.basename(pdf)))

for route, fname in pages.items():
    src = fname if os.path.exists(f"{A}/{fname}") else ("blog-roles-y-permisos-cadena-cacao.html" if fname.startswith("blog-") else "cookies.html")
    old = open(f"{A}/{src}", encoding="utf-8").read()
    page_id = re.search(r'window.__PV_PAGE="([^"]*)"', old).group(1) if src == fname else fname[:-5]
    ssr = get(route)
    title = re.search(r"<title>(.*?)</title>", ssr, re.S).group(1)
    desc = re.search(r'<meta name="description" content="([^"]*)"', ssr).group(1)
    b0 = ssr.find(">", ssr.find("<body")) + 1
    b1 = ssr.rfind("</body>")
    body = re.sub(r"<script\b[^>]*>.*?</script>", "", ssr[b0:b1], flags=re.S)
    body = re.sub(r'(?<=[" ,])/marca/', "marca/", body)
    for a_, b_ in ENLACES:
        body = body.replace(a_, b_)
    s1 = old.find('</style>\n<div hidden') + len('</style>\n')
    s2 = old.find('<div class="consent"')
    assert s1 > 20 and s2 > s1, f"plantilla sin marcadores: {src}"
    new = old[:s1] + body + old[s2:]
    head = (f'<title>{title}</title>\n<meta name="description" content="{desc}">\n<meta name="claude:search" content="{html.escape(SEARCH)}">\n' + ICONS
            + ('<link rel="artifact-thumbnail" href="miniatura.png">\n' if fname == "index.html" else ""))
    # Quita TODA la cabecera agregada por generaciones anteriores (antes se acumulaba) y escribe una sola.
    new = re.sub(r'<title>.*?</title>\n?((<meta name="(description|claude:search|theme-color)"[^>]*>|<link rel="(icon|apple-touch-icon|manifest|artifact-thumbnail)"[^>]*>)\n)*',
                 lambda _: head, new, count=1, flags=re.S)
    new = re.sub(r'window.__PV_PAGE="[^"]*"', f'window.__PV_PAGE="{page_id}"', new)
    new = re.sub(r"var MAP = \{.*?\};", lambda _: f"var MAP = {mapjs};", new, count=1, flags=re.S)
    mm = [x for x in re.finditer(r"<style[^>]*>", new) if "--color-bosque" in new[x.end():new.find("</style>", x.end())]][0]
    e = new.find("</style>", mm.end())
    LL = new[mm.end():e].split("\n")
    assert LL[2].startswith(":root{--color-bosque") and LL[4].startswith(".site-header"), f"estilos inesperados: {fname}"
    LL[2:5] = CSS[1:4]
    new = new[:mm.end()] + "\n".join(LL) + new[e:]
    new = new.replace("AG TECH EC", "AGRODEVEC").replace("AG%20TECH%20EC", "AGRODEVEC")
    open(f"{OUT}/{fname}", "w", encoding="utf-8").write(new)

# Verificación: enlaces internos existentes, sin rutas absolutas del servidor, sin la marca antigua.
errores = []
existentes = {os.path.relpath(os.path.join(r, f), OUT) for r, _, fs in os.walk(OUT) for f in fs}
for f in sorted(x for x in existentes if x.endswith(".html")):
    t = open(os.path.join(OUT, f), encoding="utf-8").read()
    for h in re.findall(r'href="([^"#?]+\.html)', t):
        if not h.startswith("http") and h not in existentes:
            errores.append(f"{f}: enlace roto {h}")
    for h in re.findall(r'href="(/(?:descargas|preferencias|api)[^"]*)"', t):
        errores.append(f"{f}: ruta del servidor {h}")
    if re.search(r'<a href="[^"]*\.html[^"]*" download', t):
        errores.append(f"{f}: enlace a una página con atributo download")
    if t.count('rel="manifest"') != 1 or t.count('<meta name="description"') != 1:
        errores.append(f"{f}: cabecera duplicada")
    if "AG TECH" in t:
        errores.append(f"{f}: marca antigua")
if errores:
    print("\n".join(errores[:20]))
    sys.exit(f"✗ {len(errores)} problemas")
print(f"✓ {sum(1 for x in existentes if x.endswith('.html'))} páginas y {len(existentes)} archivos en {OUT}")
