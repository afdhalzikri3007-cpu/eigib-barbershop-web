import { z } from "zod";

export const TESTIMONIAL_SERVICE_OPTIONS = [
  "Haircut Reguler",
  "Skin Fade + Beard",
  "Beard Grooming",
  "Haircut + Hair Wash",
  "Two-Block / Comma Hair",
  "Perm / Smoothing",
  "Lainnya",
] as const;

export const testimonialSubmitSchema = z.object({
  author_name: z
    .string()
    .trim()
    .min(2, "Nama tampilan minimal 2 karakter.")
    .max(100, "Nama tampilan maksimal 100 karakter."),
  service_name: z
    .string()
    .trim()
    .max(100, "Nama layanan maksimal 100 karakter.")
    .nullable()
    .optional(),
  headline: z
    .string()
    .trim()
    .min(4, "Judul kesan singkat minimal 4 karakter.")
    .max(160, "Judul kesan maksimal 160 karakter."),
  quote: z
    .string()
    .trim()
    .min(10, "Isi testimoni minimal 10 karakter.")
    .max(1000, "Isi testimoni maksimal 1000 karakter."),
  rating: z
    .number()
    .int()
    .min(1, "Rating minimal 1 bintang.")
    .max(5, "Rating maksimal 5 bintang.")
    .default(5),
});

export const testimonialAdminUpdateSchema = z.object({
  author_name: z.string().trim().min(2).max(100).optional(),
  service_name: z.string().trim().max(100).nullable().optional(),
  headline: z.string().trim().min(4).max(160).optional(),
  quote: z.string().trim().min(10).max(1000).optional(),
  rating: z.number().int().min(1).max(5).optional(),
  avatar_url: z.string().trim().max(500).nullable().optional(),
  is_approved: z.boolean().optional(),
  is_featured: z.boolean().optional(),
});
