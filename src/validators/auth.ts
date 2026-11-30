import { z } from "zod";

const indonesianPhoneRegex = /^(\+62|62|0)8[1-9][0-9]{6,11}$/;

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(100, "Nama lengkap maksimal 100 karakter."),
  username: z
    .string()
    .trim()
    .min(3, "Username minimal 3 karakter.")
    .max(50, "Username maksimal 50 karakter.")
    .regex(/^[a-zA-Z0-9_.-]+$/, "Username hanya boleh huruf, angka, titik, strip, atau underscore.")
    .optional(),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Format email tidak valid.")
    .max(100, "Email maksimal 100 karakter."),
  phone: z
    .string()
    .trim()
    .regex(indonesianPhoneRegex, "Nomor WhatsApp tidak valid (contoh: 081234567890)."),
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter.")
    .max(100, "Kata sandi maksimal 100 karakter."),
});

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, "Email atau username wajib diisi."),
  password: z
    .string()
    .min(1, "Kata sandi wajib diisi."),
});

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    phone: z
      .string()
      .trim()
      .regex(indonesianPhoneRegex, "Nomor WhatsApp tidak valid.")
      .optional(),
  })
  .refine((data) => data.name !== undefined || data.phone !== undefined, {
    message: "Minimal satu kolom harus diubah.",
  });
