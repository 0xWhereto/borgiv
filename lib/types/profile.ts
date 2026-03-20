export type AppRole = "creditor" | "buyer" | "admin";

export type VerificationStatus =
  | "pending"
  | "under_review"
  | "verified"
  | "rejected";

export type ProfileRecord = {
  id: string;
  role: AppRole;
  full_name_or_company: string;
  edrpou: string | null;
  contact: string;
  verification_status: VerificationStatus;
  accepted_terms_at: string;
  accepted_privacy_at: string;
  created_at: string;
  updated_at: string;
};
