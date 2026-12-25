import { NotificationType, Prisma, Role } from "@prisma/client";
import { AppError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

export interface NotificationActor {
  userId: number;
  role: Role;
}

export interface CreateNotificationInput {
  recipientRole: Role;
  recipientUserId?: number | null;
  reservationId?: number | null;
  type: NotificationType;
  title: string;
  message: string;
  actionUrl?: string;
}

function buildActorWhereClause(
  actor: NotificationActor
): Prisma.NotificationWhereInput {
  if (actor.role === Role.OWNER) {
    return { recipient_role: Role.OWNER };
  }
  return {
    recipient_role: Role.CUSTOMER,
    recipient_user_id: actor.userId,
  };
}

/**
 * Membuat notifikasi secara atomik di dalam transaksi database yang sedang berjalan.
 * Notifikasi pelanggan tanpa recipientUserId diabaikan (mis. pesanan walk-in).
 */
export async function createNotificationInTx(
  tx: Prisma.TransactionClient,
  input: CreateNotificationInput
) {
  if (input.recipientRole === Role.CUSTOMER && !input.recipientUserId) {
    return null;
  }

  return tx.notification.create({
    data: {
      recipient_role: input.recipientRole,
      recipient_user_id:
        input.recipientRole === Role.CUSTOMER ? input.recipientUserId ?? null : null,
      reservation_id: input.reservationId ?? null,
      type: input.type,
      title: input.title.slice(0, 160),
      message: input.message,
      action_url: (input.actionUrl ?? "/reservations").slice(0, 255),
    },
  });
}

export async function listActorNotifications(
  actor: NotificationActor,
  limit = 30
) {
  const safeLimit = Math.min(Math.max(Math.trunc(limit) || 30, 1), 50);
  const where = buildActorWhereClause(actor);

  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: [{ created_at: "desc" }, { id: "desc" }],
      take: safeLimit,
    }),
    prisma.notification.count({
      where: {
        ...where,
        is_read: false,
      },
    }),
  ]);

  return { notifications, unreadCount };
}

export async function markNotificationAsRead(
  actor: NotificationActor,
  notificationId: number
) {
  const existing = await prisma.notification.findUnique({
    where: { id: notificationId },
  });

  if (!existing) {
    throw new AppError("Notifikasi tidak ditemukan.", 404, "NOTIFICATION_NOT_FOUND");
  }

  if (existing.recipient_role !== actor.role) {
    throw new AppError("Anda tidak berhak mengakses notifikasi ini.", 403, "FORBIDDEN");
  }

  if (
    actor.role === Role.CUSTOMER &&
    existing.recipient_user_id !== actor.userId
  ) {
    throw new AppError("Anda tidak berhak mengakses notifikasi ini.", 403, "FORBIDDEN");
  }

  if (existing.is_read) {
    return existing;
  }

  return prisma.notification.update({
    where: { id: notificationId },
    data: {
      is_read: true,
      read_at: new Date(),
    },
  });
}

export async function markAllNotificationsAsRead(actor: NotificationActor) {
  const where: Prisma.NotificationWhereInput = {
    ...buildActorWhereClause(actor),
    is_read: false,
  };

  const result = await prisma.notification.updateMany({
    where,
    data: {
      is_read: true,
      read_at: new Date(),
    },
  });

  return { updatedCount: result.count };
}

