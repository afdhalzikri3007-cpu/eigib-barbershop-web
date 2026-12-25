import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { parsePositiveIntId } from "@/lib/request";
import { deleteProduct, updateProduct } from "@/services/catalog.service";
import { productUpdateSchema } from "@/validators/catalog";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwner();
    const { id } = await context.params;
    const productId = parsePositiveIntId(id, "produk", "INVALID_PRODUCT_ID");

    const body = await request.json();
    const parsed = productUpdateSchema.parse(body);
    const product = await updateProduct(productId, parsed);
    return apiSuccess({ product });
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
    const productId = parsePositiveIntId(id, "produk", "INVALID_PRODUCT_ID");

    const result = await deleteProduct(productId);
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error);
  }
}
