import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth/session";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Ingresar" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const user = await currentUser();
  if (user) redirect(user.mustChangePassword ? "/cambiar-clave" : "/");
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "/";
  return (
    <main className="auth">
      <div className="auth-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="auth-logo" src="/marca/terra-link-lockup-oficial-color-56px@1x.png" srcSet="/marca/terra-link-lockup-oficial-color-56px@1x.png 1x, /marca/terra-link-lockup-oficial-color-56px@2x.png 2x" alt="Terra Link" height={56} />
        <div className="brand-dark">AGRODEVEC</div>
        <div className="brand-sub">CRM interno · solo personal autorizado</div>
        <LoginForm next={next} />
        <p className="small muted mt">
          ¿Olvidó su contraseña? Pida al superusuario que la restablezca desde Configuración → Usuarios. Los accesos quedan registrados.
        </p>
      </div>
    </main>
  );
}
