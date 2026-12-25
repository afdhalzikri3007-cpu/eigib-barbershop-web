import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { parseOptionalJson, parsePositiveIntId } from "@/lib/request";
import { cancelReservationByOwner } from "@/services/reservation.service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwner();
    const { id } = await context.params;
    const reservationId = parsePositiveIntId(id, "reservasi", "INVALID_RESERVATION_ID");

    const body = await parseOptionalJson<{ reason?: string }>(request, {});
    const reason =
      typeof body.reason === "string" && body.reason.trim().length > 0
        ? body.reason.trim()
        : "Dibatalkan oleh Owner.";

    const reservation = await cancelReservationByOwner(reservationId, reason);
    return apiSuccess({ reservation });
  } catch (error) {
    return handleApiError(error);
  }
}
