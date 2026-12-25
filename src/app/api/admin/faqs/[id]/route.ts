import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { parsePositiveIntId } from "@/lib/request";
import { deleteFaqItem, updateFaqItem } from "@/services/faq.service";
import { faqUpdateSchema } from "@/validators/faq";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwner();
    const { id } = await context.params;
    const faqId = parsePositiveIntId(id, "FAQ", "INVALID_FAQ_ID");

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
    const faqId = parsePositiveIntId(id, "FAQ", "INVALID_FAQ_ID");

    const result = await deleteFaqItem(faqId);
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error);
  }
}
