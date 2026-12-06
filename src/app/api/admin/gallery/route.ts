import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { createGalleryItem, listGalleryItems } from "@/services/gallery.service";
import { galleryCreateSchema } from "@/validators/gallery";

export async function GET() {
  try {
    await requireOwner();
    const items = await listGalleryItems({ includeInactive: true });
    return apiSuccess({ items });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireOwner();
    const body = await request.json();
    const parsed = galleryCreateSchema.parse(body);
    const item = await createGalleryItem(parsed);
    return apiSuccess({ item }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
