/**
 * Campañas pagadas (LinkedIn, Meta). Cada landing es una entrada de CAMPANAS: el diseño es común y el contenido
 * se escribe aquí. Para crear otra landing, copie una entrada, cambie slug, textos y recurso, y añádala al mapa.
 *
 * Reglas de contenido (brand book §05 y §34, MKT-03 §5):
 * - Solo afirmaciones verificables; sin cifras de impacto, logos de clientes ni testimonios sin autorización.
 * - El checklist orienta: no certifica conformidad EUDR ni sustituye asesoría legal.
 * - Fechas y clasificación de países: revisar antes de cada temporada.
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

export type Campana = {
  slug: string;
  /** Nombre interno (CRM, informes). */
  nombre: string;
  /** utm_campaign esperado (MKT-02 §2). Si el anuncio no trae UTM, se usa este. */
  utmCampaign: string;
  recurso: { id: "checklist-eudr" | "guia-trazabilidad"; titulo: string; archivo: string; detalle: string };
  meta: { title: string; description: string };
  /** Texto base y variaciones por red: LinkedIn (rol y empresa) y Meta (directo, móvil). Se eligen con utm_source. */
  hero: Hero;
  porCanal: Partial<Record<Exclude<Canal, "general">, Partial<Hero>>>;
  cifras: { valor: string; texto: string }[];
  dolor: { titulo: string; items: { titulo: string; texto: string }[] };
  bloques: { titulo: string; subtitulo: string; items: { letra: string; titulo: string; puntos: number; ejemplo: string }[] };
  paraQuien: { titulo: string; perfiles: string[] };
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
    archivo: "/archivos/checklist-preparacion-eudr-agrodevec.pdf",
    detalle: "PDF · 5 páginas · versión 1.0",
  },
  meta: {
    title: "Checklist EUDR para cacao: 32 puntos en 20 minutos · AGRODEVEC",
    description: "Revise qué información de origen, legalidad, trazabilidad y evidencia tiene lista su operación de cacao para el EUDR, y qué le falta. Gratis.",
  },
  hero: {
    etiqueta: "EUDR · Cacao · Ecuador",
    titulo: "¿Su cacao está listo para pasar la debida diligencia europea?",
    resaltado: "debida diligencia europea",
    bajada: "Revise en 20 minutos, con 32 puntos concretos, qué información de origen, legalidad y trazabilidad ya puede demostrar y qué le falta antes de que su comprador se la pida.",
    cta: "Quiero el checklist gratis",
  },
  porCanal: {
    linkedin: {
      etiqueta: "Para exportadores, procesadores y cooperativas",
      titulo: "Su comprador europeo le va a pedir pruebas. ¿Las tiene hoy?",
      resaltado: "¿Las tiene hoy?",
      bajada: "Un checklist pensado para equipos de exportación: mida punto por punto su preparación EUDR: parcelas, deforestación, legalidad, lotes y evidencia.",
    },
    meta: {
      etiqueta: "Gratis · 20 minutos",
      titulo: "32 preguntas para saber si su cacao puede entrar a Europa",
      resaltado: "puede entrar a Europa",
      bajada: "Responda Sí, Parcial o No y descubra en qué tiene que trabajar primero. Se lo enviamos a su correo.",
      cta: "Enviármelo ahora",
    },
  },
  cifras: [
    { valor: "32", texto: "puntos concretos" },
    { valor: "8", texto: "bloques de la debida diligencia" },
    { valor: "20 min", texto: "para completarlo" },
    { valor: "Sí · Parcial · No", texto: "sin tecnicismos" },
  ],
  dolor: {
    titulo: "El EUDR no se resuelve el día del embarque",
    items: [
      { titulo: "Aplica desde el 30 de diciembre de 2026", texto: "Para operadores y comerciantes grandes y medianos. Micro y pequeñas empresas, desde el 30 de junio de 2027." },
      { titulo: "Su comprador necesita su información", texto: "La declaración la presenta quien coloca el cacao en la UE, pero no puede hacerlo sin datos completos y verificables desde el origen." },
      { titulo: "Cada parcela, geolocalizada", texto: "Libre de deforestación después del 31 de diciembre de 2020, producida legalmente y con polígono si supera 4 hectáreas." },
    ],
  },
  bloques: {
    titulo: "Qué revisa, bloque por bloque",
    subtitulo: "Los mismos frentes que mirará su comprador. Responda con honestidad: marque «Sí» solo si podría mostrar la evidencia hoy.",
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
  paraQuien: {
    titulo: "Hecho para la cadena del cacao ecuatoriano",
    perfiles: ["Exportadores", "Procesadores", "Acopiadores", "Cooperativas y asociaciones", "Equipos de calidad y certificación", "Compradores que verifican proveedores"],
  },
  pasos: {
    titulo: "Así de simple",
    items: [
      { titulo: "Déjenos sus datos", texto: "Un formulario corto en dos pasos. Sin llamadas sorpresa." },
      { titulo: "Confirme su correo", texto: "Le enviamos un enlace. Al abrirlo, descarga el checklist al instante." },
      { titulo: "Mida y priorice", texto: "Cuente sus respuestas por bloque y sepa por dónde empezar: parcelas, deforestación y lotes primero." },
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
    titulo: "Empiece por saber dónde está",
    texto: "20 minutos hoy le ahorran semanas de urgencias cuando llegue la próxima solicitud de su comprador.",
    cta: "Descargar el checklist",
  },
  aviso: "Herramienta orientativa elaborada por AGRODEVEC a partir del Reglamento (UE) 2023/1115, modificado en diciembre de 2025. No constituye asesoría legal ni certifica conformidad. Verifique fechas y la clasificación de riesgo vigente antes de cada temporada.",
};

export const CAMPANAS: Record<string, Campana> = { [checklistEudr.slug]: checklistEudr };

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
