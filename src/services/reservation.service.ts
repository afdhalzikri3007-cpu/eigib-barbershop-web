import {
  NotificationType,
  PaymentMethod,
  PaymentStatus,
  Prisma,
  ReservationSource,
  ReservationStatus,
  Role,
} from "@prisma/client";
import {
  formatDateToYmd,
  getSlotStartUtc,
  getWibNowTimeStr,
  getWibTodayDateStr,
  isWithinBookingWindow,
  parseBookingDate,
} from "@/lib/datetime";
import { AppError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { createNotificationInTx } from "./notification.service";
import { getOrInitShopSetting } from "./shop-setting.service";
import {
  generateDailyActiveSlots,
  isSlotBlockedByOwner,
  parseLockedSlots,
  resolveRequiredLockedSlots,
} from "./slot.service";

const RESCHEDULE_MIN_NOTICE_MS = 60 * 60 * 1000; // 1 jam sebelum jadwal lama

function getPaymentExpiryMinutes(): number {
  const parsed = Number(process.env.PAYMENT_EXPIRY_MINUTES ?? 60);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 60;
}

const reservationInclude = {
  service: true,
  products: {
    include: {
      product: true,
    },
  },
  payment: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
    },
  },
} satisfies Prisma.ReservationInclude;

async function restoreProductStocksInTx(
  tx: Prisma.TransactionClient,
  reservationId: number
) {
  const items = await tx.reservationProduct.findMany({
    where: { reservation_id: reservationId },
  });
  for (const item of items) {
    await tx.product.update({
      where: { id: item.product_id },
      data: { stock: { increment: item.quantity } },
    });
  }
}

/**
 * BR-02: Membatalkan otomatis reservasi PENDING yang melewati batas waktu pembayaran
 * (expires_at <= now) dan mengembalikan stok produk terkait.
 */
export async function expireOverduePendingReservations(now: Date = new Date()) {
  const overdueList = await prisma.reservation.findMany({
    where: {
      status: ReservationStatus.PENDING,
      payment: {
        is: {
          payment_status: PaymentStatus.UNPAID,
          expires_at: { lte: now },
        },
      },
    },
    select: { id: true, user_id: true, booking_code: true },
  });

  if (overdueList.length === 0) return 0;

  await prisma.$transaction(async (tx) => {
    for (const item of overdueList) {
      const updated = await tx.reservation.updateMany({
        where: {
          id: item.id,
          status: ReservationStatus.PENDING,
        },
        data: {
          status: ReservationStatus.CANCELLED,
          cancelled_reason: "Batas waktu pembayaran telah habis.",
        },
      });
      if (updated.count > 0) {
        await tx.payment.updateMany({
          where: { reservation_id: item.id, payment_status: PaymentStatus.UNPAID },
          data: {
            payment_status: PaymentStatus.REJECTED,
            rejection_reason: "Kedaluwarsa melewati batas waktu pembayaran.",
          },
        });
        await restoreProductStocksInTx(tx, item.id);
        await createNotificationInTx(tx, {
          recipientRole: Role.CUSTOMER,
          recipientUserId: item.user_id,
          reservationId: item.id,
          type: NotificationType.RESERVATION_EXPIRED,
          title: "Reservasi Kedaluwarsa",
          message: `Batas waktu pembayaran untuk ${item.booking_code} telah habis sehingga slot otomatis dilepas.`,
          actionUrl: "/reservations",
        });
      }
    }
  });

  return overdueList.length;
}

async function generateBookingCodeInTx(
  tx: Prisma.TransactionClient,
  dateStr: string
): Promise<string> {
  const compactDate = dateStr.replace(/-/g, "");
  const prefix = `EIGIB-${compactDate}-`;
  const existingToday = await tx.reservation.findMany({
    where: { booking_code: { startsWith: prefix } },
    select: { booking_code: true },
    orderBy: { id: "desc" },
    take: 1,
  });

  let nextNumber = 1;
  if (existingToday.length > 0) {
    const lastSuffix = existingToday[0].booking_code.slice(prefix.length);
    const parsed = Number(lastSuffix);
    if (Number.isFinite(parsed) && parsed >= 1) {
      nextNumber = parsed + 1;
    }
  }
  return `${prefix}${String(nextNumber).padStart(3, "0")}`;
}

