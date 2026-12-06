import { apiSuccess, handleApiError } from "@/lib/errors";
import { listGalleryItems } from "@/services/gallery.service";

export async function GET() {
  try {
    const items = await listGalleryItems({ includeInactive: false });
    return apiSuccess({ items });
  } catch (error) {
    return handleApiError(error);
  }
}
