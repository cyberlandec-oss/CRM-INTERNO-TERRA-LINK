/**
 * Campañas pagadas (LinkedIn, Meta). Cada landing es una entrada de CAMPANAS: el diseño es común y el contenido
 * se escribe aquí. Para crear otra landing, copie una entrada, cambie slug, textos y recurso, y añádala al mapa.
 *
 * Reglas de contenido (brand book §05 y §34, MKT-03 §5):
 * - Tono comercial directo, pero solo con afirmaciones verificables: sin cifras de impacto inventadas, logos de
 *   clientes, testimonios ni valoraciones sin autorización.
 * - Los recursos orientan: no certifican conformidad EUDR ni sustituyen asesoría legal.
 * - Fechas, sanciones y clasificación de países: revisar antes de cada temporada.
 */

export type Canal = "linkedin" | "meta" | "general";

export type Hero = {
  etiqueta: string;
  titulo: string;
  /** Parte del título que se resalta en color. Debe aparecer literal dentro de `titulo`. */
  resaltado: string;
  bajada: string;
  cta: string;
};

export type Interactivo =
  | { tipo: "quiz"; kicker: string; titulo: string; subtitulo: string; items: { letra: string; titulo: string; puntos: number; ejemplo: string }[] }
  | { tipo: "cadena"; kicker: string; titulo: string; subtitulo: string };

export type Campana = {
  slug: string;
  /** Nombre interno (CRM, informes). */
  nombre: string;
  /** utm_campaign recomendado para los enlaces de los anuncios (MKT-02 §2). */
  utmCampaign: string;
  recurso: { id: "checklist-eudr" | "guia-trazabilidad"; titulo: string; corto: string; archivo: string; detalle: string; paginas: [string, string, string] };
  meta: { title: string; description: string };
  /** Texto base y variaciones por red: LinkedIn (rol y empresa) y Meta (directo, móvil). Se eligen con utm_source. */
  hero: Hero;
  porCanal: Partial<Record<Exclude<Canal, "general">, Partial<Hero>>>;
  /** Tres garantías bajo el botón del formulario. */
  garantias: string[];
  cifras: { valor: string; texto: string }[];
  /** Cinta en movimiento con los temas que cubre. */
  cinta: string[];
  riesgo: { kicker: string; titulo: string; texto: string; items: { valor: string; titulo: string; texto: string }[]; fuente: string };
  comparacion: { titulo: string; sin: { titulo: string; items: string[] }; con: { titulo: string; items: string[] } };
  interactivo: Interactivo;
  dentro: { titulo: string; items: { titulo: string; texto: string }[] };
  pasos: { titulo: string; items: { titulo: string; texto: string }[] };
  faq: { pregunta: string; respuesta: string }[];
  cierre: { titulo: string; texto: string; cta: string };
  aviso: string;
};

