import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { AppError, apiSuccess, handleApiError } from "@/lib/errors";
import { verifyPaymentByOwner } from "@/services/reservation.service";
import { verifyPaymentSchema } from "@/validators/reservation";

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

    const body = await request.json();
    const parsed = verifyPaymentSchema.parse(body);
    const reservation = await verifyPaymentByOwner(reservationId, parsed);
    return apiSuccess({ reservation });
  } catch (error) {
    return handleApiError(error);
  }
}
