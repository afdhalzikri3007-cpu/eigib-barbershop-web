import { z } from "zod";

export const faqCreateSchema = z.object({
  question: z
    .string()
    .trim()
    .min(5, "Pertanyaan FAQ minimal 5 karakter.")
    .max(255, "Pertanyaan FAQ maksimal 255 karakter."),
  answer: z
    .string()
    .trim()
    .min(10, "Jawaban FAQ minimal 10 karakter.")
    .max(2000, "Jawaban FAQ maksimal 2000 karakter."),
  sort_order: z.number().int().min(0).max(999).optional().default(0),
  is_active: z.boolean().optional().default(true),
});

export const faqUpdateSchema = faqCreateSchema.partial();
