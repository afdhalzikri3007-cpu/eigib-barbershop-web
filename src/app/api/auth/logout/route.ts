import { clearSessionCookie } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";

export async function POST() {
  try {
    await clearSessionCookie();
    return apiSuccess({ loggedOut: true });
  } catch (error) {
    return handleApiError(error);
  }
}
