import { AppError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

export async function listFaqItems(options: { includeInactive?: boolean } = {}) {
  return prisma.faqItem.findMany({
    where: options.includeInactive ? undefined : { is_active: true },
    orderBy: [{ sort_order: "asc" }, { id: "asc" }],
  });
}

export async function getFaqItemById(id: number) {
  const item = await prisma.faqItem.findUnique({ where: { id } });
  if (!item) {
    throw new AppError("Item FAQ tidak ditemukan.", 404, "FAQ_NOT_FOUND");
  }
  return item;
}

export async function createFaqItem(input: {
  question: string;
  answer: string;
  sort_order?: number;
  is_active?: boolean;
}) {
  return prisma.faqItem.create({
    data: {
      question: input.question,
      answer: input.answer,
      sort_order: input.sort_order ?? 0,
      is_active: input.is_active ?? true,
    },
  });
}

export async function updateFaqItem(
  id: number,
  input: {
    question?: string;
    answer?: string;
    sort_order?: number;
    is_active?: boolean;
  }
) {
  await getFaqItemById(id);
  return prisma.faqItem.update({
    where: { id },
    data: {
      ...(input.question !== undefined ? { question: input.question } : {}),
      ...(input.answer !== undefined ? { answer: input.answer } : {}),
      ...(input.sort_order !== undefined ? { sort_order: input.sort_order } : {}),
      ...(input.is_active !== undefined ? { is_active: input.is_active } : {}),
    },
  });
}

export async function deleteFaqItem(id: number) {
  await getFaqItemById(id);
  await prisma.faqItem.delete({ where: { id } });
  return { deleted: true, id };
}
