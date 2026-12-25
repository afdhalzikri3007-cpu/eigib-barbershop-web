import { z } from "zod";

export const dateYmdRegex = /^\d{4}-\d{2}-\d{2}$/;
export const timeSlotRegex = /^([01]\d|2[0-3]):(00|30)$/;

const addonProductItemSchema = z.object({
  product_id: z.number().int().positive(),
  quantity: z.number().int().min(1).max(20),
});

export const createOnlineReservationSchema = z.object({
  service_id: z.number().int().positive("Layanan wajib dipilih."),
  booking_date: z
    .string()
    .regex(dateYmdRegex, "Format tanggal harus YYYY-MM-DD."),
  time_slot: z
    .string()
    .regex(timeSlotRegex, "Format jam slot harus HH:mm (contoh: 10:00)."),
  haircut_description: z
    .string()
    .trim()
    .max(1000, "Deskripsi model rambut maksimal 1000 karakter.")
    .nullable()
    .optional(),
  payment_method: z.enum(["TRANSFER", "QRIS"], {
    message: "Metode pembayaran online hanya mendukung Transfer Bank atau QRIS.",
  }),
  products: z.array(addonProductItemSchema).optional().default([]),
});

export const createWalkInReservationSchema = z.object({
  customer_name: z
    .string()
    .trim()
    .min(2, "Nama pelanggan walk-in minimal 2 karakter.")
    .max(100),
  customer_phone: z
    .string()
    .trim()
    .min(8, "Nomor kontak minimal 8 digit.")
    .max(20)
    .optional()
    .default("-"),
  service_id: z.number().int().positive("Layanan wajib dipilih."),
  booking_date: z
    .string()
    .regex(dateYmdRegex, "Format tanggal harus YYYY-MM-DD."),
  time_slot: z
    .string()
    .regex(timeSlotRegex, "Format jam slot harus HH:mm."),
  haircut_description: z.string().trim().max(1000).nullable().optional(),
  products: z.array(addonProductItemSchema).optional().default([]),
});

export const rescheduleReservationSchema = z.object({
  booking_date: z
    .string()
    .regex(dateYmdRegex, "Format tanggal harus YYYY-MM-DD."),
  time_slot: z
    .string()
    .regex(timeSlotRegex, "Format jam slot harus HH:mm."),
});

export const cancelReservationSchema = z.object({
  reason: z
    .string()
    .trim()
    .max(300, "Alasan pembatalan maksimal 300 karakter.")
    .optional(),
});

export const verifyPaymentSchema = z
  .object({
    action: z.enum(["APPROVE", "REJECT"]),
    rejection_reason: z.string().trim().max(500).optional(),
  })
  .refine(
    (val) => val.action !== "REJECT" || (val.rejection_reason && val.rejection_reason.length >= 3),
    {
      message: "Alasan penolakan wajib diisi minimal 3 karakter saat menolak pembayaran.",
      path: ["rejection_reason"],
    }
  );

export const completeWalkInOrReservationSchema = z.object({
  payment_method: z.enum(["TRANSFER", "QRIS", "CASH"]).optional(),
});
