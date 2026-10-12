import Link from "next/link";
import { can, requireUser } from "@/lib/auth/session";

export default async function MailLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <>
      <nav className="tabs" aria-label="Correo">
        <Link href="/correos">Plantillas</Link>
        {can(user, ["MARKETING", "COMERCIAL"]) && <Link href="/correos/bandeja">Bandeja de envíos</Link>}
        <Link href="/correos/campanas">Campañas</Link>
      </nav>
      {children}
    </>
  );
}
