import { AppError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

export async function listServices(options: { includeInactive?: boolean } = {}) {
  return prisma.service.findMany({
    where: options.includeInactive ? undefined : { is_active: true },
    orderBy: { id: "asc" },
  });
}

export async function getServiceById(id: number) {
  const service = await prisma.service.findUnique({ where: { id } });
  if (!service) {
    throw new AppError("Layanan tidak ditemukan.", 404, "SERVICE_NOT_FOUND");
  }
  return service;
}

export async function createService(input: {
  name: string;
  description?: string | null;
  price: number;
  duration_minutes: number;
  is_active?: boolean;
}) {
  return prisma.service.create({
    data: {
      name: input.name,
      description: input.description ?? null,
      price: input.price,
      duration_minutes: input.duration_minutes,
      is_active: input.is_active ?? true,
    },
  });
}

export async function updateService(
  id: number,
  input: {
    name?: string;
    description?: string | null;
    price?: number;
    duration_minutes?: number;
    is_active?: boolean;
  }
) {
  await getServiceById(id);
  return prisma.service.update({
    where: { id },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.price !== undefined ? { price: input.price } : {}),
      ...(input.duration_minutes !== undefined
        ? { duration_minutes: input.duration_minutes }
        : {}),
      ...(input.is_active !== undefined ? { is_active: input.is_active } : {}),
    },
  });
}

export async function deleteService(id: number) {
  await getServiceById(id);
  const usageCount = await prisma.reservation.count({ where: { service_id: id } });
  if (usageCount > 0) {
    // Soft delete agar histori transaksi lama tetap aman
    const updated = await prisma.service.update({
      where: { id },
      data: { is_active: false },
    });
    return { deleted: false, deactivated: true, service: updated };
  }
  await prisma.service.delete({ where: { id } });
  return { deleted: true, deactivated: false };
}

export async function listProducts(options: { includeInactive?: boolean } = {}) {
  return prisma.product.findMany({
    where: options.includeInactive ? undefined : { is_active: true },
    orderBy: { id: "asc" },
  });
}

export async function getProductById(id: number) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    throw new AppError("Produk tidak ditemukan.", 404, "PRODUCT_NOT_FOUND");
  }
  return product;
}

export async function createProduct(input: {
  name: string;
  category?: string;
  description?: string | null;
  price: number;
  stock: number;
  image_url?: string | null;
  is_active?: boolean;
}) {
  return prisma.product.create({
    data: {
      name: input.name,
      category: input.category ?? "Hair Care",
      description: input.description ?? null,
      price: input.price,
      stock: input.stock,
      image_url: input.image_url ?? null,
      is_active: input.is_active ?? true,
    },
  });
}

export async function updateProduct(
  id: number,
  input: {
    name?: string;
    category?: string;
    description?: string | null;
    price?: number;
    stock?: number;
    image_url?: string | null;
    is_active?: boolean;
  }
) {
  await getProductById(id);
  return prisma.product.update({
    where: { id },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.category !== undefined ? { category: input.category } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.price !== undefined ? { price: input.price } : {}),
      ...(input.stock !== undefined ? { stock: input.stock } : {}),
      ...(input.image_url !== undefined ? { image_url: input.image_url } : {}),
      ...(input.is_active !== undefined ? { is_active: input.is_active } : {}),
    },
  });
}

export async function deleteProduct(id: number) {
  await getProductById(id);
  const usageCount = await prisma.reservationProduct.count({
    where: { product_id: id },
  });
  if (usageCount > 0) {
    const updated = await prisma.product.update({
      where: { id },
      data: { is_active: false },
    });
    return { deleted: false, deactivated: true, product: updated };
  }
  await prisma.product.delete({ where: { id } });
  return { deleted: true, deactivated: false };
}
