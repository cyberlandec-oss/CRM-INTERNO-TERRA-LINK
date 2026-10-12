type Props = {
  id: string;
  tone?: "marfil" | "blanco" | "bosque" | "operacion";
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "start" | "center";
  children: React.ReactNode;
  className?: string;
};

/** Sección semántica con un único h2 enlazado por aria-labelledby (H01-WIREFRAME §1). */
export function Section({ id, tone = "marfil", eyebrow, title, subtitle, align = "start", children, className }: Props) {
  const headingId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={headingId} className={["section", `section--${tone}`, className].filter(Boolean).join(" ")}>
      <div className="container">
        <header className={`section__header section__header--${align}`}>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2 id={headingId}>{title}</h2>
          {subtitle && <p className="section__subtitle">{subtitle}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