const checklistEudr: Campana = {
  slug: "checklist-eudr",
  nombre: "Checklist EUDR · exportadores de cacao",
  utmCampaign: "in_eudr_checklist_2027q1",
  recurso: {
    id: "checklist-eudr",
    titulo: "Checklist de preparación EUDR",
    corto: "el checklist",
    archivo: "/archivos/checklist-preparacion-eudr-agrodevec.pdf",
    detalle: "PDF · 5 páginas",
    paginas: ["/portadas/checklist-p1.jpg", "/portadas/checklist-p2.jpg", "/portadas/checklist-p3.jpg"],
  },
  meta: {
    title: "Checklist EUDR para cacao: 32 puntos en 20 minutos · AGRODEVEC",
    description: "Descubra hoy qué pruebas de origen, legalidad y trazabilidad le faltan a su cacao para Europa. Checklist gratuito de 32 puntos.",
  },
  hero: {
    etiqueta: "EUDR · Cacao · Ecuador",
    titulo: "Sin pruebas de origen, su cacao no entra a Europa.",
    resaltado: "no entra a Europa.",
    bajada: "Descubra en 20 minutos qué le va a pedir su comprador europeo y qué no podría demostrar hoy. 32 puntos, sin tecnicismos, con prioridades claras.",
    cta: "Descargar gratis ahora",
  },
  porCanal: {
    linkedin: {
      etiqueta: "Para exportadores, procesadores y cooperativas",
      titulo: "Su comprador europeo le va a pedir pruebas. ¿Las tiene hoy?",
      resaltado: "¿Las tiene hoy?",
      bajada: "Antes de que llegue la próxima solicitud de debida diligencia, mida punto por punto qué puede demostrar: parcelas, deforestación, legalidad, lotes y evidencia.",
    },
    meta: {
      etiqueta: "Gratis · 20 minutos",
      titulo: "32 preguntas para saber si su cacao puede entrar a Europa",
      resaltado: "puede entrar a Europa",
      bajada: "Responda Sí, Parcial o No y sepa hoy mismo en qué tiene que trabajar primero.",
      cta: "Enviármelo ahora",
    },
  },
  garantias: ["100 % gratis", "Descarga al confirmar su correo", "Sin llamadas de venta"],
  cifras: [
    { valor: "32", texto: "puntos de control" },
    { valor: "8", texto: "frentes de la debida diligencia" },
    { valor: "20 min", texto: "para completarlo" },
    { valor: "1", texto: "plan de prioridades al final" },
  ],
  cinta: ["Productores y parcelas", "Geolocalización", "Libre de deforestación", "Legalidad", "Entregas y lotes", "Evidencia", "Riesgo y mitigación", "Compradores", "Sistemas"],
  riesgo: {
    kicker: "Lo que está en juego",
    titulo: "Su comprador arriesga demasiado como para aceptar dudas",
    texto: "Quien coloca el cacao en la Unión Europea responde ante las autoridades. Por eso le exigirá pruebas completas o buscará otro proveedor que sí las tenga.",
    items: [
      { valor: "≥ 4 %", titulo: "de la facturación del importador", texto: "Las multas máximas deben llegar al menos al 4 % de la facturación anual del operador en la Unión." },
      { valor: "Decomiso", titulo: "del producto y sus ingresos", texto: "Las autoridades pueden retirar el producto y los ingresos obtenidos con él." },
      { valor: "Hasta 12 meses", titulo: "fuera de contratos públicos", texto: "Exclusión temporal de licitaciones y del acceso a financiamiento público." },
    ],
    fuente: "Reglamento (UE) 2023/1115, artículo 25. Las sanciones las aplica cada Estado miembro al operador en la UE.",
  },
  comparacion: {
    titulo: "Dos formas de recibir la próxima solicitud de su comprador",
    sin: { titulo: "Sin preparación", items: ["Buscar coordenadas y papeles a última hora", "Lotes que nadie puede reconstruir", "Parcelas grandes sin polígono", "La información vive en una sola persona", "El embarque espera… o se pierde"] },
    con: { titulo: "Con el checklist resuelto", items: ["Sabe exactamente qué tiene y qué falta", "Cada lote conectado con sus parcelas", "Geolocalización lista para entregar", "Evidencia ordenada y a mano", "Responde con seguridad y retiene al cliente"] },
  },
  interactivo: {
    tipo: "quiz",
    kicker: "Haga la prueba ahora",
    titulo: "¿Cuánto podría demostrar hoy?",
    subtitulo: "Un punto real de cada bloque del checklist. Marque «Sí» solo si podría mostrar la evidencia hoy.",
    items: [
      { letra: "A", titulo: "Productores y parcelas", puntos: 7, ejemplo: "Las parcelas de más de 4 hectáreas tienen su polígono registrado." },
      { letra: "B", titulo: "Libre de deforestación", puntos: 3, ejemplo: "Registro la fuente, la fecha y el método de cada análisis." },
      { letra: "C", titulo: "Legalidad de la producción", puntos: 4, ejemplo: "Tengo evidencia del derecho de uso de la tierra de cada parcela." },
      { letra: "D", titulo: "Entregas y lotes", puntos: 6, ejemplo: "No mezclo cacao de origen conocido con cacao de origen desconocido." },
      { letra: "E", titulo: "Evidencia y documentos", puntos: 3, ejemplo: "Puedo reunir la evidencia de un lote en menos de un día." },
      { letra: "F", titulo: "Riesgo y mitigación", puntos: 3, ejemplo: "Documento las medidas de mitigación cuando encuentro un riesgo." },
      { letra: "G", titulo: "Relación con compradores", puntos: 4, ejemplo: "Sé qué información piden mis compradores europeos y en qué formato." },
      { letra: "H", titulo: "Sistemas y continuidad", puntos: 2, ejemplo: "Mi información de trazabilidad no depende de una sola persona." },
    ],
  },
  dentro: {
    titulo: "Qué recibe",
    items: [
      { titulo: "Qué pide el EUDR, en una página", texto: "Fechas, productos de cacao incluidos, los tres requisitos y quién presenta la declaración." },
      { titulo: "32 puntos en 8 bloques", texto: "Productores, parcelas, deforestación, legalidad, lotes, evidencia, riesgo, compradores y sistemas." },
      { titulo: "Su resultado y por dónde empezar", texto: "Tabla de conteo por bloque, lectura orientativa y las tres prioridades que sostienen todo lo demás." },
    ],
  },
  pasos: {
    titulo: "En 3 pasos",
    items: [
      { titulo: "Déjenos sus datos", texto: "Formulario corto en dos pasos. Menos de un minuto." },
      { titulo: "Confirme su correo", texto: "Abra el enlace que le enviamos: la descarga empieza al instante." },
      { titulo: "Mida y priorice", texto: "Complete los 32 puntos y sepa qué atacar primero." },
    ],
  },
  faq: [
    { pregunta: "¿Tiene algún costo?", respuesta: "No. El checklist es gratuito. Solo le pedimos sus datos para enviárselo y, si lo desea, mantenerle al tanto con contenido útil sobre trazabilidad." },
    { pregunta: "¿Por qué debo confirmar mi correo?", respuesta: "Para asegurarnos de que el checklist llegue a la persona correcta. Al confirmar, la descarga empieza en la misma página." },
    { pregunta: "¿El checklist certifica que cumplo el EUDR?", respuesta: "No. Es una herramienta de autoevaluación orientativa. La conformidad depende de la evidencia, de la evaluación de riesgo y de la revisión que haga el operador en la UE." },
    { pregunta: "Mi empresa es pequeña, ¿me sirve?", respuesta: "Sí. Los puntos son los mismos; cambia la fecha: para micro y pequeñas empresas el reglamento aplica desde el 30 de junio de 2027." },
    { pregunta: "¿Qué hacen con mis datos?", respuesta: "Los usamos para enviarle el checklist y, solo si usted lo acepta, contenido relacionado. Puede darse de baja en cualquier correo. Detalles en nuestra política de privacidad." },
  ],
  cierre: {
    titulo: "Que la próxima solicitud no le tome por sorpresa.",
    texto: "Llegue a la próxima solicitud de su comprador sabiendo exactamente qué tiene y qué le falta. Son 20 minutos.",
    cta: "Quiero el checklist gratis",
  },
  aviso: "Herramienta orientativa elaborada por AGRODEVEC a partir del Reglamento (UE) 2023/1115, modificado en diciembre de 2025. No constituye asesoría legal ni certifica conformidad. Verifique fechas, sanciones y la clasificación de riesgo vigente antes de cada temporada.",
};

