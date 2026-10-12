/** Diagrama ilustrativo del proceso comercial. */
export function HeroDiagram({ label }: { label: string }) {
  const nodes = [
    { x: 70, y: 84, title: "Objetivo", sub: "Meta comercial" },
    { x: 250, y: 84, title: "Audiencia", sub: "Público prioritario" },
    { x: 70, y: 250, title: "Acción", sub: "Campaña" },
    { x: 250, y: 250, title: "Resultado", sub: "Aprendizaje" },
  ];
  return (
    <figure className="hero-diagram">
      <svg viewBox="0 0 360 360" role="img" aria-label={label}>
        <defs>
          <pattern id="stripes" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
            <line x1="0" y1="0" x2="0" y2="14" stroke="var(--color-hoja)" strokeWidth="5" opacity=".55" />
          </pattern>
        </defs>
        <rect x="8" y="8" width="344" height="344" rx="24" fill="var(--color-blanco)" stroke="var(--line)" />
        <path d="M200 40 L330 58 L318 150 L196 138 Z" fill="url(#stripes)" stroke="var(--color-operacion)" strokeWidth="1.5" strokeDasharray="4 4" />
        <path d="M110 110 C 160 110, 180 110, 210 110" className="hero-diagram__route" />
        <path d="M110 140 C 110 180, 110 200, 110 220" className="hero-diagram__route" />
        <path d="M150 276 C 180 276, 190 276, 210 276" className="hero-diagram__route" />
        {nodes.map((node, index) => (
          <g key={node.title} transform={`translate(${node.x - 50} ${node.y - 26})`}>
            <rect width="140" height="60" rx="12" fill="var(--color-marfil)" stroke="var(--color-bosque)" strokeWidth="1.25" />
            <circle cx="20" cy="30" r="7" fill={index === 3 ? "var(--color-accent)" : "var(--color-operacion)"} />
            <text x="36" y="27" className="hero-diagram__title">{node.title}</text>
            <text x="36" y="44" className="hero-diagram__sub">{node.sub}</text>
          </g>
        ))}
      </svg>
      <figcaption>Esquema · datos de ejemplo</figcaption>
    </figure>
  );
}
