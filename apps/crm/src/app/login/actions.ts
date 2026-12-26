"use server";
import { redirect } from "next/navigation";
import { login, logout } from "@/lib/auth/session";

export type LoginState = { error?: string } | undefined;

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/");
  if (!email || !password) return { error: "Escriba su usuario y contraseña." };
  const res = await login(email, password);
  if (!res.ok) return { error: res.error };
  redirect(res.mustChangePassword ? "/cambiar-clave" : next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/");
}

export async function logoutAction() {
  await logout();
  redirect("/login");
}
