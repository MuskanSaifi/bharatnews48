import { db } from "@/lib/db";
import { AuditLog } from "@/models";

export async function writeAudit(entry: {
  userId?: string;
  actor?: string;
  action: string;
  entity?: string;
  entityId?: string;
  meta?: Record<string, unknown>;
  ip?: string;
}) {
  try {
    await db();
    await AuditLog.create({
      user: entry.userId || undefined,
      actor: entry.actor || "",
      action: entry.action,
      entity: entry.entity || "",
      entityId: entry.entityId || "",
      meta: entry.meta || {},
      ip: entry.ip || "",
    });
  } catch (error) {
    console.error("Audit log failed", error);
  }
}
