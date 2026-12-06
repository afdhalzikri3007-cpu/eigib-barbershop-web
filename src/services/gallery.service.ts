import { AppError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

export async function listGalleryItems(options: { includeInactive?: boolean } = {}) {
  return prisma.galleryItem.findMany({
    where: options.includeInactive ? undefined : { is_active: true },
    include: {
      service: {
        select: {
          id: true,
          name: true,
          price: true,
          duration_minutes: true,
        },
      },
    },
    orderBy: [{ is_featured: "desc" }, { id: "asc" }],
  });
}

export async function getGalleryItemById(id: number) {
  const item = await prisma.galleryItem.findUnique({
    where: { id },
    include: {
      service: {
        select: {
          id: true,
          name: true,
          price: true,
          duration_minutes: true,
        },
      },
    },
  });
  if (!item) {
    throw new AppError("Item gallery tidak ditemukan.", 404, "GALLERY_ITEM_NOT_FOUND");
  }
  return item;
}

export async function createGalleryItem(input: {
  title: string;
  category?: string;
  style_notes?: string | null;
  image_url?: string;
  before_image_url?: string | null;
  service_id?: number | null;
  is_featured?: boolean;
  is_active?: boolean;
}) {
  return prisma.galleryItem.create({
    data: {
      title: input.title,
      category: input.category ?? "Skin Fade",
      style_notes: input.style_notes ?? null,
      image_url: input.image_url ?? "/images/layanan-barber-monochrome.jpg",
      before_image_url: input.before_image_url ?? null,
      service_id: input.service_id ?? null,
      is_featured: input.is_featured ?? false,
      is_active: input.is_active ?? true,
    },
    include: {
      service: {
        select: {
          id: true,
          name: true,
          price: true,
          duration_minutes: true,
        },
      },
    },
  });
}

export async function updateGalleryItem(
  id: number,
  input: {
    title?: string;
    category?: string;
    style_notes?: string | null;
    image_url?: string;
    before_image_url?: string | null;
    service_id?: number | null;
    is_featured?: boolean;
    is_active?: boolean;
  }
) {
  await getGalleryItemById(id);
  return prisma.galleryItem.update({
    where: { id },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.category !== undefined ? { category: input.category } : {}),
      ...(input.style_notes !== undefined ? { style_notes: input.style_notes } : {}),
      ...(input.image_url !== undefined ? { image_url: input.image_url } : {}),
      ...(input.before_image_url !== undefined
        ? { before_image_url: input.before_image_url }
        : {}),
      ...(input.service_id !== undefined ? { service_id: input.service_id } : {}),
      ...(input.is_featured !== undefined ? { is_featured: input.is_featured } : {}),
      ...(input.is_active !== undefined ? { is_active: input.is_active } : {}),
    },
    include: {
      service: {
        select: {
          id: true,
          name: true,
          price: true,
          duration_minutes: true,
        },
      },
    },
  });
}

export async function deleteGalleryItem(id: number) {
  await getGalleryItemById(id);
  await prisma.galleryItem.delete({ where: { id } });
  return { deleted: true };
}
