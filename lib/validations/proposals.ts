import { z } from "zod";

export const createProposalSchema = z.object({
  debtId: z.string().uuid(),
  offeredAmount: z
    .number()
    .finite()
    .positive()
    .transform((value) => Math.round((value + Number.EPSILON) * 100) / 100),
  comment: z.string().trim().max(2000).optional(),
});

export const updateProposalStatusSchema = z.object({
  status: z.enum(["accepted", "rejected"]),
});
