"use client";
import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";
import { PasswordInput } from "@/components/PasswordInput";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, undefined);
  return (
    <form action={action} className="stack" noValidate>
      <input type="hidden" name="next" value={next} />
      <div className="field">
        <label htmlFor="email">Usuario (correo)</label>
        <input id="email" name="email" type="email" autoComplete="username" required autoFocus />
      </div>
      <div className="field">
        <label htmlFor="password">Contraseña</label>
        <PasswordInput id="password" name="password" autoComplete="current-password" required />
      </div>
      {state?.error && (
        <p className="notice bad" role="alert">
          {state.error}
        </p>
      )}
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? "Ingresando…" : "Ingresar"}
      </button>
    </form>
  );
}
