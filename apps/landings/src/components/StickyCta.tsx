"use client";

import { useEffect, useState } from "react";

/** Botón fijo en el celular: aparece cuando el formulario sale de la pantalla. */
export function StickyCta({ label }: { label: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const target = document.getElementById("formulario");
    if (!target) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(target);
    return () => io.disconnect();
  }, []);
  return (
    <div className={`lp-sticky${show ? " is-on" : ""}`} aria-hidden={!show}>
      <a className="lp-btn lp-btn--primary lp-btn--block" href="#formulario" tabIndex={show ? 0 : -1}>{label}</a>
    </div>
  );
}
