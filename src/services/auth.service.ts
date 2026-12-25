import crypto from "crypto";
import { Role } from "@prisma/client";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;

function getPasswordResetSecret(): string {
  return process.env.JWT_SECRET || process.env.AUTH_SECRET || "eigib-reset-fallback-secret";
}

function createResetSignature(email: string, code: string, expiresAt: number): string {
  return crypto
    .createHmac("sha256", getPasswordResetSecret())
    .update(`${email}:${code}:${expiresAt}`)
    .digest("hex");
}

export interface SafeUserDTO {
  id: number;
  name: string;
  username: string | null;
  email: string;
  phone: string;
  role: Role;
  created_at: Date;
}

function toSafeUser(user: {
  id: number;
  name: string;
  username: string | null;
  email: string;
  phone: string;
  role: Role;
  created_at: Date;
}): SafeUserDTO {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email,
    phone: user.phone,
    role: user.role,
    created_at: user.created_at,
  };
}

export async function registerCustomer(input: {
  name: string;
  username?: string;
  email: string;
  phone: string;
  password: string;
}): Promise<SafeUserDTO> {
  const existingEmail = await prisma.user.findUnique({
    where: { email: input.email },
  });
  if (existingEmail) {
    throw new AppError(
      "Email sudah terdaftar. Silakan gunakan email lain atau login.",
      409,
      "EMAIL_ALREADY_EXISTS"
    );
  }

  if (input.username) {
    const existingUsername = await prisma.user.findUnique({
      where: { username: input.username },
    });
    if (existingUsername) {
      throw new AppError(
        "Username sudah digunakan. Silakan pilih username lain.",
        409,
        "USERNAME_ALREADY_EXISTS"
      );
    }
  }

  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      name: input.name,
      username: input.username ?? null,
      email: input.email,
      phone: input.phone,
      password_hash: passwordHash,
      role: Role.CUSTOMER,
    },
  });

  return toSafeUser(user);
}

export async function authenticateUser(input: {
  identifier: string;
  password: string;
}): Promise<SafeUserDTO> {
  const normalized = input.identifier.trim().toLowerCase();
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: normalized }, { username: input.identifier.trim() }],
    },
  });

  if (!user) {
    throw new AppError(
      "Email/username atau kata sandi tidak valid. Silakan coba kembali.",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  const isMatch = await verifyPassword(input.password, user.password_hash);
  if (!isMatch) {
    throw new AppError(
      "Email/username atau kata sandi tidak valid. Silakan coba kembali.",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  return toSafeUser(user);
}

export async function getUserProfile(userId: number): Promise<SafeUserDTO> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });
  if (!user) {
    throw new AppError("Pengguna tidak ditemukan.", 404, "USER_NOT_FOUND");
  }
  return toSafeUser(user);
}

export async function updateUserProfile(
  userId: number,
  input: {
    name?: string;
    phone?: string;
    current_password?: string;
    new_password?: string;
  }
): Promise<SafeUserDTO> {
  let passwordHash: string | undefined;

  if (input.new_password) {
    const existing = await prisma.user.findUnique({
      where: { id: userId },
      select: { password_hash: true },
    });
    if (!existing) {
      throw new AppError("Pengguna tidak ditemukan.", 404, "USER_NOT_FOUND");
    }
    const isValid = await verifyPassword(
      input.current_password ?? "",
      existing.password_hash
    );
    if (!isValid) {
      throw new AppError(
        "Kata sandi saat ini tidak sesuai.",
        400,
        "INVALID_CURRENT_PASSWORD"
      );
    }
    passwordHash = await hashPassword(input.new_password);
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.phone !== undefined ? { phone: input.phone } : {}),
      ...(passwordHash !== undefined ? { password_hash: passwordHash } : {}),
    },
  });
  return toSafeUser(user);
}

export async function findOrCreateGoogleUser(profile: {
  email: string;
  name?: string;
}): Promise<SafeUserDTO> {
  const normalizedEmail = profile.email.trim().toLowerCase();
  let user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  if (!user) {
    const randomPassword = crypto.randomBytes(24).toString("hex");
    const passwordHash = await hashPassword(randomPassword);
    user = await prisma.user.create({
      data: {
        name: profile.name?.trim() || normalizedEmail.split("@")[0],
        email: normalizedEmail,
        phone: "-",
        password_hash: passwordHash,
        role: Role.CUSTOMER,
      },
    });
  }

  return toSafeUser(user);
}

export async function requestPasswordReset(email: string): Promise<{
  sent: boolean;
  token?: string;
  message: string;
}> {
  const normalizedEmail = email.toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true, name: true, email: true },
  });

  if (!user) {
    // Tetap kembalikan respons sukses generik demi keamanan (mencegah email enumeration)
    return {
      sent: true,
      message: "Jika email terdaftar, kode verifikasi 6 digit telah dikirim.",
    };
  }

  const code = String(crypto.randomInt(100000, 999999));
  const expiresAt = Date.now() + RESET_TOKEN_TTL_MS;
  const signature = createResetSignature(normalizedEmail, code, expiresAt);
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

  return {
    sent: true,
    token,
    message: resendKey
      ? "Kode verifikasi 6 digit telah dikirim ke email Anda."
      : "Kode verifikasi telah dibuat (cek log server lokal karena RESEND_API_KEY belum diisi).",
  };
}

export async function confirmPasswordReset(input: {
  email: string;
  code: string;
  token: string;
  newPassword: string;
}): Promise<{ reset: boolean; message: string }> {
  const normalizedEmail = input.email.toLowerCase();
  const decoded = Buffer.from(input.token, "base64url").toString("utf8");
  const [expiresAtStr, signature] = decoded.split(":");
  const expiresAt = Number(expiresAtStr);

  if (!expiresAtStr || !signature || !Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    throw new AppError("Kode reset sudah kedaluwarsa. Silakan minta ulang.", 400, "TOKEN_EXPIRED");
  }

  const expectedSignature = createResetSignature(normalizedEmail, input.code, expiresAt);
  const sigBuffer = Buffer.from(signature, "utf8");
  const expectedBuffer = Buffer.from(expectedSignature, "utf8");
  if (
    sigBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
  ) {
    throw new AppError("Kode verifikasi salah.", 400, "INVALID_CODE");
  }

  const passwordHash = await hashPassword(input.newPassword);
  await prisma.user.update({
    where: { email: normalizedEmail },
    data: { password_hash: passwordHash },
  });

  return {
    reset: true,
    message: "Password berhasil diperbarui. Silakan login dengan password baru.",
  };
}
