import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { createFaqItem, listFaqItems } from "@/services/faq.service";
import { faqCreateSchema } from "@/validators/faq";

export async function GET() {
  try {
    await requireOwner();
    const items = await listFaqItems({ includeInactive: true });
    return apiSuccess({ items });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireOwner();
    const body = await request.json();
    const parsed = faqCreateSchema.parse(body);
    const item = await createFaqItem(parsed);
    return apiSuccess({ item }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
