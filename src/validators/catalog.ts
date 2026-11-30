import { z } from "zod";

export const serviceCreateSchema = z.object({
  name: z.string().trim().min(2, "Nama layanan minimal 2 karakter.").max(100),
  description: z.string().trim().max(1000).nullable().optional(),
  price: z.number().int().min(0, "Harga tidak boleh negatif."),
  duration_minutes: z
    .number()
    .int()
    .min(15, "Durasi minimal 15 menit.")
    .max(180, "Durasi maksimal 180 menit."),
  is_active: z.boolean().optional().default(true),
});

export const serviceUpdateSchema = serviceCreateSchema.partial();

export const productCreateSchema = z.object({
  name: z.string().trim().min(2, "Nama produk minimal 2 karakter.").max(100),
  category: z.string().trim().min(2, "Kategori minimal 2 karakter.").max(50).optional().default("Hair Care"),
  description: z.string().trim().max(1000).nullable().optional(),
  price: z.number().int().min(0, "Harga produk tidak boleh negatif."),
  stock: z.number().int().min(0, "Stok tidak boleh negatif."),
  image_url: z.string().trim().max(255).nullable().optional(),
  is_active: z.boolean().optional().default(true),
});

export const productUpdateSchema = productCreateSchema.partial();
