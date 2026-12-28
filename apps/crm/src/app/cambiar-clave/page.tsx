import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SubmitButton } from "@/components/SubmitButton";
import { changePassword, currentUser } from "@/lib/auth/session";
import { PasswordInput } from "@/components/PasswordInput";

export const metadata: Metadata = { title: "Cambiar contraseña" };

async function changeAction(formData: FormData) {
  "use server";
  const user = await currentUser();
  if (!user) redirect("/login");
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const again = String(formData.get("again") ?? "");
  if (next !== again) redirect("/cambiar-clave?error=" + encodeURIComponent("Las contraseñas nuevas no coinciden."));
  const res = await changePassword(user.id, current, next);
  if (!res.ok) redirect("/cambiar-clave?error=" + encodeURIComponent(res.error ?? "No se pudo cambiar."));
  redirect("/?ok=" + encodeURIComponent("Contraseña actualizada."));
}

export default async function ChangePasswordPage({ searchParams }: PageProps<"/cambiar-clave">) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const sp = await searchParams;
  return (
    <main className="auth">
      <div className="auth-card">
        <div className="brand-dark">AGRODEVEC</div>
        <div className="brand-sub">{user.mustChangePassword ? "Antes de continuar, elija una contraseña personal." : "Cambiar contraseña"}</div>
        <form action={changeAction} className="stack">
          <div className="field">
            <label htmlFor="current">Contraseña actual (o temporal)</label>
            <PasswordInput id="current" name="current" autoComplete="current-password" required />
          </div>
          <div className="field">
            <label htmlFor="next">Nueva contraseña</label>
            <PasswordInput id="next" name="next" autoComplete="new-password" minLength={12} required />
            <span className="hint">Mínimo 12 caracteres, con letras y números.</span>
          </div>
          <div className="field">
            <label htmlFor="again">Repita la nueva contraseña</label>
            <PasswordInput id="again" name="again" autoComplete="new-password" minLength={12} required />
          </div>
          {typeof sp.error === "string" && <p className="notice bad" role="alert">{sp.error}</p>}
          <SubmitButton>Guardar contraseña</SubmitButton>
        </form>
      </div>
    </main>
  );
}