const guiaTrazabilidad: Campana = {
  slug: "guia-trazabilidad",
  nombre: "Guía de trazabilidad · operaciones y cooperativas",
  utmCampaign: "in_trazabilidad_guia_2027q1",
  recurso: {
    id: "guia-trazabilidad",
    titulo: "Guía práctica de trazabilidad",
    corto: "la guía",
    archivo: "/archivos/guia-practica-trazabilidad-agrodevec.pdf",
    detalle: "PDF · 6 páginas",
    paginas: ["/portadas/guia-p1.jpg", "/portadas/guia-p2.jpg", "/portadas/guia-p3.jpg"],
  },
  meta: {
    title: "Guía práctica de trazabilidad del cacao: del embarque a la parcela · AGRODEVEC",
    description: "Cómo vincular productores, parcelas, entregas, lotes y embarques para reconstruir su cadena en menos de un día. Plan de 90 días. Gratis.",
  },
  hero: {
    etiqueta: "Trazabilidad · Cacao · Ecuador",
    titulo: "Una sola entrega sin parcela compromete todo el lote.",
    resaltado: "compromete todo el lote.",
    bajada: "La guía práctica para conectar productores, parcelas, entregas, lotes y embarques, y reconstruir cualquier embarque hasta su origen en menos de un día.",
    cta: "Descargar la guía gratis",
  },
  porCanal: {
    linkedin: {
      etiqueta: "Para jefes de operaciones, calidad y exportación",
      titulo: "¿Puede reconstruir un embarque hasta sus parcelas en menos de un día?",
      resaltado: "en menos de un día?",
      bajada: "Es la prueba que hará su comprador. La guía le muestra qué datos registrar en cada eslabón, cómo levantar bien la geolocalización y un plan de 90 días para lograrlo.",
    },
    meta: {
      etiqueta: "Gratis · Plan de 90 días",
      titulo: "Del saco de cacao al contenedor, sin perder el origen",
      resaltado: "sin perder el origen",
      bajada: "La guía práctica para ordenar productores, parcelas y lotes. Ejemplos prácticos y un plan paso a paso.",
      cta: "Enviármela ahora",
    },
  },
  garantias: ["100 % gratis", "Descarga al confirmar su correo", "Sin llamadas de venta"],
  cifras: [
    { valor: "6", texto: "eslabones conectados" },
    { valor: "90 días", texto: "plan de trabajo" },
    { valor: "< 1 día", texto: "para reconstruir un embarque" },
    { valor: "6", texto: "buenas prácticas de geolocalización" },
  ],
  cinta: ["Productor", "Parcela", "Entrega", "Procesamiento", "Lote", "Embarque", "Balance de masa", "Punto o polígono", "Códigos únicos"],
  riesgo: {
    kicker: "Dónde se pierde el origen",
    titulo: "Los cuatro errores que rompen una cadena",
    texto: "Una lista de productores, un mapa de parcelas y una hoja de despachos no sirven si no hay un dato que los una. Estos son los errores más frecuentes:",
    items: [
      { valor: "01", titulo: "Nombres en lugar de códigos", texto: "«Juan Pérez» aparece escrito de tres formas distintas; un código no." },
      { valor: "02", titulo: "Entregas sin parcela", texto: "Se registra al productor, pero no de cuál de sus parcelas vino el cacao." },
      { valor: "03", titulo: "Lotes sin composición", texto: "Se sabe cuánto pesa el lote, pero no qué entregas lo forman." },
      { valor: "04", titulo: "Pérdidas no registradas", texto: "Los kilos de entrada y salida no cuadran y nadie puede explicar la diferencia." },
    ],
    fuente: "Guía práctica de trazabilidad, sección 2.",
  },
  comparacion: {
    titulo: "Registros sueltos o una cadena que se puede reconstruir",
    sin: { titulo: "Registros sueltos", items: ["Hojas de cálculo que no se hablan", "Coordenadas tomadas desde la oficina", "Lotes que mezclan origen desconocido", "Kilos que no cuadran entre etapas", "Días para responder a un comprador"] },
    con: { titulo: "Cadena vinculada", items: ["Cada registro lleva el código del anterior", "Puntos y polígonos levantados en campo", "Lotes con su composición y sus kilos", "Balance de masa en cada etapa", "Un embarque reconstruido en menos de un día"] },
  },
  interactivo: {
    tipo: "cadena",
    kicker: "Véalo en acción",
    titulo: "Así se reconstruye un embarque",
    subtitulo: "El ejemplo de la guía: un embarque, un lote, tres entregas, dos parcelas. Toque «Reconstruir» y compruebe si usted podría seguir el mismo camino.",
  },
  dentro: {
    titulo: "Qué recibe",
    items: [
      { titulo: "Datos mínimos por eslabón", texto: "Qué registrar y qué evidencia guardar en productor, parcela, entrega, proceso, lote y embarque." },
      { titulo: "Geolocalización bien hecha", texto: "Punto o polígono, formato, buenas prácticas en campo y señales de alerta para detectar errores." },
      { titulo: "Lotes y balance de masa", texto: "Un ejemplo completo para explicar cada kilo y las reglas para no perder el origen en la planta." },
      { titulo: "Plan de 90 días", texto: "Seis etapas, de los registros dispersos a la prueba de reconstrucción." },
    ],
  },
  pasos: {
    titulo: "En 3 pasos",
    items: [
      { titulo: "Déjenos sus datos", texto: "Formulario corto en dos pasos. Menos de un minuto." },
      { titulo: "Confirme su correo", texto: "Abra el enlace que le enviamos: la descarga empieza al instante." },
      { titulo: "Aplique el plan", texto: "Empiece por el inventario y los códigos únicos esta misma semana." },
    ],
  },
  faq: [
    { pregunta: "¿Tiene algún costo?", respuesta: "No. La guía es gratuita. Solo le pedimos sus datos para enviársela y, si lo desea, mantenerle al tanto con contenido útil sobre trazabilidad." },
    { pregunta: "¿Necesito un sistema para aplicar la guía?", respuesta: "No. Los principios funcionan con cualquier herramienta. Un sistema ayuda a mantener los vínculos y la evidencia cuando el volumen crece." },
    { pregunta: "¿Sirve para el EUDR?", respuesta: "Le ayuda a organizar la información que la debida diligencia necesita: geolocalización, entregas, lotes y evidencia. No certifica conformidad ni sustituye asesoría legal." },
    { pregunta: "Soy cooperativa o acopiador, ¿me sirve?", respuesta: "Sí. Está pensada para cualquier eslabón que reciba cacao de productores y lo agrupe en lotes." },
    { pregunta: "¿Qué hacen con mis datos?", respuesta: "Los usamos para enviarle la guía y, solo si usted lo acepta, contenido relacionado. Puede darse de baja en cualquier correo. Detalles en nuestra política de privacidad." },
  ],
  cierre: {
    titulo: "El origen que no registra hoy, no lo recupera mañana.",
    texto: "Cada entrega sin vínculo es una pregunta que no podrá responder. Empiece con la guía esta semana.",
    cta: "Quiero la guía gratis",
  },
  aviso: "Guía elaborada por AGRODEVEC con fines informativos. Los ejemplos y cifras son ilustrativos. No constituye asesoría legal ni certifica el cumplimiento de ninguna norma.",
};

export const CAMPANAS: Record<string, Campana> = { [checklistEudr.slug]: checklistEudr, [guiaTrazabilidad.slug]: guiaTrazabilidad };

/** utm_source → red (MKT-02 §2: linkedin, facebook, instagram). */
export function canalDe(utmSource: string | undefined): Canal {
  const s = (utmSource ?? "").toLowerCase();
  if (s === "linkedin") return "linkedin";
  if (s === "facebook" || s === "instagram" || s === "meta") return "meta";
  return "general";
}

export function heroPara(c: Campana, canal: Canal): Hero {
  const extra = canal === "general" ? {} : (c.porCanal[canal] ?? {});
  return { ...c.hero, ...extra };
}
