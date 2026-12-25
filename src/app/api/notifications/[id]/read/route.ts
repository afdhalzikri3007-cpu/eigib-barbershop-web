import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { parsePositiveIntId } from "@/lib/request";
import { markNotificationAsRead } from "@/services/notification.service";

export async function PATCH(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    const notificationId = parsePositiveIntId(id, "notifikasi", "INVALID_NOTIFICATION_ID");

    const notification = await markNotificationAsRead(
      { userId: session.userId, role: session.role },
      notificationId
    );
    return apiSuccess({ notification });
  } catch (error) {
    return handleApiError(error);
  }
}
