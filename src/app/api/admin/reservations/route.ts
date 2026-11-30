import { ReservationStatus } from "@prisma/client";
import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { AppError, apiSuccess, handleApiError } from "@/lib/errors";
import { listAdminReservations } from "@/services/reservation.service";
import { dateYmdRegex } from "@/validators/reservation";

export async function GET(request: NextRequest) {
  try {
    await requireOwner();
    const { searchParams } = request.nextUrl;
    const statusParam = searchParams.get("status");
    const dateParam = searchParams.get("date");

    let status: ReservationStatus | undefined;
    if (statusParam) {
      if (
        !Object.values(ReservationStatus).includes(
          statusParam as ReservationStatus
        )
      ) {
        throw new AppError("Filter status tidak valid.", 400, "INVALID_STATUS");
      }
      status = statusParam as ReservationStatus;
    }

    if (dateParam && !dateYmdRegex.test(dateParam)) {
      throw new AppError("Format tanggal harus YYYY-MM-DD.", 400, "INVALID_DATE");
    }

    const reservations = await listAdminReservations({
      status,
      date: dateParam ?? undefined,
    });
    return apiSuccess({ reservations });
  } catch (error) {
    return handleApiError(error);
  }
}
