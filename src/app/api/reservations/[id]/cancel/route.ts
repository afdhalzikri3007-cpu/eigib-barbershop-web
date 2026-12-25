import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { parseOptionalJson, parsePositiveIntId } from "@/lib/request";
import { cancelCustomerReservation } from "@/services/reservation.service";
import { cancelReservationSchema } from "@/validators/reservation";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    const reservationId = parsePositiveIntId(id, "reservasi", "INVALID_RESERVATION_ID");

    const rawBody = await parseOptionalJson<Record<string, unknown>>(request, {});
    const parsed = cancelReservationSchema.parse(rawBody);
    const reason =
      parsed.reason && parsed.reason.length > 0
        ? parsed.reason
        : "Dibatalkan oleh pelanggan.";

    const reservation = await cancelCustomerReservation(
      session.userId,
      reservationId,
      reason
    );
    return apiSuccess({ reservation });
  } catch (error) {
    return handleApiError(error);
  }
}
