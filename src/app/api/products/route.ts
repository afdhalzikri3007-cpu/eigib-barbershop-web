import { apiSuccess, handleApiError } from "@/lib/errors";
import { listProducts } from "@/services/catalog.service";

export async function GET() {
  try {
    const products = await listProducts({ includeInactive: false });
    return apiSuccess({ products });
  } catch (error) {
    return handleApiError(error);
  }
}
