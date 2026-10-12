blocks = [
 ("A","Productores y parcelas","Base de la geolocalización exigida",[
  "Tengo un registro único de todos los productores que me entregan cacao.",
  "Cada productor tiene un identificador que no se repite.",
  "Conozco todas las parcelas de cada productor de las que proviene el cacao.",
  "Cada parcela tiene geolocalización (al menos las coordenadas de un punto).",
  "Las parcelas de más de 4 hectáreas tienen su polígono registrado.",
  "Las coordenadas están en latitud y longitud (WGS 84), con al menos 6 decimales.",
  "Conozco la superficie de cada parcela.",
 ]),
 ("B","Libre de deforestación","Fecha de corte: 31 de diciembre de 2020",[
  "Puedo mostrar que las parcelas no fueron deforestadas después del 31 de diciembre de 2020.",
  "Uso imágenes satelitales o análisis de cobertura forestal para verificarlo.",
  "Registro la fuente, la fecha y el método de cada análisis.",
 ]),
 ("C","Legalidad de la producción","Según la legislación del país de producción",[
  "Tengo evidencia del derecho de uso de la tierra de cada parcela.",
  "Sé si alguna parcela está en un área protegida o con restricciones de uso.",
  "Tengo evidencia sobre derechos laborales y derechos de terceros aplicables.",
  "Mis proveedores cumplen las obligaciones tributarias, comerciales y aduaneras aplicables.",
 ]),
 ("D","Trazabilidad de entregas y lotes","Relación entre origen y producto",[
  "Cada entrega registra productor, parcela, fecha y kilos.",
  "Puedo relacionar cada lote con las entregas que lo componen.",
  "No mezclo cacao de origen conocido con cacao de origen desconocido.",
  "Registro las etapas de procesamiento (fermentación, secado, almacenamiento) y sus pérdidas.",
  "Las cantidades recibidas, procesadas y despachadas cuadran (balance de masa).",
  "Puedo vincular cada embarque con los lotes que contiene.",
 ]),
 ("E","Evidencia y documentos","Lo que respalda cada dato",[
  "Cada documento está vinculado a la entrega, parcela o lote al que corresponde.",
  "Conservo la información y la evidencia durante al menos 5 años.",
  "Puedo reunir la evidencia de un lote en menos de un día.",
 ]),
 ("F","Riesgo y mitigación","Base de la debida diligencia",[
  "Evalúo el riesgo de proveedores y parcelas con criterios definidos y escritos.",
  "Documento las medidas de mitigación cuando encuentro un riesgo.",
  "Registro las verificaciones realizadas (visitas, auditorías, análisis).",
 ]),
 ("G","Relación con compradores","Qué y cómo entrega la información",[
  "Sé qué información piden mis compradores europeos y en qué formato.",
  "Puedo entregar la geolocalización en un formato digital (por ejemplo, GeoJSON).",
  "Sé si mi comprador actúa como operador, comerciante u operador aguas abajo.",
  "Hay una persona responsable de responder estas solicitudes.",
 ]),
 ("H","Sistemas y continuidad","Que la información no dependa de una persona",[
  "Mi información de trazabilidad no depende de una sola persona.",
  "Mis datos están en un sistema y no solo en hojas de cálculo o papel.",
 ]),
]
total = sum(len(b[3]) for b in blocks)
n=0
def block_html(b):
    global n
    letter,title,why,items=b
    rows=""
    for it in items:
        n+=1
        rows+=f'<div class="cl-row"><span class="n">{n:02d}</span><span>{it}</span><span class="opts"><span><i></i>Sí</span><span><i></i>Parcial</span><span><i></i>No</span></span></div>'
    return f'<section class="cl-block"><div class="cl-head"><span class="letter">{letter}</span><h3>{title}</h3><span class="why">{why}</span></div>{rows}</section>'
blocks_html = "".join(block_html(b) for b in blocks)
score_rows = "".join(f'<div>{b[0]}. {b[1]} <span class="muted">({len(b[3])})</span></div><div class="c"></div><div class="c"></div><div class="c"></div>' for b in blocks)

html=f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Checklist de preparación EUDR · AG TECH EC</title>
<link rel="stylesheet" href="brand.css"></head><body>

<section class="page cover">
  <svg class="stripes" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="#B4CF8B" stroke-width="2.2">
  <path d="M0 30 C 30 20, 60 40, 100 28"/><path d="M0 45 C 30 35, 60 55, 100 43"/><path d="M0 60 C 30 50, 60 70, 100 58"/><path d="M0 75 C 30 65, 60 85, 100 73"/></g>
  <g fill="#C47F54"><circle cx="22" cy="27" r="3"/><circle cx="52" cy="47" r="3"/><circle cx="82" cy="60" r="3"/></g></svg>
  <div class="brand">AG TECH EC</div>
  <span class="tag">Checklist · Cacao · Ecuador</span>
  <h1>Checklist de preparación EUDR</h1>
  <p class="sub">{total} puntos para revisar qué información de origen, legalidad, trazabilidad y evidencia tiene organizada su operación de cacao, y qué le falta.</p>
  <p class="platform">Elaborado por AG TECH EC, creadores de Terra Link, plataforma de trazabilidad para cadenas agrícolas.</p>
  <div class="meta">
    <div><strong>Para</strong>Exportadores, procesadores, acopiadores y cooperativas</div>
    <div><strong>Tiempo</strong>15–20 minutos</div>
    <div><strong>Versión</strong>1.0 · octubre de 2026</div>
  </div>
</section>

