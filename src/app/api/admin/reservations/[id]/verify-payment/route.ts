import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { parsePositiveIntId } from "@/lib/request";
import { verifyPaymentByOwner } from "@/services/reservation.service";
import { verifyPaymentSchema } from "@/validators/reservation";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwner();
    const { id } = await context.params;
    const reservationId = parsePositiveIntId(id, "reservasi", "INVALID_RESERVATION_ID");

    const body = await request.json();
    const parsed = verifyPaymentSchema.parse(body);
    const reservation = await verifyPaymentByOwner(reservationId, parsed);
    return apiSuccess({ reservation });
  } catch (error) {
    return handleApiError(error);
  }
}
