import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { extractUploadedFile, parsePositiveIntId } from "@/lib/request";
import { saveUploadedImage } from "@/lib/storage";
import { uploadPaymentProof } from "@/services/reservation.service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    const reservationId = parsePositiveIntId(id, "reservasi", "INVALID_RESERVATION_ID");

    const file = await extractUploadedFile(
      request,
      "Berkas bukti pembayaran ('file') wajib diunggah."
    );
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
