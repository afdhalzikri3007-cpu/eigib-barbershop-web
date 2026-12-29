"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Ban, UserX, X } from "lucide-react";
import { RejectReasonTextarea } from "@/components/admin/RejectReasonTextarea";
import { ADMIN_INPUT_CLASS } from "../admin.types";
import { AdminConfirmModal } from "./AdminConfirmModal";

const REJECT_PRESET_REASONS = [
  "Bukti transfer tidak valid",
  "Nominal tidak sesuai",
  "Foto buram / tidak terbaca",
  "Rekening tujuan salah",
] as const;

const REJECT_PERIMETER_SECONDS = 4;

export function RejectPaymentModal({
  targetId,
  rejectReason,
  submitting,
  onChangeReason,
  onClose,
  onSubmit,
}: {
  targetId: number | null;
  rejectReason: string;
  submitting: boolean;
  onChangeReason: (reason: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  const shouldReduce = useReducedMotion();

  return (
    <AnimatePresence>
      {targetId !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => !submitting && onClose()}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={onSubmit}
            className="relative w-full max-w-xl overflow-hidden border border-[#ea301f]/45 bg-[#0b0a0c] p-7 shadow-[0_24px_64px_-12px_rgba(234,48,31,0.3)] sm:p-8"
          >
            {/* AUTO-RUNNING PERIMETER LASER BEAMS */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
            >
              {!shouldReduce && (
                <>
                  <motion.span
                    animate={{
                      x: ["-100%", "250%", "250%", "-100%"],
                      opacity: [1, 1, 0, 0],
                    }}
                    transition={{
                      duration: REJECT_PERIMETER_SECONDS,
                      repeat: Infinity,
                      ease: "linear",
                      times: [0, 0.25, 0.2501, 1],
                    }}
                    className="absolute top-0 left-0 h-[2px] w-2/5 bg-gradient-to-r from-transparent via-[#ea301f] to-[#ff8b80]"
                  />
                  <motion.span
                    animate={{
                      y: ["-100%", "-100%", "-100%", "250%", "250%", "-100%"],
                      opacity: [0, 0, 1, 1, 0, 0],
                    }}
                    transition={{
                      duration: REJECT_PERIMETER_SECONDS,
                      repeat: Infinity,
                      ease: "linear",
                      times: [0, 0.2499, 0.25, 0.5, 0.5001, 1],
                    }}
                    className="absolute top-0 right-0 h-2/5 w-[2px] bg-gradient-to-b from-transparent via-[#ea301f] to-[#ff8b80]"
                  />
                  <motion.span
                    animate={{
                      x: ["250%", "250%", "250%", "-100%", "-100%", "250%"],
                      opacity: [0, 0, 1, 1, 0, 0],
                    }}
                    transition={{
                      duration: REJECT_PERIMETER_SECONDS,
                      repeat: Infinity,
                      ease: "linear",
                      times: [0, 0.4999, 0.5, 0.75, 0.7501, 1],
                    }}
                    className="absolute bottom-0 left-0 h-[2px] w-2/5 bg-gradient-to-r from-[#ff8b80] via-[#ea301f] to-transparent"
                  />
                  <motion.span
                    animate={{
                      y: ["250%", "250%", "250%", "-100%"],
                      opacity: [0, 0, 1, 1],
                    }}
                    transition={{
                      duration: REJECT_PERIMETER_SECONDS,
                      repeat: Infinity,
                      ease: "linear",
                      times: [0, 0.7499, 0.75, 1],
                    }}
                    className="absolute top-0 left-0 h-2/5 w-[2px] bg-gradient-to-b from-[#ff8b80] via-[#ea301f] to-transparent"
                  />
                </>
              )}
              <span className="absolute top-0 left-0 h-3.5 w-3.5 border-t-2 border-l-2 border-[#ea301f]" />
              <span className="absolute top-0 right-0 h-3.5 w-3.5 border-t-2 border-r-2 border-[#ea301f]" />
              <span className="absolute bottom-0 left-0 h-3.5 w-3.5 border-b-2 border-l-2 border-[#ea301f]" />
              <span className="absolute bottom-0 right-0 h-3.5 w-3.5 border-b-2 border-r-2 border-[#ea301f]" />
            </div>

            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#ea301f]">
                  Verifikasi Pembayaran
                </span>
                <h3 className="mt-1.5 font-display text-xl font-bold uppercase text-[#ffffe3]">
                  Tolak Bukti Transfer
                </h3>
              </div>
              <motion.button
                type="button"
                disabled={submitting}
                whileHover={{ rotate: 90, scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: "spring", stiffness: 360, damping: 20 }}
                onClick={onClose}
                aria-label="Tutup modal"
                className="inline-flex h-9 w-9 items-center justify-center border border-[#ffffe3]/20 text-[#9c9991] transition-colors hover:border-[#ea301f] hover:bg-[#ea301f]/15 hover:text-[#ffffe3]"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </div>

            <p className="mb-4 font-mono-tech text-xs leading-relaxed text-[#9c9991]">
              Pilih atau tulis alasan penolakan. Pelanggan akan diminta mengunggah ulang bukti pembayaran dalam 15 menit.
            </p>

            <div className="mb-5 flex flex-wrap gap-2">
              {REJECT_PRESET_REASONS.map((preset) => {
                const selected = rejectReason === preset;
                return (
                  <motion.button
                    key={preset}
                    type="button"
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 420, damping: 24 }}
                    onClick={() => onChangeReason(preset)}
                    className={`group relative overflow-hidden border px-3 py-1.5 font-mono-tech text-xs transition-colors ${
                      selected
                        ? "border-[#ea301f] bg-[#ea301f]/20 text-[#ffffe3] shadow-[0_0_14px_rgba(234,48,31,0.28)]"
                        : "border-[#ffffe3]/15 bg-[#111111] text-[#9c9991] hover:border-[#ea301f]/60 hover:text-[#ffffe3]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -translate-x-full bg-[#ea301f]/15 transition-transform duration-300 ease-out group-hover:translate-x-0"
                    />
                    <span className="relative z-10 flex items-center gap-1.5">
                      {selected && <span className="h-1.5 w-1.5 rounded-full bg-[#ea301f]" />}
                      {preset}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            <div className="mb-6">
              <label className="mb-1.5 block font-mono-tech text-xs uppercase tracking-wider text-[#d4d4d4]">
                Alasan Penolakan *
              </label>
              <RejectReasonTextarea
                value={rejectReason}
                onChange={onChangeReason}
                placeholder="Tulis alasan penolakan..."
                className={`${ADMIN_INPUT_CLASS} min-h-[104px] py-3 text-sm`}
              />
            </div>

            <div className="flex items-center justify-end gap-3">
              <motion.button
                type="button"
                disabled={submitting}
                whileHover={{ y: -1.5, scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                onClick={onClose}
                className="group relative min-h-[46px] overflow-hidden border border-[#ffffe3]/25 px-5 font-mono-tech text-xs uppercase text-[#d4d4d4] transition-colors hover:border-[#ffffe3]/70 hover:text-[#ffffe3] disabled:opacity-50"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-[#ffffe3]/10 transition-transform duration-300 ease-out group-hover:translate-x-0"
                />
                <span className="relative z-10">Batal</span>
              </motion.button>
              <motion.button
                type="submit"
                disabled={submitting || rejectReason.trim().length < 3}
                whileHover={{ y: -1.5, scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                className="group relative min-h-[46px] overflow-hidden border border-[#ea301f] bg-[#ea301f] px-6 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#ffffe3] transition-shadow hover:shadow-[0_0_24px_rgba(234,48,31,0.55)] disabled:opacity-50"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-500 ease-out group-hover:translate-x-full"
                />
                <span className="relative z-10">
                  {submitting ? "Memproses..." : "Tolak & Minta Upload Ulang"}
                </span>
              </motion.button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function CancelReservationModal({
  targetId,
  submitting,
  onClose,
  onConfirm,
}: {
  targetId: number | null;
  submitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <AdminConfirmModal
      open={targetId !== null}
      modalKey={targetId !== null ? `cancel-res-${targetId}` : undefined}
      submitting={submitting}
      onClose={onClose}
      onConfirm={onConfirm}
      eyebrow="[ KONFIRMASI PEMBATALAN ]"
      title="Batalkan Reservasi?"
      description="Reservasi ini akan dibatalkan dan stok produk (jika ada) akan dikembalikan secara otomatis."
      confirmLabel="Ya, Batalkan"
      submittingLabel="Membatalkan..."
      icon={<Ban className="h-5 w-5" />}
      accentTone="crimson"
    />
  );
}

export function NoShowReservationModal({
  targetId,
  submitting,
  onClose,
  onConfirm,
}: {
  targetId: number | null;
  submitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <AdminConfirmModal
      open={targetId !== null}
      modalKey={targetId !== null ? `noshow-res-${targetId}` : undefined}
      submitting={submitting}
      onClose={onClose}
      onConfirm={onConfirm}
      eyebrow="[ KONFIRMASI NO-SHOW ]"
      title="Tandai Pelanggan Tidak Hadir?"
      description="Kursi/slot jam ini akan langsung dibuka kembali agar dapat diisi tamu walk-in atau pelanggan lain, stok produk add-on dikembalikan sementara, dan pembayaran pelanggan tidak hangus (diberi kesempatan ubah jadwal)."
      confirmLabel="Ya, Tandai No-Show"
      submittingLabel="Memproses..."
      icon={<UserX className="h-5 w-5" />}
      accentTone="amber"
    />
  );
}
