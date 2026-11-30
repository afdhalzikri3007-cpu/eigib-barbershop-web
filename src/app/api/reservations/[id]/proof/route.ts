import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { AppError, apiSuccess, handleApiError } from "@/lib/errors";
import { saveUploadedImage } from "@/lib/storage";
import { uploadPaymentProof } from "@/services/reservation.service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    const reservationId = Number(id);
    if (!Number.isInteger(reservationId) || reservationId <= 0) {
      throw new AppError("ID reservasi tidak valid.", 400, "INVALID_RESERVATION_ID");
    }

    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      throw new AppError(
        "Berkas bukti pembayaran ('file') wajib diunggah.",
        400,
        "MISSING_FILE"
      );
    }

    const uploaded = await saveUploadedImage(file, "payments");
    const reservation = await uploadPaymentProof(
      session.userId,
      reservationId,
      uploaded.publicUrl
    );
    return apiSuccess({ reservation });
  } catch (error) {
    return handleApiError(error);
  }
}
