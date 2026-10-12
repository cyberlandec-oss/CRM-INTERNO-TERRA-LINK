import bcrypt from "bcryptjs";

/** Política de contraseñas: 12+ caracteres, letras y números, sin contener el usuario. */
export function passwordProblem(password: string, email?: string): string | null {
  if (password.length < 12) return "La contraseña debe tener al menos 12 caracteres.";
  if (password.length > 128) return "La contraseña es demasiado larga.";
  if (!/[a-záéíóúñ]/i.test(password) || !/\d/.test(password)) return "Use letras y números.";
  const local = email?.split("@")[0]?.toLowerCase();
  if (local && local.length >= 3 && password.toLowerCase().includes(local)) return "La contraseña no puede contener su usuario.";
  return null;
}

export const hashPassword = (password: string) => bcrypt.hash(password, 12);

/** Contraseña temporal segura para altas y restablecimientos (el usuario la cambia al ingresar). */
export function temporaryPassword(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  let s = "";
  for (const b of bytes) s += alphabet[b % alphabet.length];
  return `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8, 12)}-${s.slice(12)}7`;
}
