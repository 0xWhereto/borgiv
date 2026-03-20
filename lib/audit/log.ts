import type { Prisma } from "@prisma/client";

import { db } from "@/lib/db";

type AuditLogPayload = {
  actionType: string;
  userId: string;
  resourceType: string;
  resourceId?: string | null;
  metadata?: Record<string, unknown>;
};

export async function writeAuditLog(payload: AuditLogPayload) {
  await db.auditLog.create({
    data: {
      actionType: payload.actionType,
      userId: payload.userId,
      resourceType: payload.resourceType,
      resourceId: payload.resourceId ?? null,
      metadata: (payload.metadata ?? {}) as Prisma.InputJsonValue,
    },
  });
}
