import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { AppError, apiSuccess, handleApiError } from "@/lib/errors";
import { saveUploadedImage } from "@/lib/storage";
import { updateGalleryItem } from "@/services/gallery.service";

export async function POST(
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

    const kind = request.nextUrl.searchParams.get("kind") === "before" ? "before" : "main";
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      throw new AppError("Berkas foto ('file') wajib diunggah.", 400, "MISSING_FILE");
    }

    const uploaded = await saveUploadedImage(file, "gallery");
    const item = await updateGalleryItem(
      itemId,
      kind === "before"
        ? { before_image_url: uploaded.publicUrl }
        : { image_url: uploaded.publicUrl }
    );
    return apiSuccess({ item });
  } catch (error) {
    return handleApiError(error);
  }
}
