import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { extractUploadedFile } from "@/lib/request";
import { saveUploadedImage } from "@/lib/storage";
import { updateShopSetting } from "@/services/shop-setting.service";

export async function POST(request: NextRequest) {
  try {
    await requireOwner();
    const file = await extractUploadedFile(
      request,
      "Berkas gambar QRIS ('file') wajib diunggah."
    );
    const uploaded = await saveUploadedImage(file, "qris");
    const setting = await updateShopSetting({ qris_image_url: uploaded.publicUrl });
    return apiSuccess({ setting });
  } catch (error) {
    return handleApiError(error);
  }
}
