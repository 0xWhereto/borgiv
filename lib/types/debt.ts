import type { AppRole } from "@/lib/types/profile";

export type DebtStatus = "draft" | "active" | "negotiation" | "closed" | "archived";
export type FileAccessLevel = "public" | "by_request";
export type AccessRequestStatus = "pending" | "approved" | "rejected";
export type ProposalStatus = "pending" | "accepted" | "rejected";
export type BillingStatus = "accrued" | "waived";
export type ComplaintStatus = "new" | "in_review" | "resolved" | "rejected";

export type DebtRecord = {
  id: string;
  creditor_id: string;
  title: string;
  description: string;
  total_debt_amount: number;
  sale_price: number;
  platform_fee_amount: number;
  seller_net_amount: number;
  currency: string;
  category: string;
  status: DebtStatus;
  country: string;
  created_at: string;
  updated_at: string;
};

export type DebtSensitiveDataRecord = {
  debt_id: string;
  debtor_name_encrypted: string | null;
  debtor_contacts_encrypted: string | null;
  debtor_address_encrypted: string | null;
  created_at: string;
  updated_at: string;
};

export type ProposalRequestRecord = {
  id: string;
  debt_id: string;
  buyer_id: string;
  offered_amount: number;
  platform_fee_amount: number;
  seller_net_amount: number;
  comment: string | null;
  status: ProposalStatus;
  created_at: string;
  updated_at: string;
};

export type DataRoomDocumentRecord = {
  id: string;
  debt_id: string;
  uploaded_by: string;
  file_path: string;
  file_name: string;
  file_type: string;
  file_url?: string | null;
  access_level: FileAccessLevel;
  created_at: string;
};

export type AccessRequestRecord = {
  id: string;
  debt_id: string;
  buyer_id: string;
  status: AccessRequestStatus;
  created_at: string;
  updated_at: string;
};

export type BillingEntryRecord = {
  id: string;
  debt_id: string;
  proposal_id: string | null;
  creditor_id: string;
  gross_sale_amount: number;
  platform_fee_amount: number;
  seller_net_amount: number;
  status: BillingStatus;
  created_at: string;
};

export type AuthenticatedActor = {
  id: string;
  role: AppRole;
};
