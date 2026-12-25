import { NextRequest } from "next/server";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { confirmPasswordReset } from "@/services/auth.service";
import { resetPasswordSchema } from "@/validators/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = resetPasswordSchema.parse(body);
    const result = await confirmPasswordReset(parsed);
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error);
  }
}
