import { PaymentMethod, PaymentStatus, ReservationStatus } from "@prisma/client";
import { formatDateToYmd, parseBookingDate } from "@/lib/datetime";
import { prisma } from "@/lib/prisma";

export async function getRevenueReport(options: {
  start_date?: string;
  end_date?: string;
}) {
  const startDate = options.start_date
    ? parseBookingDate(options.start_date)
    : undefined;
  const endDate = options.end_date
    ? parseBookingDate(options.end_date)
    : undefined;

  const completedReservations = await prisma.reservation.findMany({
    where: {
      status: ReservationStatus.COMPLETED,
      payment: {
        is: { payment_status: PaymentStatus.PAID },
      },
      ...(startDate || endDate
        ? {
            booking_date: {
              ...(startDate ? { gte: startDate } : {}),
              ...(endDate ? { lte: endDate } : {}),
            },
          }
        : {}),
    },
    include: {
      service: true,
      products: true,
      payment: true,
    },
    orderBy: { booking_date: "asc" },
  });

  let serviceRevenue = 0;
  let productRevenue = 0;
  let totalProductsSold = 0;
  const paymentMethodBreakdown: Record<PaymentMethod, number> = {
    TRANSFER: 0,
    QRIS: 0,
    CASH: 0,
  };

  const dailyMap = new Map<
    string,
    { date: string; reservations: number; service_revenue: number; product_revenue: number; total_revenue: number }
  >();

  for (const reservation of completedReservations) {
    const productsSubtotal = reservation.products.reduce((acc, item) => acc + item.subtotal, 0);
    const serviceAmount = reservation.total_amount - productsSubtotal;
    const productsQuantity = reservation.products.reduce((acc, item) => acc + item.quantity, 0);

    serviceRevenue += serviceAmount;
    productRevenue += productsSubtotal;
    totalProductsSold += productsQuantity;

    if (reservation.payment) {
      paymentMethodBreakdown[reservation.payment.payment_method] += reservation.total_amount;
    }

    const dateKey = formatDateToYmd(reservation.booking_date);
    const existingDay = dailyMap.get(dateKey) ?? {
      date: dateKey,
      reservations: 0,
      service_revenue: 0,
      product_revenue: 0,
      total_revenue: 0,
    };
    existingDay.reservations += 1;
    existingDay.service_revenue += serviceAmount;
    existingDay.product_revenue += productsSubtotal;
    existingDay.total_revenue += reservation.total_amount;
    dailyMap.set(dateKey, existingDay);
  }

  return {
    total_completed_reservations: completedReservations.length,
    total_products_sold: totalProductsSold,
    service_revenue: serviceRevenue,
    product_revenue: productRevenue,
    total_revenue: serviceRevenue + productRevenue,
    payment_method_breakdown: paymentMethodBreakdown,
    daily_trend: Array.from(dailyMap.values()),
  };
}
