import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { AppError, apiSuccess, handleApiError } from "@/lib/errors";
import { cancelReservationByOwner } from "@/services/reservation.service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwner();
    const { id } = await context.params;
    const reservationId = Number(id);
    if (!Number.isInteger(reservationId) || reservationId <= 0) {
      throw new AppError("ID reservasi tidak valid.", 400, "INVALID_RESERVATION_ID");
    }

    let reason = "Dibatalkan oleh Owner.";
    try {
      const body = (await request.json()) as { reason?: string };
      if (typeof body?.reason === "string" && body.reason.trim().length > 0) {
        reason = body.reason.trim();
      }
    } catch {
      // Optional body
    }

    const reservation = await cancelReservationByOwner(reservationId, reason);
    return apiSuccess({ reservation });
  } catch (error) {
    return handleApiError(error);
  }
}
