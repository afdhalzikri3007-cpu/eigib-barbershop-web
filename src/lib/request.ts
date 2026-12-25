import { NextRequest } from "next/server";
import { AppError } from "./errors";

/**
 * Memvalidasi parameter route ID agar berupa bilangan bulat positif.
 */
export function parsePositiveIntId(
  rawId: string,
  label: string,
  errorCode: string
): number {
  const parsed = Number(rawId);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new AppError(`ID ${label} tidak valid.`, 400, errorCode);
  }
  return parsed;
}

/**
 * Mengambil berkas unggahan dari multipart FormData dengan validasi keberadaan field.
 */
export async function extractUploadedFile(
  request: NextRequest,
  missingMessage: string,
  fieldName = "file"
): Promise<File> {
  const formData = await request.formData();
  const file = formData.get(fieldName);
  if (!(file instanceof File)) {
    throw new AppError(missingMessage, 400, "MISSING_FILE");
  }
  return file;
}

/**
 * Mengurai body JSON opsional; mengembalikan fallback apabila request tidak memiliki body.
 */
export async function parseOptionalJson<T>(
  request: NextRequest,
  fallback: T
): Promise<T> {
  try {
    return (await request.json()) as T;
  } catch {
    return fallback;
  }
}
