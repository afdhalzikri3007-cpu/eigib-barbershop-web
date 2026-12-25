import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { parsePositiveIntId } from "@/lib/request";
import { deleteGalleryItem, updateGalleryItem } from "@/services/gallery.service";
import { galleryUpdateSchema } from "@/validators/gallery";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwner();
    const { id } = await context.params;
    const itemId = parsePositiveIntId(id, "gallery", "INVALID_GALLERY_ID");

    const body = await request.json();
    const parsed = galleryUpdateSchema.parse(body);
    const item = await updateGalleryItem(itemId, parsed);
    return apiSuccess({ item });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwner();
    const { id } = await context.params;
    const itemId = parsePositiveIntId(id, "gallery", "INVALID_GALLERY_ID");

    const result = await deleteGalleryItem(itemId);
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error);
  }
}