<section class="page">
  <p class="eyebrow">Antes de empezar</p>
  <h2>Qué pide el EUDR y por qué le afecta</h2>
  <p class="lead">El Reglamento de la Unión Europea sobre productos libres de deforestación (EUDR, Reglamento (UE) 2023/1115, modificado en diciembre de 2025) exige que el cacao y sus derivados que entran al mercado europeo estén libres de deforestación, se hayan producido legalmente y estén cubiertos por una declaración de debida diligencia.</p>

  <div class="grid2">
    <div class="box">
      <h3 style="margin-top:0">Fechas de aplicación</h3>
      <dl class="kv">
        <dt class="num">30 dic 2026</dt><dd>Operadores y comerciantes grandes y medianos.</dd>
        <dt class="num">30 jun 2027</dt><dd>Micro y pequeñas empresas.</dd>
      </dl>
    </div>
    <div class="box">
      <h3 style="margin-top:0">Productos de cacao incluidos</h3>
      <p style="margin:0">Granos, cáscaras, pasta, manteca, polvo y chocolate (partidas arancelarias 1801 a 1806).</p>
    </div>
  </div>

  <h3>Los tres requisitos de fondo</h3>
  <table>
    <tr><th style="width:30%">Requisito</th><th>Qué significa en la práctica</th></tr>
    <tr><td><strong>Libre de deforestación</strong></td><td>El cacao proviene de parcelas que no fueron deforestadas después del <strong>31 de diciembre de 2020</strong>.</td></tr>
    <tr><td><strong>Producción legal</strong></td><td>Se respetó la legislación del país de producción: derecho de uso de la tierra, protección ambiental, derechos laborales y de terceros, derechos humanos, consentimiento libre, previo e informado, y normas tributarias, aduaneras y anticorrupción.</td></tr>
    <tr><td><strong>Debida diligencia</strong></td><td>Se reúne la información (incluida la <strong>geolocalización de todas las parcelas</strong>; polígono para las de más de 4 hectáreas), se evalúa el riesgo y se mitiga antes de presentar la declaración.</td></tr>
  </table>

  <div class="box box--note">
    <h3 style="margin-top:0">¿Quién presenta la declaración?</h3>
    <p style="margin:0">Normalmente la empresa que coloca el producto en el mercado europeo (el <strong>operador</strong>, por ejemplo su importador). Si usted exporta desde Ecuador, su papel es <strong>entregar a su comprador información completa y verificable</strong>: sin ella, el comprador no puede presentar su declaración. Por eso la preparación empieza en el origen.</p>
  </div>

  <h3>Cómo usar este checklist</h3>
  <ol>
    <li>Responda cada punto con <strong>Sí</strong>, <strong>Parcial</strong> o <strong>No</strong>. “Parcial” significa que lo tiene para algunos productores o lotes, pero no para todos.</li>
    <li>Sea estricto: marque “Sí” solo si podría mostrar la evidencia hoy.</li>
    <li>Al final, cuente sus respuestas por bloque en la tabla de resultados.</li>
  </ol>
  <p class="muted" style="font-size:8.5pt">Ecuador figura como país de <strong>riesgo estándar</strong> en la clasificación publicada por la Comisión Europea en 2025, lo que implica una debida diligencia completa. La Comisión prevé revisar esa clasificación; verifique la vigente antes de cada temporada.</p>
</section>

<section class="page">
  <p class="eyebrow">Checklist</p>
  <h2>Revise su operación punto por punto</h2>
  {blocks_html}
</section>

<section class="page">
  <p class="eyebrow">Resultado</p>
  <h2>Cuente sus respuestas</h2>
  <p class="lead">Anote cuántos Sí, Parcial y No tuvo en cada bloque.</p>
  <div class="score">
    <div class="h">Bloque (puntos)</div><div class="h c">Sí</div><div class="h c">Parcial</div><div class="h c">No</div>
    {score_rows}
  </div>

  <h3>Cómo leer el resultado</h3>
  <table>
    <tr><th style="width:32%">Si en un bloque tiene…</th><th>Lectura orientativa</th></tr>
    <tr><td>Todo en “Sí”</td><td>El bloque está bien encaminado. Verifique que la evidencia esté vinculada y sea fácil de encontrar.</td></tr>
    <tr><td>Algún “Parcial”</td><td>La práctica existe, pero no cubre a todos los productores o lotes. Es la brecha más frecuente y la más rápida de cerrar.</td></tr>
    <tr><td>Uno o más “No”</td><td>Es una brecha que su comprador probablemente detectará. Priorícela, empezando por los bloques A, B y D.</td></tr>
  </table>
  <p class="muted" style="font-size:9pt">Los bloques <strong>A (parcelas)</strong>, <strong>B (deforestación)</strong> y <strong>D (lotes)</strong> son la base: sin ellos, el resto de la información no se puede relacionar con el producto que se exporta.</p>

  <div class="cta">
    <h3>¿Quiere revisarlo con nuestro equipo?</h3>
    <p>En una conversación de 30 minutos revisamos su resultado, identificamos las brechas prioritarias y le mostramos cómo organizarlas con Terra Link.</p>
    <p class="contact">agtech.ec/diagnostico · WhatsApp +593 98 778 1303</p>
    <p class="contact">Oficina: Av. de los Shyris N35-174 y Suecia, Quito, Ecuador · Tel. +593 2 515 5524</p>
  </div>

  <p class="legal">Este checklist es una herramienta de autoevaluación orientativa elaborada por AG TECH EC. No constituye asesoría legal, no certifica el cumplimiento del EUDR y no sustituye la evaluación del operador ni las orientaciones oficiales de la Comisión Europea. Información vigente a octubre de 2026; las fechas y la clasificación de países pueden cambiar.</p>
</section>
</body></html>'''
open('checklist.html','w').write(html)
print(total)
