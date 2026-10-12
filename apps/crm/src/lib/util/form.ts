import { redirect } from "next/navigation";

export const s = (fd: FormData, k: string, max = 2000) => String(fd.get(k) ?? "").trim().slice(0, max);
export const opt = (fd: FormData, k: string, max = 2000) => s(fd, k, max) || null;
export const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";
export const int = (fd: FormData, k: string) => {
  const v = Number(s(fd, k));
  return Number.isFinite(v) ? Math.round(v) : null;
};

/** Redirige de vuelta con un mensaje (?ok= o ?error=). */
export function back(path: string, msg: { ok?: string; error?: string }): never {
  const url = new URL(path, "http://x");
  url.searchParams.delete("ok");
  url.searchParams.delete("error");
  if (msg.ok) url.searchParams.set("ok", msg.ok);
  if (msg.error) url.searchParams.set("error", msg.error);
  redirect(url.pathname + url.search);
}
