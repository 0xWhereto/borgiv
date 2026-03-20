import { writeAuditLog } from "@/lib/audit/log";
import { calculateSuccessFee } from "@/lib/billing/success-fee";
import { encryptSensitiveValue } from "@/lib/crypto/encryption";
import { db } from "@/lib/db";
import { serializeDebt } from "@/lib/db/serializers";
import type { DebtRecord } from "@/lib/types/debt";
import type { ProfileRecord } from "@/lib/types/profile";
import type { CreateDebtInput, UpdateDebtInput } from "@/lib/validations/debts";

function assertCreditorAccess(
  profile: ProfileRecord | null,
): asserts profile is ProfileRecord {
  if (!profile || (profile.role !== "creditor" && profile.role !== "admin")) {
    throw new Error("Лише кредитори або адміністратори можуть керувати боргами.");
  }
}

type DebtListFilters = {
  minSalePrice?: number;
  maxSalePrice?: number;
  country?: string;
  category?: string;
  status?: DebtRecord["status"];
};

export async function listPublicDebts(filters: DebtListFilters = {}) {
  const debts = await db.debt.findMany({
    where: {
      status: filters.status ?? "active",
      country: filters.country,
      category: filters.category,
      salePrice: {
        gte: filters.minSalePrice,
        lte: filters.maxSalePrice,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return debts.map(serializeDebt);
}

export async function listOwnDebts(
  profile: ProfileRecord | null,
) {
  assertCreditorAccess(profile);

  const debts = await db.debt.findMany({
    where: { creditorId: profile.id },
    orderBy: { createdAt: "desc" },
  });

  return debts.map(serializeDebt);
}

export async function createDebt(
  profile: ProfileRecord | null,
  payload: CreateDebtInput,
) {
  assertCreditorAccess(profile);

  const economics = calculateSuccessFee(payload.salePrice);
  const debt = await db.debt.create({
    data: {
      creditorId: profile.id,
      title: payload.title,
      description: payload.description,
      totalDebtAmount: payload.totalDebtAmount,
      salePrice: payload.salePrice,
      platformFeeAmount: economics.platformFeeAmount,
      sellerNetAmount: economics.sellerNetAmount,
      currency: payload.currency,
      category: payload.category,
      status: payload.status,
      country: payload.country,
    },
  });

  if (payload.sensitiveData) {
    await db.debtSensitiveData.upsert({
      where: { debtId: debt.id },
      update: {
        debtorNameEncrypted: encryptSensitiveValue(payload.sensitiveData.debtorName),
        debtorContactsEncrypted: encryptSensitiveValue(payload.sensitiveData.debtorContacts),
        debtorAddressEncrypted: encryptSensitiveValue(payload.sensitiveData.debtorAddress),
      },
      create: {
        debtId: debt.id,
        debtorNameEncrypted: encryptSensitiveValue(payload.sensitiveData.debtorName),
        debtorContactsEncrypted: encryptSensitiveValue(payload.sensitiveData.debtorContacts),
        debtorAddressEncrypted: encryptSensitiveValue(payload.sensitiveData.debtorAddress),
      },
    });
  }

  await writeAuditLog({
    actionType: "debt.create",
    userId: profile.id,
    resourceType: "debt",
    resourceId: debt.id,
    metadata: {
      status: payload.status,
      currency: payload.currency,
      category: payload.category,
      grossSaleAmount: economics.grossSaleAmount,
      platformFeeAmount: economics.platformFeeAmount,
      sellerNetAmount: economics.sellerNetAmount,
    },
  });

  return serializeDebt(debt);
}

export async function updateDebt(
  profile: ProfileRecord | null,
  debtId: string,
  payload: UpdateDebtInput,
) {
  assertCreditorAccess(profile);

  const updatePayload: Record<string, unknown> = {};

  if (payload.title !== undefined) updatePayload.title = payload.title;
  if (payload.description !== undefined) updatePayload.description = payload.description;
  if (payload.totalDebtAmount !== undefined) {
    updatePayload.totalDebtAmount = payload.totalDebtAmount;
  }
  if (payload.salePrice !== undefined) {
    updatePayload.salePrice = payload.salePrice;
    const economics = calculateSuccessFee(payload.salePrice);
    updatePayload.platformFeeAmount = economics.platformFeeAmount;
    updatePayload.sellerNetAmount = economics.sellerNetAmount;
  }
  if (payload.currency !== undefined) updatePayload.currency = payload.currency;
  if (payload.category !== undefined) updatePayload.category = payload.category;
  if (payload.status !== undefined) updatePayload.status = payload.status;
  if (payload.country !== undefined) updatePayload.country = payload.country;

  const existingDebt = await db.debt.findUnique({
    where: { id: debtId },
  });

  if (!existingDebt) {
    throw new Error("Борг не знайдено.");
  }

  if (profile.role !== "admin" && existingDebt.creditorId !== profile.id) {
    throw new Error("Ви не можете оновлювати чужий борг.");
  }

  const debt = await db.debt.update({
    where: { id: debtId },
    data: updatePayload,
  });

  if (payload.sensitiveData) {
    await db.debtSensitiveData.upsert({
      where: { debtId },
      update: {
        debtorNameEncrypted: encryptSensitiveValue(payload.sensitiveData.debtorName),
        debtorContactsEncrypted: encryptSensitiveValue(payload.sensitiveData.debtorContacts),
        debtorAddressEncrypted: encryptSensitiveValue(payload.sensitiveData.debtorAddress),
      },
      create: {
        debtId,
        debtorNameEncrypted: encryptSensitiveValue(payload.sensitiveData.debtorName),
        debtorContactsEncrypted: encryptSensitiveValue(payload.sensitiveData.debtorContacts),
        debtorAddressEncrypted: encryptSensitiveValue(payload.sensitiveData.debtorAddress),
      },
    });
  }

  await writeAuditLog({
    actionType: "debt.update",
    userId: profile.id,
    resourceType: "debt",
    resourceId: debtId,
    metadata: {
      updatedFields: Object.keys(payload),
    },
  });

  return serializeDebt(debt);
}

export async function getDebtById(debtId: string) {
  const debt = await db.debt.findUnique({
    where: { id: debtId },
  });

  if (!debt) {
    throw new Error("Борг не знайдено.");
  }

  return serializeDebt(debt);
}
