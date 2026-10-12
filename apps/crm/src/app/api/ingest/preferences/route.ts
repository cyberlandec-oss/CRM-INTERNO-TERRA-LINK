import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { contacts } from "@/db/schema";
import { applyPreference } from "@/lib/engine/ingest";
import { readSigned } from "@/lib/util/ingest-guard";

/**
 * Centro de preferencias del sitio (/preferencias con el correo escrito). Por seguridad, con solo el correo se
 * puede dar de baja o elegir "solo recursos"; volver a recibir todo exige el enlace personal del correo.
 * Respuesta idéntica exista o no el correo.
 */
export async function POST(request: Request) {
  const read = await readSigned(request);
  if (read instanceof NextResponse) return read;
  const body = read.body as { email?: string; choice?: string };
  const email = String(body.email ?? "").trim().toLowerCase();
  const choice = (["todo", "solo_recursos", "baja"] as const).find((c) => c === body.choice);
  if (!choice || !email) return NextResponse.json({ ok: false, error: "validation" }, { status: 422 });
  const [c] = await db.select().from(contacts).where(eq(contacts.email, email));
  if (c) await applyPreference(c, choice, "email");
  return NextResponse.json({ ok: true });
}
