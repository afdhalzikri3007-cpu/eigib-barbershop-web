"use client";

import { motion } from "motion/react";
import { Ban, Check, Eye, UserX, X } from "lucide-react";
import { ScrollMorphCard } from "@/components/motion/MotionPrimitives";
import { formatRupiah, parseJsonStringArray } from "@/lib/format";
import { ADMIN_TAB_MOTION, type AdminReservation } from "./admin.types";

interface AdminReservationsTabProps {
  reservations: AdminReservation[];
  statusFilter: string;
  onChangeStatusFilter: (status: string) => void;
  onVerifyPayment: (id: number, action: "APPROVE" | "REJECT") => void;
  onComplete: (id: number) => void;
  onNoShow: (id: number) => void;
  onCancel: (id: number) => void;
  onPreviewProof: (url: string) => void;
}

const STATUS_FILTERS = ["", "PENDING", "CONFIRMED", "COMPLETED", "NO_SHOW", "CANCELLED"] as const;

export function AdminReservationsTab({
  reservations,
  statusFilter,
  onChangeStatusFilter,
  onVerifyPayment,
  onComplete,
  onNoShow,
  onCancel,
  onPreviewProof,
}: AdminReservationsTabProps) {
  return (
    <motion.div
      key="tab-reservations"
      {...ADMIN_TAB_MOTION}
      className="space-y-5"
    >
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((statusOption) => {
          const activeFilter = statusFilter === statusOption;
          return (
            <motion.button
              key={statusOption || "ALL"}
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => onChangeStatusFilter(statusOption)}
              className={`relative min-h-[42px] overflow-hidden border px-4 py-2 font-mono-tech text-xs uppercase tracking-wider transition-colors press-tactile ${
                activeFilter
                  ? "border-[#00cf78] text-[#091510] font-bold"
                  : "bh-diag-hover border-[#00cf78]/25 bg-[#0d1210] text-[#b8c0ba] hover:border-[#00cf78]/60 hover:text-[#f4f3e8]"
              }`}
            >
              {activeFilter && (
                <motion.span
                  layoutId="admin-status-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  className="absolute inset-0 bg-[#00cf78]"
                />
              )}
              <span className="relative z-10">{statusOption || "Semua"}</span>
            </motion.button>
          );
        })}
      </div>

      <div className="space-y-4">
        {reservations.map((reservation, index) => {
          const lockedSlots = parseJsonStringArray(reservation.locked_slots, [
            reservation.time_slot,
          ]);
          const needsVerify =
            reservation.status === "PENDING" &&
            reservation.payment?.payment_status === "WAITING_APPROVAL";

          const statusTone =
            reservation.status === "CONFIRMED"
              ? "border-[#00cf78]/45 bg-[#00cf78]/15 text-[#c9f2d8]"
              : reservation.status === "COMPLETED"
              ? "border-[#c9f2d8]/35 bg-[#c9f2d8]/10 text-[#f4f3e8]"
              : reservation.status === "NO_SHOW"
              ? "border-[#ff6200]/50 bg-[#ff6200]/15 text-[#ff9d5c]"
              : reservation.status === "CANCELLED"
              ? "border-[#ea301f]/50 bg-[#ea301f]/15 text-[#ea301f]"
              : "border-amber-400/40 bg-amber-400/15 text-amber-200";

          return (
            <ScrollMorphCard
              key={reservation.id}
              delay={Math.min(index * 0.04, 0.2)}
            >
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className="group/qcard relative overflow-hidden border border-[#00cf78]/20 bg-[#0d1210] p-5 sm:p-6 transition-all duration-300 hover:border-[#00cf78]/55 hover:bg-[#111815] hover:shadow-[0_14px_34px_-16px_rgba(0,207,120,0.25)]"
              >
                {/* BEFORE: Top-edge traveling sheen */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] -translate-x-full bg-gradient-to-r from-transparent via-[#00cf78] to-transparent opacity-0 transition-all duration-700 ease-out group-hover/qcard:translate-x-full group-hover/qcard:opacity-100"
                />
                {/* AFTER: Left emerald accent bar */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-[#00cf78] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/qcard:scale-y-100"
                />

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_320px] lg:items-center">
                  {/* KOLOM KIRI: Identitas, Jadwal & Catatan (Lapang & Mudah Dibaca) */}
                  <div className="min-w-0 space-y-3">
                    <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px]">
                      <span className="border border-[#ea301f]/45 bg-[#ea301f]/12 px-2.5 py-1 font-bold tracking-wider text-[#ff6b5b]">
                        {reservation.booking_code}
                      </span>
                      <span className="border border-[#00cf78]/20 bg-[#090b0a] px-2.5 py-1 uppercase text-[#b8c0ba]">
                        {reservation.source}
                      </span>
                      <span className={`border px-2.5 py-1 font-semibold uppercase ${statusTone}`}>
                        {reservation.status}
                      </span>
                      {reservation.payment && (
                        <span className="border border-[#00cf78]/25 bg-[#090b0a] px-2.5 py-1 uppercase text-[#c9f2d8]">
                          {reservation.payment.payment_method} · {reservation.payment.payment_status}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-xl sm:text-[22px] font-bold leading-snug text-[#f4f3e8]">
                      {reservation.customer_name}{" "}
                      <span className="font-normal text-[#00cf78]/70">—</span>{" "}
                      <span className="text-[#c9f2d8]">{reservation.service.name}</span>
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono-tech text-[13px] text-[#b8c0ba]">
                      <span>
                        <strong className="text-[#00cf78]">Jadwal:</strong>{" "}
                        {reservation.booking_date.slice(0, 10)} · {lockedSlots.join(" & ")} WIB
                      </span>
                      <span>
                        <strong className="text-[#00cf78]">WA:</strong>{" "}
                        {reservation.customer_phone}
                      </span>
                    </div>

                    {reservation.haircut_description && (
                      <p className="border-l-2 border-[#00cf78]/40 bg-[#090b0a]/70 px-3 py-2 text-sm leading-relaxed text-[#f4f3e8]/90">
                        <span className="font-mono-tech text-xs uppercase tracking-wider text-[#00cf78]">
                          Catatan:
                        </span>{" "}
                        {reservation.haircut_description}
                      </p>
                    )}
                    {reservation.products.length > 0 && (
                      <p className="font-mono-tech text-[13px] text-[#c9f2d8]/90">
                        <span className="text-[#7e8a83]">Produk Add-on:</span>{" "}
                        {reservation.products
                          .map((item) => `${item.product.name} ×${item.quantity}`)
                          .join(", ")}
                      </p>
                    )}
                  </div>

                  {/* KOLOM KANAN: Studio Action Dock (Terstruktur, Sejajar & Interaktif) */}
                  <div className="flex flex-col gap-3 border-t border-[#00cf78]/20 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                    <div className="flex items-baseline justify-between gap-3 border-b border-dashed border-[#00cf78]/25 pb-2.5">
                      <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#7e8a83]">
                        Total Tagihan
                      </span>
                      <span className="font-mono-tech text-xl font-bold tracking-tight text-[#f4f3e8]">
                        {formatRupiah(reservation.total_amount)}
                      </span>
                    </div>

                    <div className="flex flex-col gap-2">
                      {needsVerify && (
                        <div className="grid grid-cols-2 gap-2">
                          <motion.button
                            type="button"
                            whileHover={{ y: -1.5, scale: 1.02 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => onVerifyPayment(reservation.id, "APPROVE")}
                            className="group/btn relative inline-flex min-h-[42px] items-center justify-center gap-1.5 overflow-hidden bg-[#00cf78] px-3 py-2 font-mono-tech text-xs font-bold uppercase text-[#091510] transition-shadow hover:shadow-[0_0_18px_rgba(0,207,120,0.45)] press-tactile"
                          >
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 -translate-x-full bg-[#c9f2d8]/45 transition-transform duration-300 ease-out group-hover/btn:translate-x-0"
                            />
                            <Check className="relative z-10 h-3.5 w-3.5" />
                            <span className="relative z-10">Terima</span>
                          </motion.button>
                          <motion.button
                            type="button"
                            whileHover={{ y: -1.5, scale: 1.02 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => onVerifyPayment(reservation.id, "REJECT")}
                            className="group/btn relative inline-flex min-h-[42px] items-center justify-center gap-1.5 overflow-hidden bg-[#ea301f] px-3 py-2 font-mono-tech text-xs font-bold uppercase text-[#f4f3e8] transition-shadow hover:shadow-[0_0_18px_rgba(234,48,31,0.45)] press-tactile"
                          >
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 -translate-x-full bg-[#c82315] transition-transform duration-300 ease-out group-hover/btn:translate-x-0"
                            />
                            <X className="relative z-10 h-3.5 w-3.5" />
                            <span className="relative z-10">Tolak</span>
                          </motion.button>
                        </div>
                      )}

                      {reservation.status === "CONFIRMED" && (
                        <div className="grid grid-cols-1 gap-2">
                          <motion.button
                            type="button"
                            whileHover={{ y: -1.5, scale: 1.015 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => onComplete(reservation.id)}
                            className="group/btn relative inline-flex min-h-[42px] w-full items-center justify-center gap-2 overflow-hidden bg-[#c9f2d8] px-4 py-2 font-mono-tech text-xs font-bold uppercase tracking-wider text-[#091510] transition-shadow hover:shadow-[0_0_18px_rgba(0,207,120,0.4)] press-tactile"
                          >
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 -translate-x-full bg-[#00cf78] transition-transform duration-300 ease-out group-hover/btn:translate-x-0"
                            />
                            <span className="relative z-10">Tandai Selesai</span>
                            <span className="relative z-10 transition-transform duration-200 group-hover/btn:translate-x-1">
                              →
                            </span>
                          </motion.button>
                          <motion.button
                            type="button"
                            whileHover={{ y: -1, scale: 1.015 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => onNoShow(reservation.id)}
                            className="group/btn relative inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 overflow-hidden border border-[#ff6200]/50 bg-[#ff6200]/10 px-3 py-1.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#ff9d5c] transition-colors hover:border-[#ff6200] hover:text-[#09080a] press-tactile"
                          >
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 -translate-x-full bg-[#ff6200] transition-transform duration-300 ease-out group-hover/btn:translate-x-0"
                            />
                            <UserX className="relative z-10 h-3.5 w-3.5" />
                            <span className="relative z-10">Tandai No-Show</span>
                          </motion.button>
                        </div>
                      )}

                      {(reservation.payment?.proof_image_url ||
                        reservation.status === "PENDING" ||
                        reservation.status === "CONFIRMED") && (
                        <div
                          className={`grid gap-2 ${
                            reservation.payment?.proof_image_url &&
                            (reservation.status === "PENDING" ||
                              reservation.status === "CONFIRMED")
                              ? "grid-cols-2"
                              : "grid-cols-1"
                          }`}
                        >
                          {reservation.payment?.proof_image_url && (
                            <motion.button
                              type="button"
                              whileHover={{ y: -1, scale: 1.02 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() =>
                                onPreviewProof(reservation.payment!.proof_image_url!)
                              }
                              className="group/btn relative inline-flex min-h-[40px] items-center justify-center gap-1.5 overflow-hidden border border-[#00cf78]/35 bg-[#090b0a] px-3 py-2 font-mono-tech text-xs font-medium text-[#f4f3e8] transition-colors hover:border-[#00cf78] hover:text-[#091510] press-tactile"
                            >
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 -translate-x-full bg-[#00cf78] transition-transform duration-300 ease-out group-hover/btn:translate-x-0"
                              />
                              <Eye className="relative z-10 h-3.5 w-3.5" />
                              <span className="relative z-10">Lihat Bukti</span>
                            </motion.button>
                          )}

                          {(reservation.status === "PENDING" ||
                            reservation.status === "CONFIRMED") && (
                            <motion.button
                              type="button"
                              whileHover={{ y: -1, scale: 1.02 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => onCancel(reservation.id)}
                              className="group/btn relative inline-flex min-h-[40px] items-center justify-center gap-1.5 overflow-hidden border border-[#ea301f]/50 bg-[#ea301f]/10 px-3 py-2 font-mono-tech text-xs font-semibold text-[#ff6b5b] transition-colors hover:border-[#ea301f] hover:text-[#f4f3e8] press-tactile"
                            >
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 -translate-x-full bg-[#ea301f] transition-transform duration-300 ease-out group-hover/btn:translate-x-0"
                              />
                              <Ban className="relative z-10 h-3.5 w-3.5" />
                              <span className="relative z-10">Batalkan</span>
                            </motion.button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            </ScrollMorphCard>
          );
        })}
      </div>
    </motion.div>
  );
}
