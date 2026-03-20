import { PrismaClient } from "@prisma/client";

import { calculateSuccessFee } from "@/lib/billing/success-fee";
import { hashPassword } from "@/lib/auth/password";

const prisma = new PrismaClient();

async function main() {
  await prisma.auditLog.deleteMany();
  await prisma.billingEntry.deleteMany();
  await prisma.proposalRequest.deleteMany();
  await prisma.accessRequest.deleteMany();
  await prisma.dataRoomDocument.deleteMany();
  await prisma.debtSensitiveData.deleteMany();
  await prisma.complaint.deleteMany();
  await prisma.debt.deleteMany();
  await prisma.session.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.user.deleteMany();

  const [creditorPassword, buyerPassword, adminPassword] = await Promise.all([
    hashPassword("Test12345"),
    hashPassword("Test12345"),
    hashPassword("Admin12345"),
  ]);

  const creditor = await prisma.user.create({
    data: {
      email: "creditor@example.com",
      passwordHash: creditorPassword,
      profile: {
        create: {
          role: "creditor",
          fullNameOrCompany: "Creditor Capital LLC",
          edrpou: "12345678",
          contact: "+380500000001",
          verificationStatus: "pending",
          acceptedTermsAt: new Date(),
          acceptedPrivacyAt: new Date(),
        },
      },
    },
    include: { profile: true },
  });

  const buyer = await prisma.user.create({
    data: {
      email: "buyer@example.com",
      passwordHash: buyerPassword,
      profile: {
        create: {
          role: "buyer",
          fullNameOrCompany: "Buyer Investments",
          edrpou: "87654321",
          contact: "+380500000002",
          verificationStatus: "pending",
          acceptedTermsAt: new Date(),
          acceptedPrivacyAt: new Date(),
        },
      },
    },
    include: { profile: true },
  });

  await prisma.user.create({
    data: {
      email: "admin@example.com",
      passwordHash: adminPassword,
      profile: {
        create: {
          role: "admin",
          fullNameOrCompany: "Platform Admin",
          edrpou: null,
          contact: "admin@borgiv.test",
          verificationStatus: "verified",
          acceptedTermsAt: new Date(),
          acceptedPrivacyAt: new Date(),
        },
      },
    },
  });

  const debtA = await prisma.debt.create({
    data: {
      creditorId: creditor.profile!.id,
      title: "Commercial receivable portfolio A",
      description:
        "Receivables against a regional distributor with overdue invoices and supporting documentation.",
      totalDebtAmount: 1000000,
      salePrice: 700000,
      ...calculateSuccessFee(700000),
      currency: "UAH",
      category: "Commercial debt",
      status: "active",
      country: "Ukraine",
    },
  });

  const debtB = await prisma.debt.create({
    data: {
      creditorId: creditor.profile!.id,
      title: "Court-backed debt claim B",
      description:
        "Debt backed by court documents with active enforcement materials available in the data room.",
      totalDebtAmount: 500000,
      salePrice: 350000,
      ...calculateSuccessFee(350000),
      currency: "UAH",
      category: "Court decision",
      status: "active",
      country: "Ukraine",
    },
  });

  await prisma.dataRoomDocument.createMany({
    data: [
      {
        debtId: debtA.id,
        uploadedBy: creditor.profile!.id,
        filePath: `${debtA.id}/teaser.pdf`,
        fileName: "teaser.pdf",
        fileType: "application/pdf",
        fileUrl: "https://example.com/docs/teaser.pdf",
        accessLevel: "public",
      },
      {
        debtId: debtB.id,
        uploadedBy: creditor.profile!.id,
        filePath: `${debtB.id}/court-decision.pdf`,
        fileName: "court-decision.pdf",
        fileType: "application/pdf",
        fileUrl: "https://example.com/docs/court-decision.pdf",
        accessLevel: "by_request",
      },
    ],
  });

  await prisma.accessRequest.create({
    data: {
      debtId: debtB.id,
      buyerId: buyer.profile!.id,
      status: "approved",
    },
  });

  const proposal = await prisma.proposalRequest.create({
    data: {
      debtId: debtA.id,
      buyerId: buyer.profile!.id,
      offeredAmount: 650000,
      ...calculateSuccessFee(650000),
      comment: "Ready to close quickly after due diligence.",
      status: "pending",
    },
  });

  await prisma.auditLog.createMany({
    data: [
      {
        actionType: "seed.debt.create",
        userId: creditor.profile!.id,
        resourceType: "debt",
        resourceId: debtA.id,
        metadata: {},
      },
      {
        actionType: "seed.proposal.create",
        userId: buyer.profile!.id,
        resourceType: "proposal",
        resourceId: proposal.id,
        metadata: {},
      },
    ],
  });

  console.log("Seed completed.");
  console.log("Users:");
  console.log("- creditor@example.com / Test12345");
  console.log("- buyer@example.com / Test12345");
  console.log("- admin@example.com / Admin12345");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
