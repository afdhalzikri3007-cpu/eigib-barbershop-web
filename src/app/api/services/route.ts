import { apiSuccess, handleApiError } from "@/lib/errors";
import { listServices } from "@/services/catalog.service";

export async function GET() {
  try {
    const services = await listServices({ includeInactive: false });
    return apiSuccess({ services });
  } catch (error) {
    return handleApiError(error);
  }
}
