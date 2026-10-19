"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Ayudas de lectura globales:
 *  - Al cambiar de página (sin #ancla), la nueva página empieza siempre arriba.
 *  - Barra de progreso de lectura bajo el encabezado.
 *  - Botón flotante «Volver arriba», con anillo de progreso, encima del botón de WhatsApp.
 */
export function ScrollAssist() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.location.hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      setProgress(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0);
      setVisible(y > Math.min(600, window.innerHeight * 0.8));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
    document.getElementById("contenido")?.focus({ preventScroll: true });
  };

  const C = 2 * Math.PI * 22;
  return (
    <>
      <div className="read-progress" aria-hidden="true"><span style={{ transform: `scaleX(${progress})` }} /></div>
      <button
        type="button"
        className={`to-top${visible ? " is-visible" : ""}`}
        onClick={toTop}
        aria-label="Volver al inicio de la página"
        title="Volver arriba"
        tabIndex={visible ? 0 : -1}
        aria-hidden={!visible}
      >
        <svg className="to-top__ring" viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="22" className="to-top__track" />
          <circle cx="24" cy="24" r="22" className="to-top__bar" strokeDasharray={C} strokeDashoffset={C * (1 - progress)} />
        </svg>
        <svg className="to-top__arrow" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </>
  );
}
