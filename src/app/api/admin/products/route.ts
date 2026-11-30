import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { createProduct, listProducts } from "@/services/catalog.service";
import { productCreateSchema } from "@/validators/catalog";

export async function GET() {
  try {
    await requireOwner();
    const products = await listProducts({ includeInactive: true });
    return apiSuccess({ products });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireOwner();
    const body = await request.json();
    const parsed = productCreateSchema.parse(body);
    const product = await createProduct(parsed);
    return apiSuccess({ product }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
