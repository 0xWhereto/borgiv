import { writeAuditLog } from "@/lib/audit/log";
import { calculateSuccessFee } from "@/lib/billing/success-fee";
import { db } from "@/lib/db";
import { serializeBillingEntry, serializeProposal } from "@/lib/db/serializers";
import type { BillingEntryRecord } from "@/lib/types/debt";
import type { ProfileRecord } from "@/lib/types/profile";

function assertBuyer(
  profile: ProfileRecord | null,
): asserts profile is ProfileRecord {
  if (!profile || (profile.role !== "buyer" && profile.role !== "admin")) {
    throw new Error("Лише покупці або адміністратори можуть створювати пропозиції.");
  }
}

function assertCreditor(
  profile: ProfileRecord | null,
): asserts profile is ProfileRecord {
  if (!profile || (profile.role !== "creditor" && profile.role !== "admin")) {
    throw new Error("Лише кредитори або адміністратори можуть керувати рішеннями щодо пропозицій.");
  }
}

export async function createProposal(
  profile: ProfileRecord | null,
  payload: {
    debtId: string;
    offeredAmount: number;
    comment?: string;
  },
) {
  assertBuyer(profile);

  const debt = await db.debt.findUnique({
    where: { id: payload.debtId },
  });

  if (!debt) {
    throw new Error("Не вдалося знайти борг.");
  }

  if (debt.status !== "active") {
    throw new Error("Пропозиції можна створювати лише для активних боргів.");
  }

  if (profile.role !== "admin" && debt.creditorId === profile.id) {
    throw new Error("Кредитор не може створювати пропозицію для власного боргу.");
  }

  const economics = calculateSuccessFee(payload.offeredAmount);
  const proposal = await db.proposalRequest.create({
    data: {
      debtId: payload.debtId,
      buyerId: profile.id,
      offeredAmount: payload.offeredAmount,
      platformFeeAmount: economics.platformFeeAmount,
      sellerNetAmount: economics.sellerNetAmount,
      comment: payload.comment ?? null,
      status: "pending",
    },
  });

  await writeAuditLog({
    actionType: "proposal.create",
    userId: profile.id,
    resourceType: "proposal",
    resourceId: proposal.id,
    metadata: {
      debtId: payload.debtId,
      grossSaleAmount: economics.grossSaleAmount,
      platformFeeAmount: economics.platformFeeAmount,
      sellerNetAmount: economics.sellerNetAmount,
    },
  });

  return serializeProposal(proposal);
}

export async function updateProposalStatus(
  profile: ProfileRecord | null,
  proposalId: string,
  status: "accepted" | "rejected",
) {
  assertCreditor(profile);

  const proposal = await db.proposalRequest.findUnique({
    where: { id: proposalId },
  });

  if (!proposal) {
    throw new Error("Не вдалося знайти пропозицію.");
  }

  if (proposal.status !== "pending") {
    throw new Error("Лише пропозиції зі статусом очікування можна прийняти або відхилити.");
  }

  const debt = await db.debt.findUnique({
    where: { id: proposal.debtId },
  });

  if (!debt) {
    throw new Error("Не вдалося знайти борг для пропозиції.");
  }

  if (profile.role !== "admin" && debt.creditorId !== profile.id) {
    throw new Error("Ви не можете керувати пропозиціями іншого кредитора.");
  }

  const updatedProposal = await db.proposalRequest.update({
    where: { id: proposalId },
    data: { status },
  });

  if (status === "accepted") {
    await db.debt.update({
      where: { id: proposal.debtId },
      data: { status: "negotiation" },
    });
  }

  await writeAuditLog({
    actionType: `proposal.${status}`,
    userId: profile.id,
    resourceType: "proposal",
    resourceId: proposalId,
    metadata: {
      debtId: proposal.debtId,
      offeredAmount: Number(proposal.offeredAmount),
    },
  });

  return serializeProposal(updatedProposal);
}

export async function closeAcceptedProposal(
  profile: ProfileRecord | null,
  proposalId: string,
) {
  assertCreditor(profile);

  const proposal = await db.proposalRequest.findUnique({
    where: { id: proposalId },
  });

  if (!proposal) {
    throw new Error("Не вдалося знайти пропозицію.");
  }

  if (proposal.status !== "accepted") {
    throw new Error("Закривати можна лише прийняті пропозиції.");
  }

  const debt = await db.debt.findUnique({
    where: { id: proposal.debtId },
  });

  if (!debt) {
    throw new Error("Не вдалося знайти борг.");
  }

  if (profile.role !== "admin" && debt.creditorId !== profile.id) {
    throw new Error("Ви не можете закрити угоду іншого кредитора.");
  }

  const existingEntry = await db.billingEntry.findUnique({
    where: { proposalId },
  });

  if (existingEntry) {
    throw new Error("Для цієї пропозиції запис у білінгу вже існує.");
  }

  const economics = calculateSuccessFee(Number(proposal.offeredAmount));
  const billingEntry = await db.billingEntry.create({
    data: {
      debtId: debt.id,
      proposalId,
      creditorId: debt.creditorId,
      grossSaleAmount: economics.grossSaleAmount,
      platformFeeAmount: economics.platformFeeAmount,
      sellerNetAmount: economics.sellerNetAmount,
      status: "accrued",
    },
  });

  await db.debt.update({
    where: { id: debt.id },
    data: { status: "closed" },
  });

  await writeAuditLog({
    actionType: "deal.closed",
    userId: profile.id,
    resourceType: "billing_entry",
    resourceId: billingEntry.id,
    metadata: {
      debtId: debt.id,
      proposalId,
      grossSaleAmount: economics.grossSaleAmount,
      platformFeeAmount: economics.platformFeeAmount,
      sellerNetAmount: economics.sellerNetAmount,
    },
  });

  return serializeBillingEntry(billingEntry) as BillingEntryRecord;
}
