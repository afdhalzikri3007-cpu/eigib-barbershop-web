import { NextRequest } from "next/server";
import { requireOwner } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/errors";
import { createService, listServices } from "@/services/catalog.service";
import { serviceCreateSchema } from "@/validators/catalog";

export async function GET() {
  try {
    await requireOwner();
    const services = await listServices({ includeInactive: true });
    return apiSuccess({ services });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireOwner();
    const body = await request.json();
    const parsed = serviceCreateSchema.parse(body);
    const service = await createService(parsed);
    return apiSuccess({ service }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
