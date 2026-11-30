import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { AppError, apiSuccess, handleApiError } from "@/lib/errors";
import { rescheduleCustomerReservation } from "@/services/reservation.service";
import { rescheduleReservationSchema } from "@/validators/reservation";

export async function PATCH(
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

    const body = await request.json();
    const parsed = rescheduleReservationSchema.parse(body);
    const reservation = await rescheduleCustomerReservation(
      session.userId,
      reservationId,
      parsed
    );
    return apiSuccess({ reservation });
  } catch (error) {
    return handleApiError(error);
  }
}
