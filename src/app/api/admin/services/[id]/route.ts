import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { parsePositiveIntId } from "@/lib/request";
import { deleteService, updateService } from "@/services/catalog.service";
import { serviceUpdateSchema } from "@/validators/catalog";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireOwner();
    const { id } = await context.params;
    const serviceId = parsePositiveIntId(id, "layanan", "INVALID_SERVICE_ID");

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
    const serviceId = parsePositiveIntId(id, "layanan", "INVALID_SERVICE_ID");

    const result = await deleteService(serviceId);
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error);
  }
}
