import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { AppError, apiSuccess, handleApiError } from "@/lib/errors";
import { deleteGalleryItem, updateGalleryItem } from "@/services/gallery.service";
import { galleryUpdateSchema } from "@/validators/gallery";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwner();
    const { id } = await context.params;
    const itemId = Number(id);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      throw new AppError("ID gallery tidak valid.", 400, "INVALID_GALLERY_ID");
    }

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
    const itemId = Number(id);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      throw new AppError("ID gallery tidak valid.", 400, "INVALID_GALLERY_ID");
    }

    const result = await deleteGalleryItem(itemId);
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error);
  }
}
