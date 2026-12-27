// Copia los PDF de los imanes desde apps/marketing (fuente única) a public/archivos de las landings.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "../../marketing/public/recursos/archivos");
const dst = join(here, "../public/archivos");
const files = ["checklist-preparacion-eudr-agrodevec.pdf", "guia-practica-trazabilidad-agrodevec.pdf"];
mkdirSync(dst, { recursive: true });
for (const f of files) {
  if (!existsSync(join(src, f))) throw new Error(`Falta ${f} en apps/marketing/public/recursos/archivos`);
  copyFileSync(join(src, f), join(dst, f));
}
console.log(`landings: ${files.length} recursos copiados`);
