import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { extractUploadedFile, parsePositiveIntId } from "@/lib/request";
import { saveUploadedImage } from "@/lib/storage";
import { updateGalleryItem } from "@/services/gallery.service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwner();
    const { id } = await context.params;
    const itemId = parsePositiveIntId(id, "gallery", "INVALID_GALLERY_ID");

    const kind = request.nextUrl.searchParams.get("kind") === "before" ? "before" : "main";
    const file = await extractUploadedFile(request, "Berkas foto ('file') wajib diunggah.");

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
