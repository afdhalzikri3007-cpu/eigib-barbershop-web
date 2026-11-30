import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { createWalkInReservation } from "@/services/reservation.service";
import { createWalkInReservationSchema } from "@/validators/reservation";

export async function POST(request: NextRequest) {
  try {
    await requireOwner();
    const body = await request.json();
    const parsed = createWalkInReservationSchema.parse(body);
    const reservation = await createWalkInReservation(parsed);
    return apiSuccess({ reservation }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
