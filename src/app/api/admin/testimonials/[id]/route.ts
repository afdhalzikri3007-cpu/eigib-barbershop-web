import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { AppError, apiSuccess, handleApiError } from "@/lib/errors";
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
    const testimonialId = Number(id);
    if (!Number.isInteger(testimonialId) || testimonialId <= 0) {
      throw new AppError("ID testimoni tidak valid.", 400, "INVALID_TESTIMONIAL_ID");
    }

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
    const testimonialId = Number(id);
    if (!Number.isInteger(testimonialId) || testimonialId <= 0) {
      throw new AppError("ID testimoni tidak valid.", 400, "INVALID_TESTIMONIAL_ID");
    }

    const result = await deleteTestimonialAdmin(testimonialId);
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error);
  }
}
