import { z } from "zod";
import { dateYmdRegex, timeSlotRegex } from "./reservation";

export const updateShopSettingSchema = z.object({
  is_open: z.boolean().optional(),
  announcement_message: z.string().trim().max(1000).nullable().optional(),
  open_time: z.string().regex(timeSlotRegex, "Format jam buka harus HH:mm.").optional(),
  close_time: z.string().regex(timeSlotRegex, "Format jam tutup harus HH:mm.").optional(),
  break_slots: z.array(z.string().regex(timeSlotRegex)).optional(),
  bank_name: z.string().trim().max(100).nullable().optional(),
  bank_account_number: z.string().trim().max(50).nullable().optional(),
  bank_account_holder: z.string().trim().max(100).nullable().optional(),
  qris_image_url: z.string().trim().max(255).nullable().optional(),
});

export const toggleSlotBlockSchema = z.object({
  date: z.string().regex(dateYmdRegex, "Format tanggal harus YYYY-MM-DD."),
  time_slot: z.union([z.literal("ALL"), z.string().regex(timeSlotRegex)]),
  blocked: z.boolean(),
  reason: z.string().trim().max(300).optional(),
});

export const reportQuerySchema = z.object({
  start_date: z.string().regex(dateYmdRegex).optional(),
  end_date: z.string().regex(dateYmdRegex).optional(),
});
