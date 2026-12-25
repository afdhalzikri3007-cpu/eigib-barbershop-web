import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { listActorNotifications } from "@/services/notification.service";
import { expireOverduePendingReservations } from "@/services/reservation.service";

export async function GET(request: NextRequest) {
  try {
    const session = await requireAuth();
    await expireOverduePendingReservations();

    const limitParam = Number(request.nextUrl.searchParams.get("limit") ?? "30");
    const result = await listActorNotifications(
      { userId: session.userId, role: session.role },
      Number.isFinite(limitParam) ? limitParam : 30
    );

    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error);
  }
}

