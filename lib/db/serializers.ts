import type {
  AccessRequest,
  BillingEntry,
  DataRoomDocument,
  Debt,
  Profile,
  ProposalRequest,
} from "@prisma/client";

import type {
  AccessRequestRecord,
  BillingEntryRecord,
  DataRoomDocumentRecord,
  DebtRecord,
  ProposalRequestRecord,
} from "@/lib/types/debt";
import type { ProfileRecord } from "@/lib/types/profile";

export function serializeProfile(profile: Profile): ProfileRecord {
  return {
    id: profile.id,
    role: profile.role,
    full_name_or_company: profile.fullNameOrCompany,
    edrpou: profile.edrpou,
    contact: profile.contact,
    verification_status: profile.verificationStatus,
    accepted_terms_at: profile.acceptedTermsAt.toISOString(),
    accepted_privacy_at: profile.acceptedPrivacyAt.toISOString(),
    created_at: profile.createdAt.toISOString(),
    updated_at: profile.updatedAt.toISOString(),
  };
}

export function serializeDebt(debt: Debt): DebtRecord {
  return {
    id: debt.id,
    creditor_id: debt.creditorId,
    title: debt.title,
    description: debt.description,
    total_debt_amount: Number(debt.totalDebtAmount),
    sale_price: Number(debt.salePrice),
    platform_fee_amount: Number(debt.platformFeeAmount),
    seller_net_amount: Number(debt.sellerNetAmount),
    currency: debt.currency,
    category: debt.category,
    status: debt.status,
    country: debt.country,
    created_at: debt.createdAt.toISOString(),
    updated_at: debt.updatedAt.toISOString(),
  };
}

export function serializeProposal(proposal: ProposalRequest): ProposalRequestRecord {
  return {
    id: proposal.id,
    debt_id: proposal.debtId,
    buyer_id: proposal.buyerId,
    offered_amount: Number(proposal.offeredAmount),
    platform_fee_amount: Number(proposal.platformFeeAmount),
    seller_net_amount: Number(proposal.sellerNetAmount),
    comment: proposal.comment,
    status: proposal.status,
    created_at: proposal.createdAt.toISOString(),
    updated_at: proposal.updatedAt.toISOString(),
  };
}

export function serializeBillingEntry(entry: BillingEntry): BillingEntryRecord {
  return {
    id: entry.id,
    debt_id: entry.debtId,
    proposal_id: entry.proposalId,
    creditor_id: entry.creditorId,
    gross_sale_amount: Number(entry.grossSaleAmount),
    platform_fee_amount: Number(entry.platformFeeAmount),
    seller_net_amount: Number(entry.sellerNetAmount),
    status: entry.status,
    created_at: entry.createdAt.toISOString(),
  };
}

export function serializeDocument(document: DataRoomDocument): DataRoomDocumentRecord {
  return {
    id: document.id,
    debt_id: document.debtId,
    uploaded_by: document.uploadedBy,
    file_path: document.filePath,
    file_name: document.fileName,
    file_type: document.fileType,
    file_url: document.fileUrl,
    access_level: document.accessLevel,
    created_at: document.createdAt.toISOString(),
  };
}

export function serializeAccessRequest(request: AccessRequest): AccessRequestRecord {
  return {
    id: request.id,
    debt_id: request.debtId,
    buyer_id: request.buyerId,
    status: request.status,
    created_at: request.createdAt.toISOString(),
    updated_at: request.updatedAt.toISOString(),
  };
}
