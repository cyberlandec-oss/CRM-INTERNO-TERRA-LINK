import { and, eq, isNull, or } from "drizzle-orm";
import { formFit, isIcp } from "@/lib/scoring/config";
import { db } from "@/db";
import { accounts, contacts } from "@/db/schema";

export type AbmCsvRecord = { company: string; email: string; firstName: string; lastName: string; jobTitle: string; phone: string; industry: string; companyType: string; website: string; source: string };
const norm = (v: string) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "").trim();
const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

function rowsOf(text: string): string[][] {
  const delimiter = (text.split(/\r?\n/, 1)[0].match(/;/g)?.length ?? 0) > (text.split(/\r?\n/, 1)[0].match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = []; let row: string[] = []; let cell = ""; let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') { if (quoted && text[i + 1] === '"') { cell += '"'; i++; } else quoted = !quoted; }
    else if (!quoted && c === delimiter) { row.push(cell); cell = ""; }
    else if (!quoted && (c === "\n" || c === "\r")) { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); if (row.some((x) => x.trim())) rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (quoted) throw new Error("El CSV contiene comillas sin cerrar.");
  row.push(cell); if (row.some((x) => x.trim())) rows.push(row);
  return rows;
}

export function parseAbmCsv(text: string): AbmCsvRecord[] {
  if (text.length > 5_000_000) throw new Error("El archivo supera 5 MB.");
  const rows = rowsOf(text.replace(/^\uFEFF/, ""));
  if (rows.length < 2) throw new Error("El CSV debe incluir encabezados y al menos una fila.");
  if (rows.length > 10_001) throw new Error("El CSV supera el límite de 10.000 filas.");
  const headers = rows[0].map(norm); const at = (...names: string[]) => headers.findIndex((h) => names.includes(h));
  const companyAt = at("company", "empresa", "organizacion", "cuenta"); const emailAt = at("email", "correo", "correoelectronico");
  if (companyAt < 0 || emailAt < 0) throw new Error("Se requieren las columnas empresa y correo (el correo puede quedar vacío para cuentas sin contacto).");
  const ix = { first: at("firstname", "nombre"), last: at("lastname", "apellido"), title: at("jobtitle", "cargo"), phone: at("phone", "telefono"), industry: at("industry", "rubro", "sector"), type: at("companytype", "tipoempresa", "tipo"), website: at("website", "sitio", "sitioWeb".toLowerCase()), source: at("source", "fuente") };
  const get = (r: string[], i: number) => i >= 0 ? (r[i] ?? "").trim() : "";
  const out: AbmCsvRecord[] = [];
  for (const r of rows.slice(1)) {
    const company = get(r, companyAt).slice(0, 200); if (!company) continue;
    const emails = get(r, emailAt).split(/[;\s]+/).map((x) => x.trim().toLowerCase()).filter(Boolean);
    if (!emails.length) { out.push({ company, email: "", firstName: "", lastName: "", jobTitle: "", phone: get(r, ix.phone).slice(0, 40), industry: normalizeIndustry(get(r, ix.industry)), companyType: get(r, ix.type).slice(0, 80), website: get(r, ix.website).slice(0, 300), source: get(r, ix.source).slice(0, 300) }); continue; }
    for (const email of emails) {
      if (!validEmail.test(email)) throw new Error(`Correo inválido en fila de ${company}.`);
      out.push({ company, email, firstName: get(r, ix.first).slice(0, 80), lastName: get(r, ix.last).slice(0, 80), jobTitle: get(r, ix.title).slice(0, 120), phone: get(r, ix.phone).slice(0, 40), industry: normalizeIndustry(get(r, ix.industry)), companyType: get(r, ix.type).slice(0, 80), website: get(r, ix.website).slice(0, 300), source: get(r, ix.source).slice(0, 300) });
    }
  }
  if (!out.length) throw new Error("No se encontraron filas con empresa.");
  return out;
}

function normalizeIndustry(v: string) { const n = norm(v); return n.includes("cafe") ? "cafe" : n.includes("palma") || n.includes("aceite") ? "palma" : n.includes("cacao") ? "cacao" : ""; }
function normalizeCompany(v: string) { return norm(v); }
function corporateDomain(email: string) { const d = email.split("@")[1]?.toLowerCase(); return !d || /^(gmail|hotmail|outlook|yahoo|live|icloud|protonmail)\./.test(d) ? null : d; }

export async function importAbmRecords(records: AbmCsvRecord[], ownerId: string) {
  return db.transaction(async (tx) => {
    const accountsByName = new Map<string, string>();
    const allAccounts = await tx.select({ id: accounts.id, name: accounts.name, industry: accounts.industry }).from(accounts);
    for (const a of allAccounts) accountsByName.set(normalizeCompany(a.name), a.id);
    let accountsCreated = 0, contactsCreated = 0, duplicates = 0;
    const seenEmails = new Set<string>();
    for (const r of records) {
      const key = normalizeCompany(r.company); let accountId = accountsByName.get(key);
      if (!accountId) {
        const websiteHost = r.website.replace(/^https?:\/\//i, "").replace(/^www\./i, "").split(/[/?#]/)[0].toLowerCase();
        const domain = websiteHost || (r.email ? corporateDomain(r.email) : null);
        const [created] = await tx.insert(accounts).values({ name: r.company, domain, website: r.website || null, industry: r.industry || null, segment: accountSegmentForType(r.companyType), country: "Ecuador", source: "abm_import", ownerId }).onConflictDoNothing().returning({ id: accounts.id });
        accountId = created?.id;
        if (!accountId && domain) { const [byDomain] = await tx.select({ id: accounts.id }).from(accounts).where(eq(accounts.domain, domain)); accountId = byDomain?.id; }
        if (!accountId) throw new Error(`No se pudo crear o asociar la cuenta ${r.company}.`);
        accountsByName.set(key, accountId); if (created) accountsCreated++;
      } else if (r.industry) {
        await tx.update(accounts).set({ industry: r.industry }).where(and(eq(accounts.id, accountId), or(isNull(accounts.industry), eq(accounts.industry, ""))));
      }
      if (r.source || r.phone) {
        await tx.update(accounts).set({ research: { abmImportSource: r.source || "", publicCompanyPhone: r.phone || "" } }).where(and(eq(accounts.id, accountId), isNull(accounts.research)));
      }
      if (!r.email) continue;
      if (seenEmails.has(r.email)) { duplicates++; continue; } seenEmails.add(r.email);
      const person = Boolean(r.firstName || r.lastName);
      const companyType = normalizeCompanyType(r.companyType);
      const jobTitle = r.jobTitle || (person ? null : "Buzón general");
      const fit = formFit({ companyType, jobTitle, freeEmail: !corporateDomain(r.email) });
      const [account] = await tx.select({ enterprise: accounts.isEnterprise }).from(accounts).where(eq(accounts.id, accountId));
      const [createdContact] = await tx.insert(contacts).values({ email: r.email, firstName: r.firstName || (person ? "Contacto" : "Buzón"), lastName: r.lastName || (person ? "público" : "general"), jobTitle, phone: r.phone || null, company: r.company, companyType, segment: contentSegmentForType(companyType), accountId, ownerId, source: "abm", marketingOptIn: false, marketingOptInAt: null, consentAt: null, lifecycle: "LEAD", scoreFitForm: fit.total, scoreFit: fit.total, leadScore: fit.total, icpValid: isIcp(companyType, account?.enterprise ?? false), isTest: false }).onConflictDoNothing({ target: contacts.email }).returning({ id: contacts.id });
      if (createdContact) contactsCreated++; else duplicates++;
    }
    return { accountsCreated, contactsCreated, duplicates };
  });
}
function contentSegmentForType(companyType: string | null) { if (companyType === "productor" || companyType === "cooperativa") return "cooperativa"; if (companyType === "importador" || companyType === "fabricante") return "comprador"; return companyType ?? "exportador"; }
function accountSegmentForType(v: string) { const type = normalizeCompanyType(v); return type === "importador" ? "comprador_ue" : type; }
function normalizeCompanyType(v: string) { const n = normalizeCompany(v); if (n.includes("export")) return "exportador"; if (n.includes("cooper") || n.includes("asoci")) return "cooperativa"; if (n.includes("proces")) return "procesador"; if (n.includes("acopi")) return "acopiador"; if (n.includes("import")) return "importador"; if (n.includes("fabric")) return "fabricante"; if (n.includes("product")) return "productor"; return v ? "otro" : null; }
