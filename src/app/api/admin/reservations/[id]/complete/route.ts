import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { AppError, apiSuccess, handleApiError } from "@/lib/errors";
import { completeReservationByOwner } from "@/services/reservation.service";
import { completeWalkInOrReservationSchema } from "@/validators/reservation";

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

    let body: unknown = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }
    const parsed = completeWalkInOrReservationSchema.parse(body);
    const reservation = await completeReservationByOwner(
      reservationId,
      parsed.payment_method
    );
    return apiSuccess({ reservation });
  } catch (error) {
    return handleApiError(error);
  }
}
