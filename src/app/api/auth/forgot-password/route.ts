import crypto from "crypto";
import { NextRequest } from "next/server";
import { z } from "zod";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

const forgotSchema = z.object({
  email: z.string().trim().email("Format email tidak valid."),
});

function getResetSecret() {
  return process.env.JWT_SECRET || process.env.AUTH_SECRET || "eigib-reset-fallback-secret";
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = forgotSchema.parse(body);
    const normalizedEmail = email.toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true, name: true, email: true },
    });

    if (!user) {
      // Tetap kembalikan respons sukses generik demi keamanan (mencegah email enumeration)
      return apiSuccess({
        sent: true,
        message: "Jika email terdaftar, kode verifikasi 6 digit telah dikirim.",
      });
    }

    const code = String(crypto.randomInt(100000, 999999));
    const expiresAt = Date.now() + 15 * 60 * 1000;
    const payload = `${normalizedEmail}:${code}:${expiresAt}`;
    const signature = crypto
      .createHmac("sha256", getResetSecret())
      .update(payload)
      .digest("hex");
    const token = Buffer.from(`${expiresAt}:${signature}`).toString("base64url");

    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || "Eigib Barbershop <onboarding@resend.dev>",
          to: [normalizedEmail],
          subject: "Kode Reset Password — Eigib Barbershop",
          html: `<p>Halo <strong>${user.name}</strong>,</p><p>Kode verifikasi reset password Anda adalah: <strong style="font-size:20px;letter-spacing:4px;">${code}</strong></p><p>Kode berlaku selama 15 menit.</p>`,
        }),
      });
    } else {
      console.info(`[RESET PASSWORD] Email: ${normalizedEmail} | Kode: ${code}`);
    }

    return apiSuccess({
      sent: true,
      token,
      message: resendKey
        ? "Kode verifikasi 6 digit telah dikirim ke email Anda."
        : "Kode verifikasi telah dibuat (cek log server lokal karena RESEND_API_KEY belum diisi).",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
