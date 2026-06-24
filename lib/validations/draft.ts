import { z } from "zod";

export const draftEditSchema = z.object({
  subject: z
    .string()
    .min(1, "Subject is required")
    .max(200, "Subject must be less than 200 characters"),
  body: z
    .string()
    .min(1, "Body is required")
    .max(10000, "Body must be less than 10000 characters"),
});

export type DraftEditInput = z.infer<typeof draftEditSchema>;

export const aiClassificationSchema = z.object({
  category: z.string().min(1, "Category is required"),
  draftSubject: z.string().min(1, "Draft subject is required"),
  draftBody: z.string().min(1, "Draft body is required"),
  reasoning: z.string().min(1, "Reasoning is required"),
});

export type AIClassificationOutput = z.infer<typeof aiClassificationSchema>;