async function assertSlotsFreeInTx(
  tx: Prisma.TransactionClient,
  bookingDate: Date,
  requiredSlots: string[],
  excludeReservationId?: number
) {
  const activeReservations = await tx.reservation.findMany({
    where: {
      booking_date: bookingDate,
      status: { in: [ReservationStatus.PENDING, ReservationStatus.CONFIRMED] },
      ...(excludeReservationId !== undefined ? { id: { not: excludeReservationId } } : {}),
    },
    select: { id: true, locked_slots: true },
  });

  const occupied = new Set<string>();
  for (const r of activeReservations) {
    for (const s of parseLockedSlots(r.locked_slots)) {
      occupied.add(s);
    }
  }

  for (const reqSlot of requiredSlots) {
    if (occupied.has(reqSlot)) {
      throw new AppError(
        "Slot waktu ini baru saja terisi. Silakan pilih slot jam lain yang tersedia.",
        409,
        "SLOT_ALREADY_OCCUPIED"
      );
    }
  }
}

async function prepareAddonProductsInTx(
  tx: Prisma.TransactionClient,
  items: Array<{ product_id: number; quantity: number }>
) {
  if (items.length === 0) {
    return {
      productTotal: 0,
      preparedItems: [] as Array<{
        product_id: number;
        quantity: number;
        unit_price: number;
        subtotal: number;
      }>,
    };
  }

  // Gabungkan duplikat product_id jika dikirim lebih dari sekali
  const merged = new Map<number, number>();
  for (const item of items) {
    merged.set(item.product_id, (merged.get(item.product_id) ?? 0) + item.quantity);
  }

  let productTotal = 0;
  const preparedItems: Array<{
    product_id: number;
    quantity: number;
    unit_price: number;
    subtotal: number;
  }> = [];

  for (const [productId, quantity] of merged.entries()) {
    const product = await tx.product.findUnique({ where: { id: productId } });
    if (!product || !product.is_active) {
      throw new AppError(
        `Produk dengan ID ${productId} tidak ditemukan atau tidak aktif.`,
        404,
        "PRODUCT_NOT_AVAILABLE"
      );
    }
    if (product.stock < quantity) {
      throw new AppError(
        `Stok produk '${product.name}' tidak mencukupi (tersisa ${product.stock}).`,
        409,
        "INSUFFICIENT_PRODUCT_STOCK"
      );
    }

    const updated = await tx.product.updateMany({
      where: { id: productId, stock: { gte: quantity } },
      data: { stock: { decrement: quantity } },
    });
    if (updated.count === 0) {
      throw new AppError(
        `Stok produk '${product.name}' baru saja habis.`,
        409,
        "INSUFFICIENT_PRODUCT_STOCK"
      );
    }

    const subtotal = product.price * quantity;
    productTotal += subtotal;
    preparedItems.push({
      product_id: productId,
      quantity,
      unit_price: product.price,
      subtotal,
    });
  }

  return { productTotal, preparedItems };
}

export async function getAvailableSlots(
  dateStr: string,
  serviceId?: number,
  now: Date = new Date()
) {
  await expireOverduePendingReservations(now);

  const setting = await getOrInitShopSetting();
  if (!isWithinBookingWindow(dateStr, 7, now)) {
    throw new AppError(
      "Tanggal reservasi harus antara hari ini hingga maksimal 7 hari ke depan.",
      400,
      "DATE_OUT_OF_RANGE"
    );
  }

  let durationMinutes = 60;
  if (serviceId !== undefined) {
    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service || !service.is_active) {
      throw new AppError("Layanan tidak ditemukan atau tidak aktif.", 404, "SERVICE_NOT_FOUND");
    }
    durationMinutes = service.duration_minutes;
  }

  const activeSlots = generateDailyActiveSlots(
    setting.open_time,
    setting.close_time,
    setting.break_slots
  );

  const bookingDate = parseBookingDate(dateStr);
  const existing = await prisma.reservation.findMany({
    where: {
      booking_date: bookingDate,
      status: { in: [ReservationStatus.PENDING, ReservationStatus.CONFIRMED] },
    },
    select: { locked_slots: true },
  });

  const occupiedSet = new Set<string>();
  for (const r of existing) {
    for (const s of parseLockedSlots(r.locked_slots)) {
      occupiedSet.add(s);
    }
  }

  const todayWib = getWibTodayDateStr(now);
  const nowTimeWib = getWibNowTimeStr(now);
  const isToday = dateStr === todayWib;

  const slots = activeSlots.map((slot) => {
    if (!setting.is_open) {
      return { time_slot: slot, available: false, reason: "SHOP_CLOSED" as const };
    }

    const required = resolveRequiredLockedSlots(activeSlots, slot, durationMinutes);
    const hasPassed = required.some((req) => isToday && req <= nowTimeWib);
    if (hasPassed) {
      return { time_slot: slot, available: false, reason: "PASSED" as const };
    }

    const isBlocked = required.some((req) =>
      isSlotBlockedByOwner(dateStr, req, setting.blocked_slots)
    );
    if (isBlocked) {
      return { time_slot: slot, available: false, reason: "BLOCKED" as const };
    }

    const isOccupied = required.some((req) => occupiedSet.has(req));
    if (isOccupied) {
      return { time_slot: slot, available: false, reason: "OCCUPIED" as const };
    }

    return {
      time_slot: slot,
      available: true,
      locked_slots: required,
      reason: null,
    };
  });

  return {
    date: dateStr,
    is_open: setting.is_open,
    announcement_message: setting.announcement_message,
    break_slots: setting.break_slots,
    slots,
  };
}

