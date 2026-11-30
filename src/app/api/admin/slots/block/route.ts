import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { toggleSlotBlock } from "@/services/shop-setting.service";
import { toggleSlotBlockSchema } from "@/validators/shop-setting";

export async function POST(request: NextRequest) {
  try {
    await requireOwner();
    const body = await request.json();
    const parsed = toggleSlotBlockSchema.parse(body);
    const setting = await toggleSlotBlock(parsed);
    return apiSuccess({ setting });
  } catch (error) {
    return handleApiError(error);
  }
}
