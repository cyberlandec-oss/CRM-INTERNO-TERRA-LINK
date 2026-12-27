"use client";

import { useEffect, useState } from "react";

/** Fechas de aplicación del EUDR (Reglamento (UE) 2023/1115 modificado en diciembre de 2025). Revisar cada temporada. */
const GRANDES = Date.UTC(2026, 11, 30);
const PEQUENAS = Date.UTC(2027, 5, 30);
const dias = (a: number, b: number) => Math.ceil((b - a) / 86_400_000);

/** Barra superior con la cuenta real hasta cada fecha (se calcula en el navegador, siempre al día). */
export function UrgencyBar() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);
  let txt = "EUDR: aplica desde el 30 de diciembre de 2026 a grandes y medianas empresas, y desde el 30 de junio de 2027 a micro y pequeñas.";
  if (now !== null) {
    if (now < GRANDES) txt = `Faltan ${dias(now, GRANDES)} días para que el EUDR aplique a grandes y medianas empresas (30 dic 2026).`;
    else if (now < PEQUENAS) txt = `El EUDR ya aplica a grandes y medianas empresas · Faltan ${dias(now, PEQUENAS)} días para micro y pequeñas (30 jun 2027).`;
    else txt = "El EUDR ya aplica a todas las empresas que colocan cacao en la Unión Europea.";
  }
  return (
    <div className="lp-urgency" role="note">
      <span className="lp-urgency__dot" aria-hidden />
      <span>{txt}</span>
    </div>
  );
}
