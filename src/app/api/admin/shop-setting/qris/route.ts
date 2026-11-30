import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { AppError, apiSuccess, handleApiError } from "@/lib/errors";
import { saveUploadedImage } from "@/lib/storage";
import { updateShopSetting } from "@/services/shop-setting.service";

export async function POST(request: NextRequest) {
  try {
    await requireOwner();
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      throw new AppError("Berkas gambar QRIS ('file') wajib diunggah.", 400, "MISSING_FILE");
    }
    const uploaded = await saveUploadedImage(file, "qris");
    const setting = await updateShopSetting({ qris_image_url: uploaded.publicUrl });
    return apiSuccess({ setting });
  } catch (error) {
    return handleApiError(error);
  }
}
