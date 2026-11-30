import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { AppError, apiSuccess, handleApiError } from "@/lib/errors";
import { saveUploadedImage } from "@/lib/storage";
import { updateProduct } from "@/services/catalog.service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwner();
    const { id } = await context.params;
    const productId = Number(id);
    if (!Number.isInteger(productId) || productId <= 0) {
      throw new AppError("ID produk tidak valid.", 400, "INVALID_PRODUCT_ID");
    }

    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      throw new AppError("Berkas foto produk ('file') wajib diunggah.", 400, "MISSING_FILE");
    }

    const uploaded = await saveUploadedImage(file, "products");
    const product = await updateProduct(productId, { image_url: uploaded.publicUrl });
    return apiSuccess({ product });
  } catch (error) {
    return handleApiError(error);
  }
}
