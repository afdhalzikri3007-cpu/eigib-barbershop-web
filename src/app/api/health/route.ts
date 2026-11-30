import { apiSuccess, handleApiError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return apiSuccess({ status: "ok", database: "connected" });
  } catch (error) {
    return handleApiError(error);
  }
}
