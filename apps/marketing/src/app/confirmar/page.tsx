import type { Metadata } from "next";
import { ConfirmView } from "./ConfirmView";

export const metadata: Metadata = {
  title: "Confirmar correo",
  description: "Confirmación del correo para ver el resultado del diagnóstico o registrar su solicitud.",
  robots: { index: false, follow: false },
};

/** Destino del enlace de confirmación que envía el CRM (diagnóstico, demo y contacto). */
export default function ConfirmarPage() {
  return (
    <div className="page-body">
      <div className="container">
        <ConfirmView />
      </div>
    </div>
  );
}
