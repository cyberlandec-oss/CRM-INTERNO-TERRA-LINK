"use server";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { audit } from "@/lib/util/audit";
import { importAbmRecords, parseAbmCsv } from "@/lib/import/abm-csv";

export async function importAbmCsvAction(fd: FormData) {
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  const file = fd.get("file");
  if (!(file instanceof File) || !file.size) redirect("/contactos/importar?error=Selecciona+un+CSV.");
  if (file.size > 5_000_000 || !file.name.toLowerCase().endsWith(".csv")) redirect("/contactos/importar?error=El+archivo+debe+ser+CSV+y+menor+a+5+MB.");
  try {
    const records = parseAbmCsv(await file.text());
    const result = await importAbmRecords(records, user.id);
    await audit("abm.csv.import", { userId: user.id, detail: result });
    redirect(`/contactos/importar?ok=${result.contactsCreated}+contactos+y+${result.accountsCreated}+cuentas+importados;+${result.duplicates}+duplicados+omitidos.`);
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e) throw e;
    const msg = e instanceof Error ? e.message : "No se pudo importar el archivo.";
    redirect(`/contactos/importar?error=${encodeURIComponent(msg)}`);
  }
}
