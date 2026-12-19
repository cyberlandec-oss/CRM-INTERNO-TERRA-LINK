/**
 * PROVISIONAL — Sustituir por los SVG maestros aprobados (H01-BRAND-ALIGNMENT §4 y §8).
 * No se redibuja el isotipo Terra Link: hasta tener el arte cotejado solo se muestra el nombre.
 * Nunca combinar ambas firmas en un único logo.
 */
export function AgrodevecWordmark({ inverse = false }: { inverse?: boolean }) {
  return (
    <span className={`wordmark ${inverse ? "wordmark--inverse" : ""}`} data-placeholder="logo-agrodevec">
      AGRODEVEC
    </span>
  );
}

export function TerraLinkLockupPlaceholder() {
  return (
    <span className="lockup-placeholder" data-placeholder="logo-terra-link" title="Logo provisional: pendiente del SVG maestro">
      TERRA LINK
    </span>
  );
}

/** Firma del encabezado: el producto (Terra Link). AGRODEVEC se mantiene en el pie como empresa. */
export function TerraLinkWordmark() {
  return (
    <span className="wordmark wordmark--terra" data-placeholder="logo-terra-link">
      TERRA LINK
    </span>
  );
}
