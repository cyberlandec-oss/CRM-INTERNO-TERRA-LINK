import { notFound } from "next/navigation";

/** La raíz no lista campañas: cada landing se abre solo con su enlace exacto desde el anuncio. */
export default function Home() {
  notFound();
}
