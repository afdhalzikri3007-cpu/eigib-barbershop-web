import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { AppError, handleApiError } from "@/lib/errors";
import { readUploadedImage } from "@/lib/storage";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ folder: string; filename: string }> }
) {
  try {
    const { folder, filename } = await context.params;
    // Bukti bayar pelanggan hanya boleh diakses oleh user yang sudah login (Owner / Pelanggan)
    if (folder === "payments") {
      const session = await getSessionUser();
      if (!session) {
        throw new AppError("Autentikasi diperlukan untuk melihat bukti pembayaran.", 401, "UNAUTHORIZED");
      }
    }

    const { buffer, contentType } = await readUploadedImage(folder, filename);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
