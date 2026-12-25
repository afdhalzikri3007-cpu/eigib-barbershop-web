import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { extractUploadedFile, parsePositiveIntId } from "@/lib/request";
import { saveUploadedImage } from "@/lib/storage";
import { updateProduct } from "@/services/catalog.service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwner();
    const { id } = await context.params;
    const productId = parsePositiveIntId(id, "produk", "INVALID_PRODUCT_ID");

    const file = await extractUploadedFile(
      request,
      "Berkas foto produk ('file') wajib diunggah."
    );
    const uploaded = await saveUploadedImage(file, "products");
    const product = await updateProduct(productId, { image_url: uploaded.publicUrl });
    return apiSuccess({ product });
  } catch (error) {
    return handleApiError(error);
  }
}
