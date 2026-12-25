import { NextRequest } from "next/server";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { requestPasswordReset } from "@/services/auth.service";
import { forgotPasswordSchema } from "@/validators/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = forgotPasswordSchema.parse(body);
    const result = await requestPasswordReset(email);
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error);
  }
}
