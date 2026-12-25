import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { parseOptionalJson, parsePositiveIntId } from "@/lib/request";
import { completeReservationByOwner } from "@/services/reservation.service";
import { completeWalkInOrReservationSchema } from "@/validators/reservation";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwner();
    const { id } = await context.params;
    const reservationId = parsePositiveIntId(id, "reservasi", "INVALID_RESERVATION_ID");

    const body = await parseOptionalJson<unknown>(request, {});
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
