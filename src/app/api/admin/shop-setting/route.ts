import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import {
  getOrInitShopSetting,
  updateShopSetting,
} from "@/services/shop-setting.service";
import { updateShopSettingSchema } from "@/validators/shop-setting";

export async function GET() {
  try {
    await requireOwner();
    const setting = await getOrInitShopSetting();
    return apiSuccess({ setting });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireOwner();
    const body = await request.json();
    const parsed = updateShopSettingSchema.parse(body);
    const setting = await updateShopSetting(parsed);
    return apiSuccess({ setting });
  } catch (error) {
    return handleApiError(error);
  }
}
