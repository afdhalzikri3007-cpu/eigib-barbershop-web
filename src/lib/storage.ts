import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { AppError } from "./errors";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB (SRS 3.4)
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png"]);

const STORAGE_ROOT = path.resolve(process.cwd(), "storage", "uploads");

function detectImageExtension(buffer: Buffer, mimeType: string): "jpg" | "png" {
  // Validasi magic bytes untuk mencegah spoofing ekstensi/MIME (NFR-SEC-4)
  const isJpeg =
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff;
  const isPng =
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a;

  if (mimeType === "image/jpeg" && isJpeg) return "jpg";
  if (mimeType === "image/png" && isPng) return "png";

  throw new AppError(
    "Isi berkas tidak cocok dengan format gambar JPG atau PNG yang valid.",
    400,
    "INVALID_FILE_SIGNATURE"
  );
}

export interface UploadedFileResult {
  relativePath: string;
  publicUrl: string;
  sizeBytes: number;
  mimeType: string;
}

/**
 * Menyimpan berkas gambar dengan validasi MIME, ukuran (<= 5 MB), dan magic bytes.
 * Abstraksi ini memudahkan pergantian driver ke Cloudinary/S3 saat production.
 */
export async function saveUploadedImage(
  file: File,
  folder: "payments" | "products" | "qris" | "gallery"
): Promise<UploadedFileResult> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new AppError(
      "Format gambar hanya boleh JPG/JPEG atau PNG.",
      400,
      "INVALID_FILE_TYPE"
    );
  }

  if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
    throw new AppError(
      "Ukuran gambar harus lebih dari 0 dan maksimal 5 MB.",
      400,
      "FILE_TOO_LARGE"
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const ext = detectImageExtension(buffer, file.type);

  const driver = process.env.STORAGE_DRIVER ?? "local";
  if (driver !== "local") {
    throw new AppError(
      `Storage driver '${driver}' belum dikonfigurasi.`,
      500,
      "STORAGE_NOT_CONFIGURED"
    );
  }

  const safeFolder = path.join(STORAGE_ROOT, folder);
  await fs.mkdir(safeFolder, { recursive: true });

  const fileName = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const fullPath = path.join(safeFolder, fileName);
  await fs.writeFile(fullPath, buffer);

  const relativePath = `${folder}/${fileName}`;
  return {
    relativePath,
    publicUrl: `/api/uploads/${relativePath}`,
    sizeBytes: file.size,
    mimeType: file.type,
  };
}

export async function readUploadedImage(
  folder: string,
  fileName: string
): Promise<{ buffer: Buffer; contentType: string }> {
  const allowedFolders = new Set(["payments", "products", "qris", "gallery"]);
  if (!allowedFolders.has(folder)) {
    throw new AppError("Folder tidak valid.", 400, "INVALID_FOLDER");
  }

  // Cegah path traversal
  const sanitizedName = path.basename(fileName);
  if (sanitizedName !== fileName || !/^[a-zA-Z0-9._-]+\.(jpg|png)$/.test(sanitizedName)) {
    throw new AppError("Nama berkas tidak valid.", 400, "INVALID_FILENAME");
  }

  const fullPath = path.join(STORAGE_ROOT, folder, sanitizedName);
  try {
    const buffer = await fs.readFile(fullPath);
    const contentType = sanitizedName.endsWith(".png") ? "image/png" : "image/jpeg";
    return { buffer, contentType };
  } catch {
    throw new AppError("Berkas tidak ditemukan.", 404, "FILE_NOT_FOUND");
  }
}
