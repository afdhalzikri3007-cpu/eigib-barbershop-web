import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { parsePositiveIntId } from "@/lib/request";
import {
  deleteTestimonialAdmin,
  updateTestimonialAdmin,
} from "@/services/testimonial.service";
import { testimonialAdminUpdateSchema } from "@/validators/testimonial";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwner();
    const { id } = await context.params;
    const testimonialId = parsePositiveIntId(id, "testimoni", "INVALID_TESTIMONIAL_ID");

    const body = await request.json();
    const parsed = testimonialAdminUpdateSchema.parse(body);
    const item = await updateTestimonialAdmin(testimonialId, parsed);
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
    const testimonialId = parsePositiveIntId(id, "testimoni", "INVALID_TESTIMONIAL_ID");

    const result = await deleteTestimonialAdmin(testimonialId);
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error);
  }
}
