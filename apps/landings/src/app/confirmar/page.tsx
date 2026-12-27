import type { Metadata } from "next";
import { Suspense } from "react";
import { ConfirmView } from "./ConfirmView";

export const metadata: Metadata = { title: "Confirmar su correo · AGRODEVEC" };

export default function ConfirmarPage() {
  return (
    <main className="lp-confirm">
      <div className="lp-hero__bg" aria-hidden />
      <div className="lp-confirm__card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/marca/terra-link-cabecera-color-40px@1x.png" srcSet="/marca/terra-link-cabecera-color-40px@1x.png 1x, /marca/terra-link-cabecera-color-40px@2x.png 2x" alt="Terra Link" height={28} />
        <Suspense fallback={<p>Confirmando…</p>}>
          <ConfirmView site={process.env.NEXT_PUBLIC_SITE_URL ?? ""} />
        </Suspense>
      </div>
    </main>
  );
}
