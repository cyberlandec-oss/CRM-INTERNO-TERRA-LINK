import { currentUser } from "@/lib/auth/session";
import { EXPORTS, exportSheets, type ExportKind } from "@/lib/export/crm";
import { buildXlsx } from "@/lib/export/xlsx";
import { audit } from "@/lib/util/audit";

export const dynamic = "force-dynamic";

/** Descarga en Excel (entrega 10). Solo superusuario: contiene datos personales (LOPDP); cada descarga queda en Auditoría. */
export async function GET(req: Request) {
  const user = await currentUser();
  if (!user || user.mustChangePassword || user.role !== "SUPERADMIN") return new Response("No autorizado", { status: 403 });
  const q = new URL(req.url).searchParams.get("libro") ?? "todo";
  const kinds = (q === "todo" ? Object.keys(EXPORTS) : q.split(",")).filter((k): k is ExportKind => k in EXPORTS);
  if (!kinds.length) return new Response("Libro desconocido", { status: 400 });
  const sheets = await exportSheets(kinds);
  const buf = buildXlsx(sheets);
  const day = new Date(Date.now() - 5 * 3_600_000).toISOString().slice(0, 10);
  await audit("export.xlsx", { userId: user.id, detail: { kinds, rows: sheets.map((s) => s.rows.length - 1) } });
  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="crm-terra-link-${q === "todo" ? "completo" : kinds.join("-")}-${day}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
