/** Plantilla de página legal. Muestra un aviso visible mientras el texto sea borrador. */
export function LegalPage({ title, updated, draft = true, children }: { title: string; updated: string; draft?: boolean; children: React.ReactNode }) {
  return (
    <article className="legal-page" aria-labelledby="page-title">
      <div className="container legal-page__inner">
        <p className="eyebrow">Información legal</p>
        <h1 id="page-title">{title}</h1>
        <p className="legal-page__updated">Última actualización: {updated}</p>
        {draft && (
          <p className="legal-page__draft" role="note">
            Borrador pendiente de revisión legal. Los datos entre corchetes se completarán antes de la publicación definitiva.
          </p>
        )}
        <div className="legal-page__body">{children}</div>
      </div>
    </article>
  );
}
