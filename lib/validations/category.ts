import { z } from "zod";

export const categorySchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name must be less than 100 characters"),
  description: z
    .string()
    .min(1, "Description is required")
    .max(500, "Description must be less than 500 characters"),
  prompt_template: z
    .string()
    .min(10, "Prompt template must be at least 10 characters")
    .max(2000, "Prompt template must be less than 2000 characters"),
  is_fallback: z.boolean().default(false),
});

export type CategoryInput = z.infer<typeof categorySchema>;

export const categoryUpdateSchema = categorySchema.partial();

export type CategoryUpdateInput = z.infer<typeof categoryUpdateSchema>;
