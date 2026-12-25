import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema, updateProfileSchema } from "@/validators/auth";
import { serviceCreateSchema } from "@/validators/catalog";
import { faqCreateSchema } from "@/validators/faq";
import {
  cancelReservationSchema,
  createOnlineReservationSchema,
  verifyPaymentSchema,
} from "@/validators/reservation";
import { testimonialSubmitSchema } from "@/validators/testimonial";

describe("Black-Box Testing: Equivalence Partitioning & Boundary Value Analysis", () => {
  describe("1. Modul Registrasi Pelanggan (registerSchema)", () => {
    const validInput = {
      name: "Budi Santoso",
      email: "budi@example.com",
      phone: "081234567890",
      password: "Password123",
    };

    it("Valid Partition: data registrasi lengkap & format sesuai", () => {
      const result = registerSchema.safeParse(validInput);
      expect(result.success).toBe(true);
    });

    it("Boundary Value: panjang password 7 karakter ditolak, 8 karakter diterima", () => {
      expect(
        registerSchema.safeParse({ ...validInput, password: "1234567" }).success
      ).toBe(false);
      expect(
        registerSchema.safeParse({ ...validInput, password: "12345678" }).success
      ).toBe(true);
    });

    it("Invalid Partition: nomor HP non-Indonesia dan email tidak valid ditolak", () => {
      expect(
        registerSchema.safeParse({ ...validInput, phone: "0215551234" }).success
      ).toBe(false);
      expect(
        registerSchema.safeParse({ ...validInput, email: "bukan-email" }).success
      ).toBe(false);
    });
  });

  describe("2. Modul Login & Update Profil", () => {
    it("loginSchema menolak identifier < 3 karakter atau password kosong", () => {
      expect(loginSchema.safeParse({ identifier: "ab", password: "123" }).success).toBe(false);
      expect(loginSchema.safeParse({ identifier: "owner", password: "" }).success).toBe(false);
      expect(loginSchema.safeParse({ identifier: "owner", password: "x" }).success).toBe(true);
    });

    it("updateProfileSchema menolak payload kosong dan password baru tanpa current_password", () => {
      expect(updateProfileSchema.safeParse({}).success).toBe(false);
      expect(
        updateProfileSchema.safeParse({ new_password: "PasswordBaru123" }).success
      ).toBe(false);
      expect(
        updateProfileSchema.safeParse({
          current_password: "PasswordLama",
          new_password: "PasswordBaru123",
        }).success
      ).toBe(true);
    });
  });

  describe("3. Modul Reservasi & Verifikasi Pembayaran", () => {
    it("createOnlineReservationSchema menerima metode TRANSFER/QRIS dan menolak CASH maupun metode lain", () => {
      const base = {
        service_id: 1,
        booking_date: "2026-12-26",
        time_slot: "10:00",
        payment_method: "QRIS",
      };
      expect(createOnlineReservationSchema.safeParse(base).success).toBe(true);
      expect(
        createOnlineReservationSchema.safeParse({ ...base, payment_method: "TRANSFER" }).success
      ).toBe(true);
      expect(
        createOnlineReservationSchema.safeParse({ ...base, payment_method: "CASH" }).success
      ).toBe(false);
      expect(
        createOnlineReservationSchema.safeParse({ ...base, payment_method: "CRYPTO" }).success
      ).toBe(false);
      expect(
        createOnlineReservationSchema.safeParse({ ...base, booking_date: "26-12-2026" }).success
      ).toBe(false);
    });

    it("cancelReservationSchema menerima alasan opsional dan menolak > 300 karakter", () => {
      expect(cancelReservationSchema.safeParse({}).success).toBe(true);
      expect(
        cancelReservationSchema.safeParse({ reason: "Berhalangan hadir" }).success
      ).toBe(true);
      expect(
        cancelReservationSchema.safeParse({ reason: "a".repeat(301) }).success
      ).toBe(false);
    });

    it("Decision Table: verifyPaymentSchema mewajibkan alasan >= 3 karakter saat REJECT", () => {
      expect(verifyPaymentSchema.safeParse({ action: "APPROVE" }).success).toBe(true);
      expect(verifyPaymentSchema.safeParse({ action: "REJECT" }).success).toBe(false);
      expect(
        verifyPaymentSchema.safeParse({ action: "REJECT", rejection_reason: "ab" }).success
      ).toBe(false);
      expect(
        verifyPaymentSchema.safeParse({
          action: "REJECT",
          rejection_reason: "Nominal tidak sesuai",
        }).success
      ).toBe(true);
    });
  });

  describe("4. Modul Katalog, FAQ, dan Testimoni (Boundary Value)", () => {
    it("serviceCreateSchema: durasi di luar 15..180 menit dan harga negatif ditolak", () => {
      expect(
        serviceCreateSchema.safeParse({
          name: "Haircut",
          price: -1,
          duration_minutes: 60,
        }).success
      ).toBe(false);
      expect(
        serviceCreateSchema.safeParse({
          name: "Haircut",
          price: 35000,
          duration_minutes: 14,
        }).success
      ).toBe(false);
      expect(
        serviceCreateSchema.safeParse({
          name: "Haircut",
          price: 35000,
          duration_minutes: 181,
        }).success
      ).toBe(false);
      expect(
        serviceCreateSchema.safeParse({
          name: "Haircut",
          price: 35000,
          duration_minutes: 15,
        }).success
      ).toBe(true);
    });

    it("faqCreateSchema & testimonialSubmitSchema memvalidasi batas panjang & rating 1..5", () => {
      expect(
        faqCreateSchema.safeParse({
          question: "Apa?",
          answer: "Jawaban cukup panjang untuk FAQ.",
        }).success
      ).toBe(false);
      expect(
        testimonialSubmitSchema.safeParse({
          author_name: "Andi",
          headline: "Mantap",
          quote: "Potongan rapi dan sangat presisi.",
          rating: 6,
        }).success
      ).toBe(false);
      expect(
        testimonialSubmitSchema.safeParse({
          author_name: "Andi",
          headline: "Mantap",
          quote: "Potongan rapi dan sangat presisi.",
          rating: 5,
        }).success
      ).toBe(true);
    });
  });
});
