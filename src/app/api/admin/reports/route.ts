import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { getRevenueReport } from "@/services/report.service";
import { reportQuerySchema } from "@/validators/shop-setting";

export async function GET(request: NextRequest) {
  try {
    await requireOwner();
    const { searchParams } = request.nextUrl;
    const parsed = reportQuerySchema.parse({
      start_date: searchParams.get("start_date") ?? undefined,
      end_date: searchParams.get("end_date") ?? undefined,
    });
    const report = await getRevenueReport(parsed);
    return apiSuccess({ report });
  } catch (error) {
    return handleApiError(error);
  }
}
