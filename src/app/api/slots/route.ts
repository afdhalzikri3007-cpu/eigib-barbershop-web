import { NextRequest } from "next/server";
import { getWibTodayDateStr } from "@/lib/datetime";
import { AppError, apiSuccess, handleApiError } from "@/lib/errors";
import { getAvailableSlots } from "@/services/reservation.service";
import { dateYmdRegex } from "@/validators/reservation";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const dateParam = searchParams.get("date") ?? getWibTodayDateStr();
    const serviceIdParam = searchParams.get("serviceId");

    if (!dateYmdRegex.test(dateParam)) {
      throw new AppError("Format parameter date harus YYYY-MM-DD.", 400, "INVALID_DATE");
    }

    let serviceId: number | undefined;
    if (serviceIdParam !== null) {
      serviceId = Number(serviceIdParam);
      if (!Number.isInteger(serviceId) || serviceId <= 0) {
        throw new AppError("Parameter serviceId tidak valid.", 400, "INVALID_SERVICE_ID");
      }
    }

    const result = await getAvailableSlots(dateParam, serviceId);
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error);
  }
}
