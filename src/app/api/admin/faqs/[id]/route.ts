import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { AppError, apiSuccess, handleApiError } from "@/lib/errors";
import { deleteFaqItem, updateFaqItem } from "@/services/faq.service";
import { faqUpdateSchema } from "@/validators/faq";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwner();
    const { id } = await context.params;
    const faqId = Number(id);
    if (!Number.isInteger(faqId) || faqId <= 0) {
      throw new AppError("ID FAQ tidak valid.", 400, "INVALID_FAQ_ID");
    }

    const body = await request.json();
    const parsed = faqUpdateSchema.parse(body);
    const item = await updateFaqItem(faqId, parsed);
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
    const faqId = Number(id);
    if (!Number.isInteger(faqId) || faqId <= 0) {
      throw new AppError("ID FAQ tidak valid.", 400, "INVALID_FAQ_ID");
    }

    const result = await deleteFaqItem(faqId);
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error);
  }
}
