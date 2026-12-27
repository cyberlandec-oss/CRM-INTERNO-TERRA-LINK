export default function NotFound() {
  return (
    <main className="lp-404">
      <p className="lp-404__code">404</p>
      <h1>Esta página no existe</h1>
      <p>Si llegó desde un anuncio, es posible que la campaña haya terminado.</p>
      <a className="lp-btn lp-btn--primary" href={process.env.NEXT_PUBLIC_SITE_URL ?? "/"}>Conocer Terra Link</a>
    </main>
  );
}
