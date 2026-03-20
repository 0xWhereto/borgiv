import { z } from "zod";

export const debtStatusSchema = z.enum([
  "draft",
  "active",
  "negotiation",
  "closed",
  "archived",
]);

const moneyField = z
  .number()
  .finite()
  .positive()
  .transform((value) => Math.round((value + Number.EPSILON) * 100) / 100);

export const createDebtSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(4000),
  totalDebtAmount: moneyField,
  salePrice: moneyField,
  currency: z.string().trim().min(3).max(8).default("UAH"),
  category: z.string().trim().min(2).max(80),
  status: debtStatusSchema.default("draft"),
  country: z.string().trim().min(2).max(80).default("Ukraine"),
  sensitiveData: z
    .object({
      debtorName: z.string().trim().max(255).optional(),
      debtorContacts: z.string().trim().max(1000).optional(),
      debtorAddress: z.string().trim().max(1000).optional(),
    })
    .optional(),
});

export const updateDebtSchema = createDebtSchema.partial().refine(
  (payload) => Object.keys(payload).length > 0,
  "At least one field must be provided",
);

export type CreateDebtInput = z.infer<typeof createDebtSchema>;
export type UpdateDebtInput = z.infer<typeof updateDebtSchema>;
