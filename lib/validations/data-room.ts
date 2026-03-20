import { z } from "zod";

export const createDocumentUploadSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  fileType: z.string().trim().min(1).max(120),
  accessLevel: z.enum(["public", "by_request"]).default("by_request"),
  fileUrl: z.string().trim().url().optional(),
});

export const createAccessRequestSchema = z.object({
  debtId: z.string().uuid(),
});

export const updateAccessRequestSchema = z.object({
  status: z.enum(["approved", "rejected"]),
});

export const documentAccessSchema = z.object({
  disposition: z.enum(["view", "download"]).default("view"),
});
