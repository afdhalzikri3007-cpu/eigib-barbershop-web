import { apiSuccess, handleApiError } from "@/lib/errors";
import { getOrInitShopSetting } from "@/services/shop-setting.service";

export async function GET() {
  try {
    const setting = await getOrInitShopSetting();
    return apiSuccess({
      is_open: setting.is_open,
      announcement_message: setting.announcement_message,
      open_time: setting.open_time,
      close_time: setting.close_time,
      break_slots: setting.break_slots,
      bank_name: setting.bank_name,
      bank_account_number: setting.bank_account_number,
      bank_account_holder: setting.bank_account_holder,
      qris_image_url: setting.qris_image_url,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
