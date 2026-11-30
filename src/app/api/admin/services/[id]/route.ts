import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { AppError, apiSuccess, handleApiError } from "@/lib/errors";
import { deleteService, updateService } from "@/services/catalog.service";
import { serviceUpdateSchema } from "@/validators/catalog";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwner();
    const { id } = await context.params;
    const serviceId = Number(id);
    if (!Number.isInteger(serviceId) || serviceId <= 0) {
      throw new AppError("ID layanan tidak valid.", 400, "INVALID_SERVICE_ID");
    }

    const body = await request.json();
    const parsed = serviceUpdateSchema.parse(body);
    const service = await updateService(serviceId, parsed);
    return apiSuccess({ service });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwner();
    const { id } = await context.params;
    const serviceId = Number(id);
    if (!Number.isInteger(serviceId) || serviceId <= 0) {
      throw new AppError("ID layanan tidak valid.", 400, "INVALID_SERVICE_ID");
    }

    const result = await deleteService(serviceId);
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error);
  }
}
