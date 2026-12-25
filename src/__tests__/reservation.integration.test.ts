import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import {
  authenticateUser,
  findOrCreateGoogleUser,
  registerCustomer,
  updateUserProfile,
} from "@/services/auth.service";
import { getRevenueReport } from "@/services/report.service";
import {
  listActorNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/services/notification.service";
import {
  cancelCustomerReservation,
  cancelReservationByOwner,
  completeReservationByOwner,
  createOnlineReservation,
  createWalkInReservation,
  expireOverduePendingReservations,
  getAvailableSlots,
  markReservationNoShowByOwner,
  rescheduleCustomerReservation,
  uploadPaymentProof,
  verifyPaymentByOwner,
} from "@/services/reservation.service";
import { createOnlineReservationSchema } from "@/validators/reservation";

describe("Integrasi Backend & MySQL: Auth, Booking, Anti-Bentrok, Reschedule, Pembayaran, Walk-In, & Laporan", () => {
  const testEmail = `test_cust_${Date.now()}@example.com`;
  const testDate = "2026-12-03"; // H+3 dari 2026-11-30
  const fixedNow = new Date("2026-11-30T02:00:00.000Z"); // 09:00 WIB

  let customerId: number;
  let haircutServiceId: number;
  let smoothingServiceId: number;
  let productId: number;
  let initialProductStock: number;
  const createdReservationIds: number[] = [];

  beforeAll(async () => {
    const haircut = await prisma.service.findFirstOrThrow({
      where: { duration_minutes: 60, is_active: true },
      orderBy: { id: "asc" },
    });
    const smoothing = await prisma.service.findFirstOrThrow({
      where: { duration_minutes: 120, is_active: true },
      orderBy: { id: "asc" },
    });
    const product = await prisma.product.findFirstOrThrow({
      where: { is_active: true, stock: { gte: 2 } },
      orderBy: { id: "asc" },
    });

    haircutServiceId = haircut.id;
    smoothingServiceId = smoothing.id;
    productId = product.id;
    initialProductStock = product.stock;
  });

  afterAll(async () => {
    if (createdReservationIds.length > 0) {
      await prisma.reservation.deleteMany({
        where: { id: { in: createdReservationIds } },
      });
    }
    if (customerId) {
      await prisma.user.deleteMany({ where: { id: customerId } });
    }
    if (productId) {
      await prisma.product.update({
        where: { id: productId },
        data: { stock: initialProductStock },
      });
    }
    await prisma.$disconnect();
  });

  it("1. Registrasi pelanggan dan autentikasi (pelanggan & owner)", async () => {
    const user = await registerCustomer({
      name: "Pelanggan Uji",
      email: testEmail,
      phone: "081234567899",
      password: "PasswordAman123!",
    });
    customerId = user.id;
    expect(user.role).toBe("CUSTOMER");

    await expect(
      registerCustomer({
        name: "Duplikat",
        email: testEmail,
        phone: "081234567890",
        password: "PasswordAman123!",
      })
    ).rejects.toMatchObject({ code: "EMAIL_ALREADY_EXISTS" });

    const loggedCustomer = await authenticateUser({
      identifier: testEmail,
      password: "PasswordAman123!",
    });
    expect(loggedCustomer.id).toBe(customerId);

    const loggedOwner = await authenticateUser({
      identifier: "owner",
      password: "OwnerEigib2026!",
    });
    expect(loggedOwner.role).toBe("OWNER");
  });

  it("2. Booking online 2-jam melintasi istirahat Zuhur + add-on produk + anti double-booking", async () => {
    const res1 = await createOnlineReservation(
      customerId,
      {
        service_id: smoothingServiceId,
        booking_date: testDate,
        time_slot: "11:00",
        haircut_description: "Lurus natural",
        payment_method: "TRANSFER",
        products: [{ product_id: productId, quantity: 1 }],
      },
      fixedNow
    );
    createdReservationIds.push(res1.id);

    expect(res1.status).toBe("PENDING");
    expect(res1.booking_code).toMatch(/^EIGIB-20261203-\d{3}$/);
    expect(JSON.parse(res1.locked_slots)).toEqual(["11:00", "13:00"]);

    // Cek stok produk langsung berkurang 1
    const updatedProduct = await prisma.product.findUniqueOrThrow({
      where: { id: productId },
    });
    expect(updatedProduct.stock).toBe(initialProductStock - 1);

    // Cek slot 13:00 terdeteksi OCCUPIED dan tidak bisa dipesan orang lain
    const availability = await getAvailableSlots(testDate, haircutServiceId, fixedNow);
    const slot13 = availability.slots.find((s) => s.time_slot === "13:00");
    expect(slot13?.available).toBe(false);

    await expect(
      createOnlineReservation(
        customerId,
        {
          service_id: haircutServiceId,
          booking_date: testDate,
          time_slot: "13:00",
          payment_method: "QRIS",
          products: [],
        },
        fixedNow
      )
    ).rejects.toMatchObject({ code: "SLOT_ALREADY_OCCUPIED" });
  });

  it("3. Upload bukti bayar & verifikasi ditolak mempertahankan PENDING agar user bisa upload ulang", async () => {
    const resId = createdReservationIds[0];
    const afterProof = await uploadPaymentProof(
      customerId,
      resId,
      "/api/uploads/payments/test-proof.jpg",
      fixedNow
    );
    expect(afterProof.payment?.payment_status).toBe("WAITING_APPROVAL");

    const rejected = await verifyPaymentByOwner(
      resId,
      { action: "REJECT", rejection_reason: "Nominal transfer tidak sesuai" },
      fixedNow
    );
    expect(rejected.status).toBe("PENDING");
    expect(rejected.payment?.payment_status).toBe("REJECTED");
    expect(rejected.payment?.rejection_reason).toBe("Nominal transfer tidak sesuai");
    expect(rejected.payment?.expires_at).not.toBeNull();

    // Stok tetap tertahan selama PENDING menunggu upload ulang
    const reservedProduct = await prisma.product.findUniqueOrThrow({
      where: { id: productId },
    });
    expect(reservedProduct.stock).toBe(initialProductStock - 1);

    // User upload ulang bukti pembayaran pada reservasi yang sama
    const reuploaded = await uploadPaymentProof(
      customerId,
      resId,
      "/api/uploads/payments/test-proof-valid.jpg",
      new Date(fixedNow.getTime() + 2 * 60 * 1000)
    );
    expect(reuploaded.status).toBe("PENDING");
    expect(reuploaded.payment?.payment_status).toBe("WAITING_APPROVAL");
    expect(reuploaded.payment?.rejection_reason).toBeNull();

    // Cleanup: batalkan reservasi test 3 agar stok kembali ke initialProductStock untuk test berikutnya
    await cancelReservationByOwner(resId, "Cleanup test 3");
  });

  it("4. Booking online hanya menerima TRANSFER / QRIS (CASH ditolak schema)", async () => {
    const cashAttempt = createOnlineReservationSchema.safeParse({
      service_id: haircutServiceId,
      booking_date: testDate,
      time_slot: "10:00",
      payment_method: "CASH",
      products: [],
    });
    expect(cashAttempt.success).toBe(false);

    const onlineRes = await createOnlineReservation(
      customerId,
      {
        service_id: haircutServiceId,
        booking_date: testDate,
        time_slot: "10:00",
        payment_method: "QRIS",
        products: [{ product_id: productId, quantity: 1 }],
      },
      fixedNow
    );
    createdReservationIds.push(onlineRes.id);
    expect(onlineRes.status).toBe("PENDING");
    expect(onlineRes.payment?.payment_method).toBe("QRIS");
    expect(onlineRes.payment?.expires_at).not.toBeNull();
  });

  it("5. Reschedule & pembatalan mandiri oleh pelanggan memulihkan stok & slot", async () => {
    const activeResId = createdReservationIds[createdReservationIds.length - 1];

    // Selesaikan upload & verifikasi agar status CONFIRMED (expires_at = null)
    await uploadPaymentProof(
      customerId,
      activeResId,
      "/api/uploads/payments/test-proof-reschedule.jpg",
      fixedNow
    );
    await verifyPaymentByOwner(activeResId, { action: "APPROVE" }, fixedNow);

    // Gagal reschedule & cancel jika kurang dari 1 jam sebelum 10:00 WIB pada 2026-12-03 (09:30 WIB = 02:30 UTC)
    const tooLateNow = new Date("2026-12-03T02:30:00.000Z");
    await expect(
      rescheduleCustomerReservation(
        customerId,
        activeResId,
        { booking_date: testDate, time_slot: "16:00" },
        tooLateNow
      )
    ).rejects.toMatchObject({ code: "RESCHEDULE_WINDOW_CLOSED" });

    await expect(
      cancelCustomerReservation(customerId, activeResId, "Mendadak", tooLateNow)
    ).rejects.toMatchObject({ code: "CANCEL_WINDOW_CLOSED" });

    // Berhasil reschedule jika masih >= 1 jam sebelum jadwal (misal 08:30 WIB = 01:30 UTC)
    const validNow = new Date("2026-12-03T01:30:00.000Z");
    const rescheduled = await rescheduleCustomerReservation(
      customerId,
      activeResId,
      { booking_date: testDate, time_slot: "16:00" },
      validNow
    );
    expect(rescheduled.time_slot).toBe("16:00");

    // Tolak pembatalan jika dilakukan oleh akun lain
    await expect(
      cancelCustomerReservation(customerId + 99999, activeResId, "Bukan pemilik", validNow)
    ).rejects.toMatchObject({ code: "FORBIDDEN" });

    // Pelanggan membatalkan sendiri reservasi CONFIRMED >= 1 jam sebelum slot baru (16:00 WIB)
    const cancelled = await cancelCustomerReservation(
      customerId,
      activeResId,
      "Berhalangan hadir",
      validNow
    );
    expect(cancelled.status).toBe("CANCELLED");
    expect(cancelled.cancelled_reason).toBe("Berhalangan hadir");

    // Stok produk kembali & slot 16:00 terbuka lagi
    const productAfterCancel = await prisma.product.findUniqueOrThrow({
      where: { id: productId },
    });
    expect(productAfterCancel.stock).toBe(initialProductStock);

    const slotsAfterCancel = await getAvailableSlots(testDate, haircutServiceId, validNow);
    expect(slotsAfterCancel.slots.find((s) => s.time_slot === "16:00")?.available).toBe(true);
  });

  it("6. Auto-cancel kedaluwarsa 60 menit (BR-02) membebaskan slot & mengembalikan stok", async () => {
    const pendingRes = await createOnlineReservation(
      customerId,
      {
        service_id: haircutServiceId,
        booking_date: testDate,
        time_slot: "19:00",
        payment_method: "TRANSFER",
        products: [{ product_id: productId, quantity: 1 }],
      },
      fixedNow
    );
    createdReservationIds.push(pendingRes.id);

    const after65Min = new Date(fixedNow.getTime() + 65 * 60 * 1000);
    const expiredCount = await expireOverduePendingReservations(after65Min);
    expect(expiredCount).toBeGreaterThanOrEqual(1);

    const reloaded = await prisma.reservation.findUniqueOrThrow({
      where: { id: pendingRes.id },
      include: { payment: true },
    });
    expect(reloaded.status).toBe("CANCELLED");
    expect(reloaded.payment?.payment_status).toBe("REJECTED");

    const productAfter = await prisma.product.findUniqueOrThrow({
      where: { id: productId },
    });
    expect(productAfter.stock).toBe(initialProductStock);
  });

  it("7. Entri Walk-In, selesaikan order, dan agregasi laporan omzet", async () => {
    const walkIn = await createWalkInReservation(
      {
        customer_name: "Tamu Walk-In",
        customer_phone: "089988776655",
        service_id: haircutServiceId,
        booking_date: testDate,
        time_slot: "20:00",
        products: [{ product_id: productId, quantity: 1 }],
      },
      fixedNow
    );
    createdReservationIds.push(walkIn.id);
    expect(walkIn.source).toBe("WALK_IN");
    expect(walkIn.status).toBe("CONFIRMED");

    const completed = await completeReservationByOwner(walkIn.id, "CASH", fixedNow);
    expect(completed.status).toBe("COMPLETED");
    expect(completed.payment?.payment_status).toBe("PAID");

    const report = await getRevenueReport({
      start_date: testDate,
      end_date: testDate,
    });
    expect(report.total_completed_reservations).toBeGreaterThanOrEqual(1);
    expect(report.service_revenue).toBeGreaterThan(0);
    expect(report.product_revenue).toBeGreaterThan(0);
  });

  it("8. Notifikasi dua arah (Customer <-> Owner), anti-spam walk-in, dan isolasi kepemilikan", async () => {
    // Pastikan customer kedua dibuat untuk uji isolasi antar-customer
    const otherUser = await registerCustomer({
      name: "Pelanggan Lain",
      email: `test_other_${Date.now()}@example.com`,
      phone: "081299988877",
      password: "PasswordAman123!",
    });

    try {
      const bookingDate = "2026-12-04";
      const created = await createOnlineReservation(
        customerId,
        {
          service_id: haircutServiceId,
          booking_date: bookingDate,
          time_slot: "11:00",
          payment_method: "QRIS",
          products: [],
        },
        fixedNow
      );
      createdReservationIds.push(created.id);

      // 1) Owner menerima NEW_BOOKING
      const ownerNotifs1 = await listActorNotifications({
        userId: 1,
        role: "OWNER",
      });
      const newBookingNotif = ownerNotifs1.notifications.find(
        (n) => n.reservation_id === created.id && n.type === "NEW_BOOKING"
      );
      expect(newBookingNotif).toBeDefined();

      // 2) Customer upload bukti bayar -> Owner menerima PAYMENT_UPLOADED
      await uploadPaymentProof(customerId, created.id, "/api/uploads/payments/dummy.jpg", fixedNow);
      const ownerNotifs2 = await listActorNotifications({
        userId: 1,
        role: "OWNER",
      });
      const uploadNotif = ownerNotifs2.notifications.find(
        (n) => n.reservation_id === created.id && n.type === "PAYMENT_UPLOADED"
      );
      expect(uploadNotif).toBeDefined();

      // 3) Owner menyetujui -> Customer menerima RESERVATION_APPROVED
      await verifyPaymentByOwner(created.id, { action: "APPROVE" }, fixedNow);
      const custNotifs = await listActorNotifications({
        userId: customerId,
        role: "CUSTOMER",
      });
      const approvedNotif = custNotifs.notifications.find(
        (n) => n.reservation_id === created.id && n.type === "RESERVATION_APPROVED"
      );
      expect(approvedNotif).toBeDefined();
      expect(approvedNotif?.recipient_user_id).toBe(customerId);
      expect(custNotifs.unreadCount).toBeGreaterThanOrEqual(1);

      // 4) Isolasi keamanan: customer lain & customer pemesan tidak bisa baca/tandai notifikasi milik pihak lain
      if (newBookingNotif) {
        await expect(
          markNotificationAsRead(
            { userId: customerId, role: "CUSTOMER" },
            newBookingNotif.id
          )
        ).rejects.toMatchObject({ code: "FORBIDDEN" });
      }
      if (approvedNotif) {
        await expect(
          markNotificationAsRead(
            { userId: otherUser.id, role: "CUSTOMER" },
            approvedNotif.id
          )
        ).rejects.toMatchObject({ code: "FORBIDDEN" });

        const marked = await markNotificationAsRead(
          { userId: customerId, role: "CUSTOMER" },
          approvedNotif.id
        );
        expect(marked.is_read).toBe(true);
      }

      // 5) Customer reschedule -> Owner menerima BOOKING_RESCHEDULED
      await rescheduleCustomerReservation(
        customerId,
        created.id,
        { booking_date: bookingDate, time_slot: "14:00" },
        fixedNow
      );
      const ownerNotifs3 = await listActorNotifications({
        userId: 1,
        role: "OWNER",
      });
      const rescheduleNotif = ownerNotifs3.notifications.find(
        (n) => n.reservation_id === created.id && n.type === "BOOKING_RESCHEDULED"
      );
      expect(rescheduleNotif).toBeDefined();

      // 6) Walk-in oleh Owner tidak memicu notifikasi NEW_BOOKING maupun error user_id null
      const walkIn = await createWalkInReservation(
        {
          customer_name: "Tamu Walk-In Notif Test",
          customer_phone: "081200001111",
          service_id: haircutServiceId,
          booking_date: bookingDate,
          time_slot: "16:00",
          products: [],
        },
        fixedNow
      );
      createdReservationIds.push(walkIn.id);
      const walkInNotifs = await prisma.notification.findMany({
        where: { reservation_id: walkIn.id },
      });
      expect(walkInNotifs.length).toBe(0);

      // 7) Mark all read hanya menandai milik customer terkait
      await verifyPaymentByOwner(
        created.id,
        { action: "REJECT", rejection_reason: "Foto buram uji" },
        fixedNow
      );
      const markedAll = await markAllNotificationsAsRead({
        userId: customerId,
        role: "CUSTOMER",
      });
      expect(markedAll.updatedCount).toBeGreaterThanOrEqual(1);
    } finally {
      await prisma.user.deleteMany({ where: { id: otherUser.id } });
    }
  });

  it("9. Status NO_SHOW membuka slot untuk walk-in, menjaga pembayaran aman, dan mengizinkan customer reschedule", async () => {
    const { stock: stockBeforeTest } = await prisma.product.findUniqueOrThrow({
      where: { id: productId },
    });

    const resPending = await createOnlineReservation(
      customerId,
      {
        service_id: haircutServiceId,
        booking_date: testDate,
        time_slot: "17:00",
        payment_method: "QRIS",
        products: [{ product_id: productId, quantity: 1 }],
      },
      fixedNow
    );
    createdReservationIds.push(resPending.id);

    const productAfterBook = await prisma.product.findUniqueOrThrow({
      where: { id: productId },
    });
    expect(productAfterBook.stock).toBe(stockBeforeTest - 1);

    await uploadPaymentProof(customerId, resPending.id, "/uploads/proofs/test-noshow.png", fixedNow);
    const confirmed = await verifyPaymentByOwner(resPending.id, { action: "APPROVE" }, fixedNow);
    expect(confirmed.status).toBe("CONFIRMED");

    const noShow = await markReservationNoShowByOwner(resPending.id);
    expect(noShow.status).toBe("NO_SHOW");
    expect(noShow.payment?.payment_status).toBe("PAID");

    const productAfterNoShow = await prisma.product.findUniqueOrThrow({
      where: { id: productId },
    });
    expect(productAfterNoShow.stock).toBe(stockBeforeTest);

    // Slot 17:00 yang ditinggalkan langsung terbuka untuk tamu walk-in!
    const walkInFiller = await createWalkInReservation(
      {
        customer_name: "Tamu Pengganti Walk-In",
        customer_phone: "081299998888",
        service_id: haircutServiceId,
        booking_date: testDate,
        time_slot: "17:00",
        products: [],
      },
      fixedNow
    );
    createdReservationIds.push(walkInFiller.id);
    expect(walkInFiller.status).toBe("CONFIRMED");

    // Pelanggan NO_SHOW tetap bisa reschedule ke slot lain (misal 19:00) dan kembali CONFIRMED
    const rescheduled = await rescheduleCustomerReservation(
      customerId,
      resPending.id,
      { booking_date: testDate, time_slot: "19:00" },
      fixedNow
    );
    expect(rescheduled.status).toBe("CONFIRMED");
    expect(rescheduled.time_slot).toBe("19:00");
    expect(rescheduled.cancelled_reason).toBeNull();

    const productAfterReschedule = await prisma.product.findUniqueOrThrow({
      where: { id: productId },
    });
    expect(productAfterReschedule.stock).toBe(stockBeforeTest - 1);

    const custNotifs = await listActorNotifications({
      userId: customerId,
      role: "CUSTOMER",
    });
    const noShowNotif = custNotifs.notifications.find(
      (n) => n.reservation_id === resPending.id && n.type === "RESERVATION_NO_SHOW"
    );
    expect(noShowNotif).toBeDefined();
  });

  it("10. Pengguna Google OAuth dengan nomor '-' wajib melengkapi WhatsApp aktif sebelum booking", async () => {
    const googleEmail = `google_user_${Date.now()}@example.com`;
    const googleUser = await findOrCreateGoogleUser({
      email: googleEmail,
      name: "Google Tester",
    });

    try {
      expect(googleUser.phone).toBe("-");
      await expect(
        createOnlineReservation(
          googleUser.id,
          {
            service_id: haircutServiceId,
            booking_date: testDate,
            time_slot: "21:00",
            payment_method: "TRANSFER",
            products: [],
          },
          fixedNow
        )
      ).rejects.toMatchObject({ code: "PHONE_REQUIRED" });

      const updated = await updateUserProfile(googleUser.id, { phone: "081234567899" });
      expect(updated.phone).toBe("081234567899");

      const bookingAfterPhone = await createOnlineReservation(
        googleUser.id,
        {
          service_id: haircutServiceId,
          booking_date: testDate,
          time_slot: "21:00",
          payment_method: "TRANSFER",
          products: [],
        },
        fixedNow
      );
      createdReservationIds.push(bookingAfterPhone.id);
      expect(bookingAfterPhone.status).toBe("PENDING");
    } finally {
      await prisma.user.deleteMany({ where: { id: googleUser.id } });
    }
  });
});
