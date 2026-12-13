import bcrypt from "bcryptjs";
import crypto from "crypto";
import { NextRequest } from "next/server";
import { z } from "zod";
import { AppError, apiSuccess, handleApiError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

const resetSchema = z.object({
  email: z.string().trim().email("Format email tidak valid."),
  code: z.string().trim().length(6, "Kode verifikasi harus 6 digit."),
  token: z.string().min(10, "Token reset tidak valid."),
  newPassword: z.string().min(6, "Password baru minimal 6 karakter."),
});

function getResetSecret() {
  return process.env.JWT_SECRET || process.env.AUTH_SECRET || "eigib-reset-fallback-secret";
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, code, token, newPassword } = resetSchema.parse(body);
    const normalizedEmail = email.toLowerCase();

    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const [expStr, signature] = decoded.split(":");
    const expiresAt = Number(expStr);

    if (!expStr || !signature || !Number.isFinite(expiresAt) || Date.now() > expiresAt) {
      throw new AppError("Kode reset sudah kedaluwarsa. Silakan minta ulang.", 400, "TOKEN_EXPIRED");
    }

    const expectedSig = crypto
      .createHmac("sha256", getResetSecret())
      .update(`${normalizedEmail}:${code}:${expiresAt}`)
      .digest("hex");

    if (signature !== expectedSig) {
      throw new AppError("Kode verifikasi salah.", 400, "INVALID_CODE");
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { email: normalizedEmail },
      data: { password_hash: passwordHash },
    });

    return apiSuccess({
      reset: true,
      message: "Password berhasil diperbarui. Silakan login dengan password baru.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
