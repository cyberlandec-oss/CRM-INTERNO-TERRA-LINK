import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SubmitButton } from "@/components/SubmitButton";
import { clientIp } from "@/lib/auth/session";
import { RESET_MINUTES, requestPasswordReset, resetPassword, resetTokenState } from "@/lib/auth/reset";
import { PasswordInput } from "@/components/PasswordInput";

export const metadata: Metadata = { title: "Recuperar contraseña", robots: { index: false } };

async function requestAction(formData: FormData) {
  "use server";
  const res = await requestPasswordReset(String(formData.get("email") ?? ""), await clientIp());
  if (!res.ok) redirect("/recuperar-clave?error=" + encodeURIComponent(res.error));
  redirect("/recuperar-clave?enviado=1");
}

async function resetAction(formData: FormData) {
  "use server";
  const token = String(formData.get("token") ?? "");
  const next = String(formData.get("next") ?? "");
  const again = String(formData.get("again") ?? "");
  const back = (msg: string) => redirect(`/recuperar-clave?token=${encodeURIComponent(token)}&error=${encodeURIComponent(msg)}`);
  if (next !== again) back("Las contraseñas no coinciden.");
  const res = await resetPassword(token, next, await clientIp());
  if (!res.ok) back(res.error);
  redirect("/login?ok=" + encodeURIComponent("Contraseña restablecida. Ingrese con la nueva contraseña."));
}

const STATE_MSG = {
  USED: "Este enlace ya se usó o fue reemplazado por uno más reciente.",
  EXPIRED: `Este enlace venció (dura ${RESET_MINUTES} minutos).`,
  INVALID: "El enlace no es válido o está incompleto.",
} as const;

export default async function RecoverPage({ searchParams }: PageProps<"/recuperar-clave">) {
  const sp = await searchParams;
  const token = typeof sp.token === "string" ? sp.token : "";
  const error = typeof sp.error === "string" ? sp.error : null;
  const state = token ? await resetTokenState(token) : null;
  return (
    <main className="auth">
      <div className="auth-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="auth-logo" src="/marca/terra-link-lockup-oficial-color-56px@1x.png" srcSet="/marca/terra-link-lockup-oficial-color-56px@1x.png 1x, /marca/terra-link-lockup-oficial-color-56px@2x.png 2x" alt="Terra Link" height={56} />
        <div className="brand-dark">AGRODEVEC</div>
        {state === "VALID" ? (
          <>
            <div className="brand-sub">Elija una nueva contraseña</div>
            <form action={resetAction} className="stack">
              <input type="hidden" name="token" value={token} />
              <div className="field">
                <label htmlFor="next">Nueva contraseña</label>
                <PasswordInput id="next" name="next" autoComplete="new-password" minLength={12} maxLength={128} required />
                <span className="hint">Mínimo 12 caracteres, con letras y números, sin incluir su usuario.</span>
              </div>
              <div className="field">
                <label htmlFor="again">Repita la nueva contraseña</label>
                <PasswordInput id="again" name="again" autoComplete="new-password" minLength={12} maxLength={128} required />
              </div>
              {error && <p className="notice bad" role="alert">{error}</p>}
              <SubmitButton>Guardar y cerrar mis sesiones</SubmitButton>
            </form>
          </>
        ) : sp.enviado ? (
          <>
            <div className="brand-sub">Revise su correo</div>
            <p role="status">Si el correo corresponde a una cuenta activa del CRM, le enviamos un enlace para elegir una nueva contraseña. Vence en {RESET_MINUTES} minutos y sirve una sola vez.</p>
            <p className="small muted">¿No llega? Revise la carpeta de spam o pida ayuda al superusuario.</p>
          </>
        ) : (
          <>
            <div className="brand-sub">Recuperar contraseña</div>
            {state && <p className="notice bad" role="alert">{STATE_MSG[state]} Pida uno nuevo aquí.</p>}
            <form action={requestAction} className="stack">
              <div className="field">
                <label htmlFor="email">Usuario (correo)</label>
                <input id="email" name="email" type="email" autoComplete="username" required />
              </div>
              {error && <p className="notice bad" role="alert">{error}</p>}
              <SubmitButton>Enviarme un enlace</SubmitButton>
            </form>
          </>
        )}
        <p className="small mt"><Link href="/login">Volver a ingresar</Link></p>
      </div>
    </main>
  );
}
