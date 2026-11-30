import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import {
  createOnlineReservation,
  listCustomerReservations,
} from "@/services/reservation.service";
import { createOnlineReservationSchema } from "@/validators/reservation";

export async function GET() {
  try {
    const session = await requireAuth();
    const reservations = await listCustomerReservations(session.userId);
    return apiSuccess({ reservations });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const parsed = createOnlineReservationSchema.parse(body);
    const reservation = await createOnlineReservation(session.userId, parsed);
    return apiSuccess({ reservation }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