export async function createOnlineReservation(
  userId: number,
  input: {
    service_id: number;
    booking_date: string;
    time_slot: string;
    haircut_description?: string | null;
    payment_method: "TRANSFER" | "QRIS";
    products: Array<{ product_id: number; quantity: number }>;
  },
  now: Date = new Date()
) {
  await expireOverduePendingReservations(now);

  const setting = await getOrInitShopSetting();
  if (!setting.is_open) {
    throw new AppError(
      setting.announcement_message ||
        "Maaf, barbershop sedang tutup sementara.",
      409,
      "SHOP_CLOSED"
    );
  }

  if (!isWithinBookingWindow(input.booking_date, 7, now)) {
    throw new AppError(
      "Tanggal reservasi hanya tersedia mulai hari ini hingga H+7.",
      400,
      "DATE_OUT_OF_RANGE"
    );
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError("Akun pengguna tidak ditemukan.", 404, "USER_NOT_FOUND");
  }
  if (!user.phone || user.phone.trim() === "-" || !/^(\+62|62|0)8[1-9][0-9]{6,11}$/.test(user.phone.trim())) {
    throw new AppError(
      "Lengkapi nomor WhatsApp aktif Anda sebelum membuat reservasi.",
      400,
      "PHONE_REQUIRED"
    );
  }

  const service = await prisma.service.findUnique({
    where: { id: input.service_id },
  });
  if (!service || !service.is_active) {
    throw new AppError(
      "Layanan yang dipilih tidak tersedia.",
      404,
      "SERVICE_NOT_FOUND"
    );
  }

  const activeSlots = generateDailyActiveSlots(
    setting.open_time,
    setting.close_time,
    setting.break_slots
  );
  const requiredSlots = resolveRequiredLockedSlots(
    activeSlots,
    input.time_slot,
    service.duration_minutes
  );

  const todayWib = getWibTodayDateStr(now);
  const nowTimeWib = getWibNowTimeStr(now);
  if (
    input.booking_date === todayWib &&
    requiredSlots.some((s) => s <= nowTimeWib)
  ) {
    throw new AppError(
      "Slot waktu yang dipilih sudah lewat.",
      400,
      "SLOT_ALREADY_PASSED"
    );
  }

  if (
    requiredSlots.some((s) =>
      isSlotBlockedByOwner(input.booking_date, s, setting.blocked_slots)
    )
  ) {
    throw new AppError(
      "Slot waktu pada tanggal tersebut sedang ditutup oleh Owner.",
      409,
      "SLOT_BLOCKED"
    );
  }

  const bookingDate = parseBookingDate(input.booking_date);
  const expiryMinutes = getPaymentExpiryMinutes();

  const created = await prisma.$transaction(
    async (tx) => {
      await assertSlotsFreeInTx(tx, bookingDate, requiredSlots);
      const { productTotal, preparedItems } = await prepareAddonProductsInTx(
        tx,
        input.products
      );

      const totalAmount = service.price + productTotal;
      const bookingCode = await generateBookingCodeInTx(tx, input.booking_date);

      const reservation = await tx.reservation.create({
        data: {
          booking_code: bookingCode,
          user_id: userId,
          customer_name: user.name,
          customer_phone: user.phone,
          service_id: service.id,
          booking_date: bookingDate,
          time_slot: input.time_slot,
          locked_slots: JSON.stringify(requiredSlots),
          haircut_description: input.haircut_description ?? null,
          status: ReservationStatus.PENDING,
          source: ReservationSource.ONLINE,
          total_amount: totalAmount,
          products:
            preparedItems.length > 0
              ? {
                  create: preparedItems,
                }
              : undefined,
          payment: {
            create: {
              amount: totalAmount,
              payment_method: input.payment_method as PaymentMethod,
              payment_status: PaymentStatus.UNPAID,
              expires_at: new Date(now.getTime() + expiryMinutes * 60 * 1000),
            },
          },
        },
        include: reservationInclude,
      });

      await createNotificationInTx(tx, {
        recipientRole: Role.OWNER,
        reservationId: reservation.id,
        type: NotificationType.NEW_BOOKING,
        title: "Booking Baru Masuk",
        message: `${user.name} memesan ${service.name} pada ${input.booking_date} pukul ${input.time_slot} WIB (${bookingCode}) via ${input.payment_method}. Menunggu bukti pembayaran.`,
        actionUrl: `/admin?tab=reservations&code=${encodeURIComponent(bookingCode)}`,
      });

      return reservation;
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
  );

  return created;
}

export async function uploadPaymentProof(
  userId: number,
  reservationId: number,
  proofImageUrl: string,
  now: Date = new Date()
) {
  await expireOverduePendingReservations(now);

  const reservation = await prisma.reservation.findUnique({
    where: { id: reservationId },
    include: { payment: true },
  });

  if (!reservation) {
    throw new AppError("Reservasi tidak ditemukan.", 404, "RESERVATION_NOT_FOUND");
  }
  if (reservation.user_id !== userId) {
    throw new AppError("Anda tidak berhak mengakses reservasi ini.", 403, "FORBIDDEN");
  }
  if (reservation.status !== ReservationStatus.PENDING || !reservation.payment) {
    throw new AppError(
      "Bukti pembayaran hanya dapat diunggah untuk reservasi berstatus PENDING.",
      400,
      "INVALID_RESERVATION_STATUS"
    );
  }
  if (reservation.payment.payment_method === PaymentMethod.CASH) {
    throw new AppError(
      "Metode Bayar di Tempat tidak memerlukan unggahan bukti transfer.",
      400,
      "CASH_NO_PROOF_NEEDED"
    );
  }
  if (
    reservation.payment.expires_at &&
    reservation.payment.expires_at.getTime() <= now.getTime()
  ) {
    throw new AppError(
      "Batas waktu pembayaran sudah berakhir.",
      410,
      "PAYMENT_EXPIRED"
    );
  }

  const paymentMethod = reservation.payment.payment_method;

  return prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { reservation_id: reservationId },
      data: {
        proof_image_url: proofImageUrl,
        payment_status: PaymentStatus.WAITING_APPROVAL,
        rejection_reason: null,
        expires_at: null,
      },
    });

    await createNotificationInTx(tx, {
      recipientRole: Role.OWNER,
      reservationId: reservation.id,
      type: NotificationType.PAYMENT_UPLOADED,
      title: "Bukti Pembayaran Diunggah",
      message: `${reservation.customer_name} mengunggah bukti ${paymentMethod} untuk ${reservation.booking_code}. Silakan verifikasi.`,
      actionUrl: `/admin?tab=reservations&code=${encodeURIComponent(reservation.booking_code)}`,
    });

    return tx.reservation.findUniqueOrThrow({
      where: { id: reservationId },
      include: reservationInclude,
    });
  });
}

