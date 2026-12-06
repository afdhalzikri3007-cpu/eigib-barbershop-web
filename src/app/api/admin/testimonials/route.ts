import { requireOwner } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { listAllTestimonialsAdmin } from "@/services/testimonial.service";

export async function GET() {
  try {
    await requireOwner();
    const items = await listAllTestimonialsAdmin();
    return apiSuccess({ items });
  } catch (error) {
    return handleApiError(error);
  }
}
