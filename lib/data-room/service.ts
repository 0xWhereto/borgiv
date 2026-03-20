import { writeAuditLog } from "@/lib/audit/log";
import { db } from "@/lib/db";
import {
  serializeAccessRequest,
  serializeDebt,
  serializeDocument,
} from "@/lib/db/serializers";
import type {
  DataRoomDocumentRecord,
  DebtRecord,
} from "@/lib/types/debt";
import type { ProfileRecord } from "@/lib/types/profile";

function sanitizeFileName(fileName: string) {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, "-");
}

function assertAuthenticated(profile: ProfileRecord | null): asserts profile is ProfileRecord {
  if (!profile) {
    throw new Error("Потрібна авторизація.");
  }
}

function assertBuyer(profile: ProfileRecord | null): asserts profile is ProfileRecord {
  if (!profile || (profile.role !== "buyer" && profile.role !== "admin")) {
    throw new Error("Лише покупці або адміністратори можуть запитувати доступ до документів.");
  }
}

function assertCreditor(profile: ProfileRecord | null): asserts profile is ProfileRecord {
  if (!profile || (profile.role !== "creditor" && profile.role !== "admin")) {
    throw new Error("Лише кредитори або адміністратори можуть керувати документами Data Room.");
  }
}

async function getDebt(debtId: string) {
  const debt = await db.debt.findUnique({
    where: { id: debtId },
  });

  if (!debt) {
    throw new Error("Не вдалося знайти борг.");
  }

  return serializeDebt(debt) as DebtRecord;
}

export async function listDebtDocuments(debtId: string) {
  const documents = await db.dataRoomDocument.findMany({
    where: { debtId },
    orderBy: { createdAt: "desc" },
  });

  return documents.map(serializeDocument);
}

export async function createDocumentRecord(
  profile: ProfileRecord | null,
  payload: {
    debtId: string;
    fileName: string;
    fileType: string;
    accessLevel: "public" | "by_request";
    fileUrl?: string;
  },
) {
  assertCreditor(profile);

  const debt = await getDebt(payload.debtId);

  if (profile.role !== "admin" && debt.creditor_id !== profile.id) {
    throw new Error("Ви не можете завантажувати документи для боргу іншого кредитора.");
  }

  const filePath = `${payload.debtId}/${sanitizeFileName(payload.fileName)}`;

  const document = await db.dataRoomDocument.create({
    data: {
      debtId: payload.debtId,
      uploadedBy: profile.id,
      filePath,
      fileName: payload.fileName,
      fileType: payload.fileType,
      fileUrl: payload.fileUrl ?? null,
      accessLevel: payload.accessLevel,
    },
  });

  await writeAuditLog({
    actionType: "document.create",
    userId: profile.id,
    resourceType: "document",
    resourceId: document.id,
    metadata: {
      debtId: payload.debtId,
      accessLevel: payload.accessLevel,
      fileType: payload.fileType,
    },
  });

  return {
    document: serializeDocument(document) as DataRoomDocumentRecord,
    uploadPath: filePath,
    signedUrl: payload.fileUrl ?? null,
  };
}

export async function createAccessRequest(
  profile: ProfileRecord | null,
  debtId: string,
) {
  assertBuyer(profile);

  const debt = await getDebt(debtId);

  if (profile.role !== "admin" && debt.creditor_id === profile.id) {
    throw new Error("Кредитор не може запитувати доступ до власного боргу.");
  }

  const accessRequest = await db.accessRequest.upsert({
    where: {
      debtId_buyerId: {
        debtId,
        buyerId: profile.id,
      },
    },
    update: {
      status: "pending",
    },
    create: {
      debtId,
      buyerId: profile.id,
      status: "pending",
    },
  });

  await writeAuditLog({
    actionType: "access_request.create",
    userId: profile.id,
    resourceType: "access_request",
    resourceId: accessRequest.id,
    metadata: {
      debtId,
    },
  });

  return serializeAccessRequest(accessRequest);
}

export async function listAccessRequestsForDebt(
  profile: ProfileRecord | null,
  debtId: string,
) {
  assertAuthenticated(profile);

  const debt = await getDebt(debtId);

  if (profile.role !== "admin" && debt.creditor_id !== profile.id) {
    throw new Error("Ви не можете переглядати запити на доступ до боргу іншого кредитора.");
  }

  const requests = await db.accessRequest.findMany({
    where: { debtId },
    orderBy: { createdAt: "desc" },
  });

  return requests.map(serializeAccessRequest);
}

export async function updateAccessRequestStatus(
  profile: ProfileRecord | null,
  accessRequestId: string,
  status: "approved" | "rejected",
) {
  assertCreditor(profile);

  const accessRequest = await db.accessRequest.findUnique({
    where: { id: accessRequestId },
  });

  if (!accessRequest) {
    throw new Error("Не вдалося знайти запит на доступ.");
  }

  const debt = await getDebt(accessRequest.debtId);

  if (profile.role !== "admin" && debt.creditor_id !== profile.id) {
    throw new Error("Ви не можете керувати запитом на доступ іншого кредитора.");
  }

  const updatedRequest = await db.accessRequest.update({
    where: { id: accessRequestId },
    data: { status },
  });

  await writeAuditLog({
    actionType: `access_request.${status}`,
    userId: profile.id,
    resourceType: "access_request",
    resourceId: accessRequestId,
    metadata: {
      debtId: accessRequest.debtId,
      buyerId: accessRequest.buyerId,
    },
  });

  return serializeAccessRequest(updatedRequest);
}

export async function createDocumentAccessUrl(
  profile: ProfileRecord | null,
  documentId: string,
  disposition: "view" | "download",
) {
  assertAuthenticated(profile);

  const document = await db.dataRoomDocument.findUnique({
    where: { id: documentId },
  });

  if (!document) {
    throw new Error("Не вдалося знайти документ.");
  }

  const debt = await getDebt(document.debtId);
  const isOwner = profile.role === "admin" || debt.creditor_id === profile.id;
  const isPublic = document.accessLevel === "public";
  const approvedAccess = await db.accessRequest.findFirst({
    where: {
      debtId: debt.id,
      buyerId: profile.id,
      status: "approved",
    },
  });

  if (!isOwner && !isPublic && !approvedAccess) {
    throw new Error("У вас немає доступу до цього документа.");
  }

  await writeAuditLog({
    actionType: `document.${disposition}`,
    userId: profile.id,
    resourceType: "document",
    resourceId: documentId,
    metadata: {
      debtId: document.debtId,
      fileName: document.fileName,
      accessLevel: document.accessLevel,
    },
  });

  return {
    document: serializeDocument(document) as DataRoomDocumentRecord,
    signedUrl: document.fileUrl,
  };
}
