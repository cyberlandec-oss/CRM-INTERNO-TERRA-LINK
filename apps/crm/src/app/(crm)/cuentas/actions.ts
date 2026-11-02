"use server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { accounts, contacts, type AbmStatus, type AbmTier } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { recomputeAccount } from "@/lib/engine/accounts";
import { recordEvent } from "@/lib/engine/events";
import { logActivity } from "@/lib/engine/handoff";
import { syncWorkflows } from "@/lib/engine/workflows";
import { ABM_STATUS_LABEL, TIER_LABEL } from "@/lib/options";
import { ACCOUNT_CRITERIA, CRITERIA_LEVELS } from "@/lib/scoring/config";
import { audit } from "@/lib/util/audit";
import { back, bool, opt, s } from "@/lib/util/form";

const path = (id: string) => `/cuentas/${id}`;

export async function createAccountAction(fd: FormData) {
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  const name = s(fd, "name", 200);
  if (name.length < 2) back("/cuentas/nueva", { error: "Indique el nombre." });
  const domain = opt(fd, "domain", 200)?.toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "") ?? null;
  const [a] = await db.insert(accounts).values({ name, domain, website: opt(fd, "website"), segment: opt(fd, "segment"), industry: opt(fd, "industry"), country: opt(fd, "country"), source: "abm", ownerId: user.id }).onConflictDoNothing().returning();
  if (!a) back("/cuentas/nueva", { error: "Ya existe una cuenta con ese dominio." });
  await audit("account.create", { userId: user.id, entityType: "account", entityId: a.id });
  back(path(a.id), { ok: "Cuenta creada. Complete los 12 criterios del Account Score." });
}

export async function updateAccountAction(id: string, fd: FormData) {
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  const [before] = await db.select().from(accounts).where(eq(accounts.id, id));
  if (!before) back("/cuentas", { error: "Cuenta inexistente." });
  const criteria: Record<string, string> = {};
  for (const c of ACCOUNT_CRITERIA) {
    const v = s(fd, `c_${c.code}`);
    criteria[c.code] = (CRITERIA_LEVELS as readonly string[]).includes(v) ? v : "Sin dato";
  }
  const tier = s(fd, "tier") as AbmTier;
  const abmStatus = s(fd, "abmStatus") as AbmStatus;
  const abmActive = bool(fd, "abmActive");
  if (tier !== before.tier && !s(fd, "tierReason")) back(path(id), { error: "Anote la justificación del Tier (Account Score ≠ Tier)." });
  await db
    .update(accounts)
    .set({
      name: s(fd, "name", 200) || before.name,
      website: opt(fd, "website"),
      segment: opt(fd, "segment"),
      industry: opt(fd, "industry"),
      country: opt(fd, "country"),
      isEnterprise: bool(fd, "isEnterprise"),
      criteria,
      tier: tier in TIER_LABEL ? tier : before.tier,
      tierReason: opt(fd, "tierReason", 1000),
      abmStatus: abmStatus in ABM_STATUS_LABEL ? abmStatus : before.abmStatus,
      abmActive,
      abmActivatedAt: abmActive && !before.abmActive ? new Date() : before.abmActivatedAt,
      ownerId: opt(fd, "ownerId"),
      notes: opt(fd, "notes", 5000),
    })
    .where(eq(accounts.id, id));
  if (abmActive && !before.abmActive) await recordEvent({ accountId: id, type: "ABM_ACCOUNT_ACTIVATED", source: "user", userId: user.id, data: { tier } });
  await recomputeAccount(id);
  // Estrategia ABM Tier 1 activa pausa el nurturing de sus contactos (MKT-04 §1)
  const people = await db.select({ id: contacts.id }).from(contacts).where(eq(contacts.accountId, id));
  for (const p of people) await syncWorkflows(p.id);
  await audit("account.update", { userId: user.id, entityType: "account", entityId: id, detail: { tier, abmStatus, abmActive } });
  back(path(id), { ok: "Cuenta actualizada y Account Score recalculado." });
}

export async function accountActivityAction(id: string, fd: FormData) {
  const user = await requireUser(["MARKETING", "COMERCIAL"]);
  await logActivity({ accountId: id, contactId: opt(fd, "contactId"), type: s(fd, "type") || "nota", outcome: opt(fd, "outcome"), body: opt(fd, "body", 4000), userId: user.id });
  await recomputeAccount(id);
  back(path(id), { ok: "Actividad registrada." });
}
