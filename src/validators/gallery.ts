import { z } from "zod";

export const GALLERY_CATEGORIES = [
  "Skin Fade",
  "Two-Block & Comma",
  "Perm & Smoothing",
  "Coloring",
  "Studio",
] as const;

export const galleryCreateSchema = z.object({
  title: z.string().trim().min(2, "Judul gaya/foto minimal 2 karakter.").max(120),
  category: z.string().trim().min(2, "Kategori minimal 2 karakter.").max(60).optional().default("Skin Fade"),
  style_notes: z.string().trim().max(1000).nullable().optional(),
  image_url: z.string().trim().max(255).optional().default("/images/layanan-barber-monochrome.jpg"),
  before_image_url: z.string().trim().max(255).nullable().optional(),
  service_id: z.number().int().positive().nullable().optional(),
  is_featured: z.boolean().optional().default(false),
  is_active: z.boolean().optional().default(true),
});

export const galleryUpdateSchema = galleryCreateSchema.partial();
