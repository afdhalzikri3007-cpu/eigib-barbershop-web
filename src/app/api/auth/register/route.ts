import { NextRequest } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { registerCustomer } from "@/services/auth.service";
import { registerSchema } from "@/validators/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = registerSchema.parse(body);
    const user = await registerCustomer(parsed);

    await setSessionCookie({
      userId: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
    });

    return apiSuccess({ user }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
