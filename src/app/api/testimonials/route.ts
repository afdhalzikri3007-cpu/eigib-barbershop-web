import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import {
  createCustomerTestimonial,
  listApprovedTestimonials,
} from "@/services/testimonial.service";
import { testimonialSubmitSchema } from "@/validators/testimonial";

export async function GET() {
  try {
    const items = await listApprovedTestimonials();
    return apiSuccess({ items });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const parsed = testimonialSubmitSchema.parse(body);

    const item = await createCustomerTestimonial({
      user_id: session.userId,
      author_name: parsed.author_name,
      service_name: parsed.service_name ?? null,
      headline: parsed.headline,
      quote: parsed.quote,
      rating: parsed.rating,
    });

    return apiSuccess(
      {
        item,
        message: "Terima kasih! Testimoni Anda telah masuk antrean kurasi admin.",
      },
      201
    );
  } catch (error) {
    return handleApiError(error);
  }
}
