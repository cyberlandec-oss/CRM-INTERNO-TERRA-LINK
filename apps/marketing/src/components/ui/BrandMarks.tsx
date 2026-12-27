/**
 * Firmas de marca. AGRODEVEC (la empresa) aún no tiene logo maestro: se muestra su nombre.
 * Terra Link (la plataforma) usa el logo oficial. Nunca combinar ambas firmas en un único logo.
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

/**
 * Logo oficial de Terra Link (paquete «TerraLink_Logo_Plataforma», diciembre 2026), el mismo de la plataforma.
 * Reglas del paquete: se controla solo por la altura; versión a color sobre fondo claro y blanca sobre fondo oscuro;
 * bajo 640 px se muestra solo el isotipo; sin filtros, sombras ni animaciones.
 * Se usan los PNG @1x/2x/3x del paquete: el SVG oficial lleva el isotipo como imagen incrustada (≈200 KB),
 * así que no gana nitidez y pesaría en cada página.
 */
export function TerraLinkLogo({ inverse = false, compact = true, height = 40 }: { inverse?: boolean; compact?: boolean; height?: number }) {
  const v = inverse ? "blanco" : "color";
  const src = (s: string) => `/marca/terra-link-cabecera-${v}-40px@${s}.png`;
  return (
    <span className={`tl-logo ${compact ? "tl-logo--compact" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="tl-logo__full" src={src("1x")} srcSet={`${src("1x")} 1x, ${src("2x")} 2x, ${src("3x")} 3x`} alt="Terra Link" height={height} style={{ height, width: "auto" }} />
      {compact && !inverse && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="tl-logo__mark" src="/marca/terra-link-isotipo-color-32px@1x.png" srcSet="/marca/terra-link-isotipo-color-32px@1x.png 1x, /marca/terra-link-isotipo-color-32px@2x.png 2x, /marca/terra-link-isotipo-color-32px@3x.png 3x" alt="Terra Link" height={32} style={{ height: 32, width: "auto" }} />
      )}
    </span>
  );
}

/** Compatibilidad: la firma del encabezado es el logo oficial. */
export function TerraLinkWordmark() {
  return <TerraLinkLogo />;
}
