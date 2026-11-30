import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { getReservationByCodeForActor } from "@/services/reservation.service";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const session = await requireAuth();
    const { code } = await context.params;
    const reservation = await getReservationByCodeForActor(code, {
      userId: session.userId,
      role: session.role,
    });
    return apiSuccess({ reservation });
  } catch (error) {
    return handleApiError(error);
  }
}
