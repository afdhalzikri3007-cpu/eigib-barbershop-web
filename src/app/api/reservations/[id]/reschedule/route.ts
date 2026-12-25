import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { parsePositiveIntId } from "@/lib/request";
import { rescheduleCustomerReservation } from "@/services/reservation.service";
import { rescheduleReservationSchema } from "@/validators/reservation";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    const reservationId = parsePositiveIntId(id, "reservasi", "INVALID_RESERVATION_ID");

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
