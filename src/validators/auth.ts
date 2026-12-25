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
    name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(100).optional(),
    phone: z
      .string()
      .trim()
      .regex(indonesianPhoneRegex, "Nomor WhatsApp tidak valid (contoh: 081234567890).")
      .optional(),
    current_password: z.string().min(1, "Kata sandi saat ini wajib diisi.").optional(),
    new_password: z
      .string()
      .min(8, "Kata sandi baru minimal 8 karakter.")
      .max(100, "Kata sandi baru maksimal 100 karakter.")
      .optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.phone !== undefined ||
      data.new_password !== undefined,
    {
      message: "Minimal satu kolom harus diubah.",
    }
  )
  .refine(
    (data) => !data.new_password || Boolean(data.current_password),
    {
      message: "Masukkan kata sandi saat ini untuk mengganti kata sandi.",
      path: ["current_password"],
    }
  );

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Format email tidak valid."),
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().email("Format email tidak valid."),
  code: z.string().trim().length(6, "Kode verifikasi harus 6 digit."),
  token: z.string().min(10, "Token reset tidak valid."),
  newPassword: z.string().min(6, "Password baru minimal 6 karakter."),
});
