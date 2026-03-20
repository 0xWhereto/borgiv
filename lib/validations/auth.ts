import { z } from "zod";

const roleSchema = z.enum(["creditor", "buyer", "admin"]);

const trimmedString = (label: string) =>
  z.string().trim().min(1, `${label} is required`);

export const signInSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: trimmedString("Password"),
});

export const signUpSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: roleSchema,
  fullNameOrCompany: trimmedString("Full name or company"),
  edrpou: z
    .string()
    .trim()
    .regex(/^\d{8,10}$/u, "EDRPOU must contain 8 to 10 digits")
    .optional()
    .or(z.literal("")),
  contact: trimmedString("Contact"),
  acceptedTerms: z.literal(true),
  acceptedPrivacy: z.literal(true),
});

export const profileMetadataSchema = z.object({
  role: roleSchema.default("buyer"),
  full_name_or_company: trimmedString("Full name or company"),
  edrpou: z.string().trim().optional(),
  contact: trimmedString("Contact"),
  accepted_terms_at: z.iso.datetime(),
  accepted_privacy_at: z.iso.datetime(),
});

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
export type ProfileMetadataInput = z.infer<typeof profileMetadataSchema>;
