import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildXlsx } from "@/lib/export/xlsx";

const PY = [
  "import sys, zipfile",
  "z = zipfile.ZipFile(sys.argv[1])",
  "print(z.testzip())",
  "print(chr(10).join(z.namelist()))",
  "print(z.read('xl/worksheets/sheet1.xml').decode())",
].join("\n");

describe("buildXlsx", () => {
  it("genera un zip válido con hojas, texto escapado, fechas y sin fórmulas", () => {
    const buf = buildXlsx([
      { name: "Contactos", rows: [["Nombre", "Lead Score", "Alta", "Activo"], ["Ana <Pérez> & Cía", 42, new Date("2026-12-27T14:15:00Z"), true], ["=HYPERLINK(1)", null, null, false]] },
      { name: "Oportunidades/2026", rows: [["Oportunidad"], ["Piloto"]] },
    ]);
    expect(buf.subarray(0, 2).toString()).toBe("PK");
    const f = join(mkdtempSync(join(tmpdir(), "xlsx-")), "t.xlsx");
    writeFileSync(f, buf);
    const out = execFileSync("python3", ["-c", PY, f]).toString();
    expect(out.startsWith("None")).toBe(true);
    expect(out).toContain("xl/worksheets/sheet2.xml");
    expect(out).toContain("Ana &lt;Pérez&gt; &amp; Cía");
    expect(out).toContain("'=HYPERLINK(1)");
    expect(out).toContain('<c r="C2" s="2"><v>46383.3854');
    expect(out).toContain('<autoFilter ref="A1:D3"/>');
  });
});
