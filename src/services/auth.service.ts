import { Role } from "@prisma/client";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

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
  input: { name?: string; phone?: string }
): Promise<SafeUserDTO> {
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.phone !== undefined ? { phone: input.phone } : {}),
    },
  });
  return toSafeUser(user);
}
