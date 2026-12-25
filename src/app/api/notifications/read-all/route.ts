import { requireAuth } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { markAllNotificationsAsRead } from "@/services/notification.service";

export async function PATCH() {
  try {
    const session = await requireAuth();
    const result = await markAllNotificationsAsRead({
      userId: session.userId,
      role: session.role,
    });
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error);
  }
}