export async function rescheduleCustomerReservation(
  userId: number,
  reservationId: number,
  input: { booking_date: string; time_slot: string },
  now: Date = new Date()
) {
  await expireOverduePendingReservations(now);

  const reservation = await prisma.reservation.findUnique({
    where: { id: reservationId },
    include: {
      service: true,
      products: { include: { product: true } },
    },
  });

  if (!reservation) {
    throw new AppError("Reservasi tidak ditemukan.", 404, "RESERVATION_NOT_FOUND");
  }
  if (reservation.user_id !== userId) {
    throw new AppError("Anda tidak berhak mengubah reservasi ini.", 403, "FORBIDDEN");
  }
  if (
    reservation.status !== ReservationStatus.PENDING &&
    reservation.status !== ReservationStatus.CONFIRMED &&
    reservation.status !== ReservationStatus.NO_SHOW
  ) {
    throw new AppError(
      "Hanya reservasi aktif (PENDING/CONFIRMED) atau NO_SHOW yang dapat dijadwal ulang.",
      400,
      "INVALID_RESERVATION_STATUS"
    );
  }

  // Batas 1 jam sebelum jadwal lama dimulai (dikecualikan untuk NO_SHOW yang diberi kesempatan reschedule)
  const oldDateStr = formatDateToYmd(reservation.booking_date);
  const oldStartUtc = getSlotStartUtc(oldDateStr, reservation.time_slot);
  if (
    reservation.status !== ReservationStatus.NO_SHOW &&
    oldStartUtc.getTime() - now.getTime() < RESCHEDULE_MIN_NOTICE_MS
  ) {
    throw new AppError(
      "Jadwal hanya dapat diubah minimal 1 jam sebelum waktu kedatangan.",
      400,
      "RESCHEDULE_WINDOW_CLOSED"
    );
  }

  const setting = await getOrInitShopSetting();
  if (!setting.is_open) {
    throw new AppError(
      setting.announcement_message ||
        "Maaf, barbershop sedang tutup sementara.",
      409,
      "SHOP_CLOSED"
    );
  }

  if (!isWithinBookingWindow(input.booking_date, 7, now)) {
    throw new AppError(
      "Tanggal baru harus antara hari ini hingga H+7.",
      400,
      "DATE_OUT_OF_RANGE"
    );
  }

  const activeSlots = generateDailyActiveSlots(
    setting.open_time,
    setting.close_time,
    setting.break_slots
  );
  const newRequiredSlots = resolveRequiredLockedSlots(
    activeSlots,
    input.time_slot,
    reservation.service.duration_minutes
  );

  const todayWib = getWibTodayDateStr(now);
  const nowTimeWib = getWibNowTimeStr(now);
  if (
    input.booking_date === todayWib &&
    newRequiredSlots.some((s) => s <= nowTimeWib)
  ) {
    throw new AppError(
      "Slot waktu tujuan sudah lewat.",
      400,
      "SLOT_ALREADY_PASSED"
    );
  }

  if (
    newRequiredSlots.some((s) =>
      isSlotBlockedByOwner(input.booking_date, s, setting.blocked_slots)
    )
  ) {
    throw new AppError(
      "Slot waktu tujuan sedang ditutup oleh Owner.",
      409,
      "SLOT_BLOCKED"
    );
  }

  const newBookingDate = parseBookingDate(input.booking_date);
  const isNoShowRecovery = reservation.status === ReservationStatus.NO_SHOW;
  return prisma.$transaction(
    async (tx) => {
      await assertSlotsFreeInTx(tx, newBookingDate, newRequiredSlots, reservationId);

      // Jika memulihkan reservasi NO_SHOW yang sebelumnya mengembalikan stok produk, kunci kembali stok produknya
      if (isNoShowRecovery && reservation.products.length > 0) {
        for (const item of reservation.products) {
          const freshProduct = await tx.product.findUnique({
            where: { id: item.product_id },
          });
          if (!freshProduct || !freshProduct.is_active || freshProduct.stock < item.quantity) {
            throw new AppError(
              `Stok produk '${item.product.name}' tidak mencukupi untuk menjadwalkan ulang pesanan ini. Silakan hubungi Owner.`,
              409,
              "INSUFFICIENT_PRODUCT_STOCK"
            );
          }
          await tx.product.update({
            where: { id: item.product_id },
            data: { stock: { decrement: item.quantity } },
          });
        }
      }

      const updated = await tx.reservation.update({
        where: { id: reservationId },
        data: {
          booking_date: newBookingDate,
          time_slot: input.time_slot,
          locked_slots: JSON.stringify(newRequiredSlots),
          ...(isNoShowRecovery
            ? {
                status: ReservationStatus.CONFIRMED,
                cancelled_reason: null,
              }
            : {}),
        },
        include: reservationInclude,
      });

      await createNotificationInTx(tx, {
        recipientRole: Role.OWNER,
        reservationId: updated.id,
        type: NotificationType.BOOKING_RESCHEDULED,
        title: isNoShowRecovery
          ? "Pelanggan No-Show Menjadwalkan Ulang"
          : "Pelanggan Ubah Jadwal",
        message: `${reservation.customer_name} (${reservation.booking_code}) memindahkan jadwal dari ${oldDateStr} ${reservation.time_slot} WIB ke ${input.booking_date} ${input.time_slot} WIB.`,
        actionUrl: `/admin?tab=reservations&code=${encodeURIComponent(reservation.booking_code)}`,
      });

      return updated;
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
  );
}

export async function createWalkInReservation(
  input: {
    customer_name: string;
    customer_phone: string;
    service_id: number;
    booking_date: string;
    time_slot: string;
    haircut_description?: string | null;
    products: Array<{ product_id: number; quantity: number }>;
  },
  now: Date = new Date()
) {
  await expireOverduePendingReservations(now);

  const setting = await getOrInitShopSetting();
  const service = await prisma.service.findUnique({
    where: { id: input.service_id },
  });
  if (!service || !service.is_active) {
    throw new AppError("Layanan tidak ditemukan atau tidak aktif.", 404, "SERVICE_NOT_FOUND");
  }

  const activeSlots = generateDailyActiveSlots(
    setting.open_time,
    setting.close_time,
    setting.break_slots
  );
  const requiredSlots = resolveRequiredLockedSlots(
    activeSlots,
    input.time_slot,
    service.duration_minutes
  );

  const bookingDate = parseBookingDate(input.booking_date);
  return prisma.$transaction(
    async (tx) => {
      await assertSlotsFreeInTx(tx, bookingDate, requiredSlots);
      const { productTotal, preparedItems } = await prepareAddonProductsInTx(
        tx,
        input.products
      );

      const totalAmount = service.price + productTotal;
      const bookingCode = await generateBookingCodeInTx(tx, input.booking_date);

      return tx.reservation.create({
        data: {
          booking_code: bookingCode,
          user_id: null,
          customer_name: input.customer_name,
          customer_phone: input.customer_phone,
          service_id: service.id,
          booking_date: bookingDate,
          time_slot: input.time_slot,
          locked_slots: JSON.stringify(requiredSlots),
          haircut_description: input.haircut_description ?? null,
          status: ReservationStatus.CONFIRMED,
          source: ReservationSource.WALK_IN,
          total_amount: totalAmount,
          products:
            preparedItems.length > 0
              ? {
                  create: preparedItems,
                }
              : undefined,
          payment: {
            create: {
              amount: totalAmount,
              payment_method: PaymentMethod.CASH,
              payment_status: PaymentStatus.UNPAID,
            },
          },
        },
        include: reservationInclude,
      });
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
  );
}

export async function verifyPaymentByOwner(
  reservationId: number,
  input: { action: "APPROVE" | "REJECT"; rejection_reason?: string },
  now: Date = new Date()
) {
  const reservation = await prisma.reservation.findUnique({
    where: { id: reservationId },
    include: { payment: true, service: true },
  });

  if (!reservation || !reservation.payment) {
    throw new AppError("Data reservasi/pembayaran tidak ditemukan.", 404, "RESERVATION_NOT_FOUND");
  }
  if (reservation.status === ReservationStatus.CANCELLED || reservation.status === ReservationStatus.COMPLETED) {
    throw new AppError(
      "Reservasi yang sudah selesai atau dibatalkan tidak dapat diverifikasi ulang.",
      400,
      "INVALID_RESERVATION_STATUS"
    );
  }

  return prisma.$transaction(async (tx) => {
    if (input.action === "APPROVE") {
      await tx.payment.update({
        where: { reservation_id: reservationId },
        data: {
          payment_status: PaymentStatus.PAID,
          paid_at: now,
          expires_at: null,
        },
      });
      const confirmed = await tx.reservation.update({
        where: { id: reservationId },
        data: { status: ReservationStatus.CONFIRMED },
        include: reservationInclude,
      });

      await createNotificationInTx(tx, {
        recipientRole: Role.CUSTOMER,
        recipientUserId: reservation.user_id,
        reservationId: reservation.id,
        type: NotificationType.RESERVATION_APPROVED,
        title: "Reservasi Disetujui",
        message: `Pembayaran ${reservation.booking_code} (${reservation.service.name}) telah disetujui. Kursi Anda siap pada ${formatDateToYmd(reservation.booking_date)} pukul ${reservation.time_slot} WIB.`,
        actionUrl: "/reservations",
      });

      return confirmed;
    }

    // REJECT: tahan reservasi tetap PENDING agar user dapat upload ulang bukti dalam 15 menit
    const reuploadExpiresAt = new Date(now.getTime() + 15 * 60 * 1000);
    const reasonText =
      input.rejection_reason ??
      "Bukti pembayaran ditolak. Silakan unggah ulang bukti yang valid.";

    await tx.payment.update({
      where: { reservation_id: reservationId },
      data: {
        payment_status: PaymentStatus.REJECTED,
        rejection_reason: reasonText,
        expires_at: reuploadExpiresAt,
      },
    });

    await createNotificationInTx(tx, {
      recipientRole: Role.CUSTOMER,
      recipientUserId: reservation.user_id,
      reservationId: reservation.id,
      type: NotificationType.PAYMENT_REJECTED,
      title: "Bukti Pembayaran Ditolak",
      message: `Bukti bayar ${reservation.booking_code} ditolak (${reasonText}). Silakan unggah ulang bukti yang valid dalam 15 menit.`,
      actionUrl: "/reservations",
    });

    return tx.reservation.findUniqueOrThrow({
      where: { id: reservationId },
      include: reservationInclude,
    });
  });
}

export async function completeReservationByOwner(
  reservationId: number,
  paymentMethodOverride?: "TRANSFER" | "QRIS" | "CASH",
  now: Date = new Date()
) {
  const reservation = await prisma.reservation.findUnique({
    where: { id: reservationId },
    include: { payment: true, service: true },
  });

  if (!reservation || !reservation.payment) {
    throw new AppError("Reservasi tidak ditemukan.", 404, "RESERVATION_NOT_FOUND");
  }
  if (reservation.status !== ReservationStatus.CONFIRMED) {
    throw new AppError(
      "Hanya reservasi berstatus CONFIRMED yang dapat diselesaikan.",
      400,
      "INVALID_RESERVATION_STATUS"
    );
  }

  return prisma.$transaction(async (tx) => {
    if (reservation.payment && reservation.payment.payment_status !== PaymentStatus.PAID) {
      await tx.payment.update({
        where: { reservation_id: reservationId },
        data: {
          payment_status: PaymentStatus.PAID,
          paid_at: now,
          ...(paymentMethodOverride
            ? { payment_method: paymentMethodOverride as PaymentMethod }
            : {}),
        },
      });
    }

    const completed = await tx.reservation.update({
      where: { id: reservationId },
      data: { status: ReservationStatus.COMPLETED },
      include: reservationInclude,
    });

    await createNotificationInTx(tx, {
      recipientRole: Role.CUSTOMER,
      recipientUserId: reservation.user_id,
      reservationId: reservation.id,
      type: NotificationType.RESERVATION_COMPLETED,
      title: "Potongan Selesai",
      message: `Reservasi ${reservation.booking_code} (${reservation.service.name}) telah selesai. Terima kasih telah berkunjung ke Eigib Barbershop!`,
      actionUrl: "/reservations",
    });

    return completed;
  });
}

export async function cancelCustomerReservation(
  userId: number,
  reservationId: number,
  reason = "Dibatalkan oleh pelanggan.",
  now: Date = new Date()
) {
  await expireOverduePendingReservations(now);

  const normalizedReason =
    reason.trim().length > 0 ? reason.trim() : "Dibatalkan oleh pelanggan.";

  const reservation = await prisma.reservation.findUnique({
    where: { id: reservationId },
    include: { payment: true },
  });

  if (!reservation) {
    throw new AppError("Reservasi tidak ditemukan.", 404, "RESERVATION_NOT_FOUND");
  }
  if (reservation.user_id !== userId) {
    throw new AppError(
      "Anda tidak berhak membatalkan reservasi ini.",
      403,
      "FORBIDDEN"
    );
  }
  if (
    reservation.status !== ReservationStatus.PENDING &&
    reservation.status !== ReservationStatus.CONFIRMED
  ) {
    throw new AppError(
      "Hanya reservasi aktif (PENDING/CONFIRMED) yang dapat dibatalkan.",
      400,
      "INVALID_RESERVATION_STATUS"
    );
  }

  const bookingDateStr = formatDateToYmd(reservation.booking_date);
  const slotStartUtc = getSlotStartUtc(bookingDateStr, reservation.time_slot);
  const msUntilSlot = slotStartUtc.getTime() - now.getTime();

  if (msUntilSlot <= 0) {
    throw new AppError(
      "Sesi reservasi sudah dimulai atau telah lewat.",
      400,
      "CANCEL_WINDOW_CLOSED"
    );
  }

  if (
    reservation.status === ReservationStatus.CONFIRMED &&
    msUntilSlot < RESCHEDULE_MIN_NOTICE_MS
  ) {
    throw new AppError(
      "Reservasi terkonfirmasi hanya dapat dibatalkan minimal 1 jam sebelum waktu kedatangan. Hubungi Owner via WhatsApp jika mendadak.",
      400,
      "CANCEL_WINDOW_CLOSED"
    );
  }

  return prisma.$transaction(
    async (tx) => {
      const fresh = await tx.reservation.findUnique({
        where: { id: reservationId },
        include: { payment: true },
      });
      if (
        !fresh ||
        (fresh.status !== ReservationStatus.PENDING &&
          fresh.status !== ReservationStatus.CONFIRMED)
      ) {
        throw new AppError(
          "Reservasi sudah selesai atau sudah dibatalkan.",
          400,
          "INVALID_RESERVATION_STATUS"
        );
      }

      await restoreProductStocksInTx(tx, reservationId);
      if (fresh.payment && fresh.payment.payment_status !== PaymentStatus.PAID) {
        await tx.payment.update({
          where: { reservation_id: reservationId },
          data: {
            payment_status: PaymentStatus.REJECTED,
            rejection_reason: normalizedReason,
            expires_at: null,
          },
        });
      }

      const cancelled = await tx.reservation.update({
        where: { id: reservationId },
        data: {
          status: ReservationStatus.CANCELLED,
          cancelled_reason: normalizedReason,
        },
        include: reservationInclude,
      });

      await createNotificationInTx(tx, {
        recipientRole: Role.OWNER,
        reservationId: cancelled.id,
        type: NotificationType.RESERVATION_CANCELLED,
        title: "Reservasi Dibatalkan Pelanggan",
        message: `${fresh.customer_name} (${fresh.booking_code}) membatalkan reservasi ${bookingDateStr} pukul ${fresh.time_slot} WIB: ${normalizedReason}`,
        actionUrl: `/admin?tab=reservations&code=${encodeURIComponent(fresh.booking_code)}`,
      });

      return cancelled;
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
  );
}

export async function cancelReservationByOwner(
  reservationId: number,
  reason = "Dibatalkan oleh Owner."
) {
  const reservation = await prisma.reservation.findUnique({
    where: { id: reservationId },
    include: { payment: true },
  });

  if (!reservation) {
    throw new AppError("Reservasi tidak ditemukan.", 404, "RESERVATION_NOT_FOUND");
  }
  if (
    reservation.status === ReservationStatus.COMPLETED ||
    reservation.status === ReservationStatus.CANCELLED
  ) {
    throw new AppError(
      "Reservasi sudah selesai atau sudah dibatalkan.",
      400,
      "INVALID_RESERVATION_STATUS"
    );
  }

  return prisma.$transaction(async (tx) => {
    await restoreProductStocksInTx(tx, reservationId);
    if (reservation.payment && reservation.payment.payment_status !== PaymentStatus.PAID) {
      await tx.payment.update({
        where: { reservation_id: reservationId },
        data: {
          payment_status: PaymentStatus.REJECTED,
          rejection_reason: reason,
          expires_at: null,
        },
      });
    }
    const cancelled = await tx.reservation.update({
      where: { id: reservationId },
      data: {
        status: ReservationStatus.CANCELLED,
        cancelled_reason: reason,
      },
      include: reservationInclude,
    });

    await createNotificationInTx(tx, {
      recipientRole: Role.CUSTOMER,
      recipientUserId: reservation.user_id,
      reservationId: reservation.id,
      type: NotificationType.RESERVATION_CANCELLED,
      title: "Reservasi Dibatalkan",
      message: `Reservasi ${reservation.booking_code} dibatalkan oleh Owner: ${reason}`,
      actionUrl: "/reservations",
    });

    return cancelled;
  });
}

export async function markReservationNoShowByOwner(
  reservationId: number,
  reason = "Pelanggan tidak hadir (No-Show). Kursi dibuka kembali untuk walk-in/pelanggan lain, pembayaran tetap aman dan dapat dijadwalkan ulang."
) {
  const reservation = await prisma.reservation.findUnique({
    where: { id: reservationId },
    include: { payment: true, service: true },
  });

  if (!reservation) {
    throw new AppError("Reservasi tidak ditemukan.", 404, "RESERVATION_NOT_FOUND");
  }
  if (reservation.status !== ReservationStatus.CONFIRMED) {
    throw new AppError(
      "Hanya reservasi berstatus CONFIRMED yang dapat ditandai No-Show.",
      400,
      "INVALID_RESERVATION_STATUS"
    );
  }

  const normalizedReason =
    reason.trim().length > 0
      ? reason.trim()
      : "Pelanggan tidak hadir (No-Show). Kursi dibuka kembali untuk walk-in/pelanggan lain, pembayaran tetap aman dan dapat dijadwalkan ulang.";

  return prisma.$transaction(async (tx) => {
    await restoreProductStocksInTx(tx, reservationId);

    const noShow = await tx.reservation.update({
      where: { id: reservationId },
      data: {
        status: ReservationStatus.NO_SHOW,
        cancelled_reason: normalizedReason,
      },
      include: reservationInclude,
    });

    await createNotificationInTx(tx, {
      recipientRole: Role.CUSTOMER,
      recipientUserId: reservation.user_id,
      reservationId: reservation.id,
      type: NotificationType.RESERVATION_NO_SHOW,
      title: "Tidak Hadir (No-Show) — Jadwal Bisa Diubah",
      message: `Reservasi ${reservation.booking_code} (${reservation.service.name}) ditandai No-Show agar slot dapat diisi pelanggan lain. Pembayaran Anda tidak hangus — silakan ubah jadwal melalui halaman Tiket Saya.`,
      actionUrl: "/reservations",
    });

    return noShow;
  });
}

export async function listCustomerReservations(userId: number) {
  await expireOverduePendingReservations();
  return prisma.reservation.findMany({
    where: { user_id: userId },
    include: reservationInclude,
    orderBy: [{ booking_date: "desc" }, { time_slot: "desc" }],
  });
}

export async function getReservationByCodeForActor(
  bookingCode: string,
  actor: { userId: number; role: "CUSTOMER" | "OWNER" }
) {
  await expireOverduePendingReservations();
  const reservation = await prisma.reservation.findUnique({
    where: { booking_code: bookingCode },
    include: reservationInclude,
  });

  if (!reservation) {
    throw new AppError("Kode booking tidak ditemukan.", 404, "RESERVATION_NOT_FOUND");
  }
  if (actor.role !== "OWNER" && reservation.user_id !== actor.userId) {
    throw new AppError("Anda tidak berhak melihat tiket ini.", 403, "FORBIDDEN");
  }
  return reservation;
}

export async function listAdminReservations(filters: {
  status?: ReservationStatus;
  date?: string;
}) {
  await expireOverduePendingReservations();
  return prisma.reservation.findMany({
    where: {
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.date ? { booking_date: parseBookingDate(filters.date) } : {}),
    },
    include: reservationInclude,
    orderBy: [{ booking_date: "desc" }, { time_slot: "asc" }],
  });
}
