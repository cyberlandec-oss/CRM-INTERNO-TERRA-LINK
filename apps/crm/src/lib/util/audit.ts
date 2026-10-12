import { db } from "@/db";
import { auditLog } from "@/db/schema";

export async function audit(action: string, opts: { userId?: string | null; entityType?: string; entityId?: string; detail?: Record<string, unknown>; ip?: string | null } = {}) {
  try {
    await db.insert(auditLog).values({ action, userId: opts.userId ?? null, entityType: opts.entityType, entityId: opts.entityId, detail: opts.detail, ip: opts.ip ?? null });
  } catch (e) {
    console.error(JSON.stringify({ level: "error", msg: "audit_failed", action, error: String(e) }));
  }
}
