import { apiSuccess, handleApiError } from "@/lib/errors";
import { listFaqItems } from "@/services/faq.service";

export async function GET() {
  try {
    const items = await listFaqItems({ includeInactive: false });
    return apiSuccess({ items });
  } catch (error) {
    return handleApiError(error);
  }
}
