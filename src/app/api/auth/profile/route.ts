import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { getUserProfile, updateUserProfile } from "@/services/auth.service";
import { updateProfileSchema } from "@/validators/auth";

export async function GET() {
  try {
    const session = await requireAuth();
    const user = await getUserProfile(session.userId);
    return apiSuccess({ user });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const parsed = updateProfileSchema.parse(body);
    const user = await updateUserProfile(session.userId, parsed);
    return apiSuccess({ user });
  } catch (error) {
    return handleApiError(error);
  }
}
