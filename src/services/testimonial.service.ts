import { AppError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

export async function listApprovedTestimonials() {
  return prisma.testimonial.findMany({
    where: { is_approved: true },
    orderBy: [{ is_featured: "desc" }, { id: "asc" }],
    select: {
      id: true,
      author_name: true,
      service_name: true,
      headline: true,
      quote: true,
      rating: true,
      avatar_url: true,
      is_featured: true,
      created_at: true,
    },
  });
}

export async function listAllTestimonialsAdmin() {
  return prisma.testimonial.findMany({
    orderBy: [{ is_approved: "asc" }, { created_at: "desc" }],
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}

export async function getTestimonialById(id: number) {
  const item = await prisma.testimonial.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
  if (!item) {
    throw new AppError("Testimoni tidak ditemukan.", 404, "TESTIMONIAL_NOT_FOUND");
  }
  return item;
}

export async function createCustomerTestimonial(input: {
  user_id: number | null;
  author_name: string;
  service_name?: string | null;
  headline: string;
  quote: string;
  rating?: number;
}) {
  return prisma.testimonial.create({
    data: {
      user_id: input.user_id,
      author_name: input.author_name,
      service_name: input.service_name || null,
      headline: input.headline,
      quote: input.quote,
      rating: input.rating ?? 5,
      avatar_url: null,
      is_approved: false,
      is_featured: false,
    },
  });
}

export async function updateTestimonialAdmin(
  id: number,
  input: {
    author_name?: string;
    service_name?: string | null;
    headline?: string;
    quote?: string;
    rating?: number;
    avatar_url?: string | null;
    is_approved?: boolean;
    is_featured?: boolean;
  }
) {
  await getTestimonialById(id);
  return prisma.testimonial.update({
    where: { id },
    data: {
      ...(input.author_name !== undefined ? { author_name: input.author_name } : {}),
      ...(input.service_name !== undefined ? { service_name: input.service_name } : {}),
      ...(input.headline !== undefined ? { headline: input.headline } : {}),
      ...(input.quote !== undefined ? { quote: input.quote } : {}),
      ...(input.rating !== undefined ? { rating: input.rating } : {}),
      ...(input.avatar_url !== undefined ? { avatar_url: input.avatar_url } : {}),
      ...(input.is_approved !== undefined ? { is_approved: input.is_approved } : {}),
      ...(input.is_featured !== undefined ? { is_featured: input.is_featured } : {}),
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}

export async function deleteTestimonialAdmin(id: number) {
  await getTestimonialById(id);
  await prisma.testimonial.delete({
    where: { id },
  });
  return { deleted: true, id };
}
