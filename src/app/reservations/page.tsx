"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { Calendar, Clock, RefreshCw, Scissors, Ticket, Upload, User } from "lucide-react";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { getUpcomingWibDates } from "@/lib/datetime";
import { parseJsonStringArray } from "@/lib/format";
import {
  RevealBlock,
  ScrollCounter,
  ScrollHairline,
  ScrollMorphCard,
  ScrollMovingSectionBg,
  ScrollParallaxHeader,
  ViewfinderCrosshairs,
} from "@/components/motion/MotionPrimitives";

interface ReservationItem {
  id: number;
  booking_code: string;
  booking_date: string;
  time_slot: string;
  locked_slots: string;
  haircut_description: string | null;
  status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
  total_amount: number;
  cancelled_reason: string | null;
  service: {
    id: number;
    name: string;
    duration_minutes: number;
  };
  user?: {
    id: number;
    name: string;
    email?: string;
    phone?: string;
  } | null;
  products: Array<{
    id: number;
    quantity: number;
    subtotal: number;
    product: { name: string };
  }>;
  payment: {
    payment_method: "TRANSFER" | "QRIS" | "CASH";
    payment_status: "UNPAID" | "WAITING_APPROVAL" | "PAID" | "REJECTED";
    proof_image_url: string | null;
    rejection_reason: string | null;
    expires_at: string | null;
  } | null;
}

interface SlotOption {
  time_slot: string;
  available: boolean;
}

function ReservationsContent() {
  const [items, setItems] = useState<ReservationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);

  const [uploadingId, setUploadingId] = useState<number | null>(null);
  const [reschedulingItem, setReschedulingItem] = useState<ReservationItem | null>(null);
  const dateChoices = useMemo(() => getUpcomingWibDates(7).map((d) => d.ymd), []);
  const [newDate, setNewDate] = useState<string>(dateChoices[0]);
  const [availableSlots, setAvailableSlots] = useState<SlotOption[]>([]);
  const [newSlot, setNewSlot] = useState<string>("");
  const [rescheduleSaving, setRescheduleSaving] = useState(false);

  const fetchReservations = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/reservations", { cache: "no-store" });
      if (res.status === 401) {
        setUnauthorized(true);
        return;
      }
      const json = await res.json();
      if (json.success) {
        setItems(json.data.reservations || []);
      }
    } catch {
      toast.error("Gagal memuat riwayat reservasi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchReservations();
    }, 0);

    const handleRealtimeRefresh = () => {
      void fetchReservations();
    };
    window.addEventListener("eigib:notifications-arrived", handleRealtimeRefresh);
    window.addEventListener("eigib:reservations-refresh", handleRealtimeRefresh);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("eigib:notifications-arrived", handleRealtimeRefresh);
      window.removeEventListener("eigib:reservations-refresh", handleRealtimeRefresh);
    };
  }, [fetchReservations]);

  useEffect(() => {
    if (!reschedulingItem) return;
    let active = true;
    fetch(`/api/slots?date=${newDate}&serviceId=${reschedulingItem.service.id}`, {
      cache: "no-store",
    })
      .then((r) => r.json())
      .then((json) => {
        if (active && json.success) {
          setAvailableSlots(json.data.slots || []);
        }
      })
      .catch(() => toast.error("Gagal memuat slot untuk reschedule."));
    return () => {
      active = false;
    };
  }, [newDate, reschedulingItem]);

  async function handleUploadProof(reservationId: number, file: File) {
    setUploadingId(reservationId);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`/api/reservations/${reservationId}/proof`, {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message || "Upload bukti gagal.");
        return;
      }
      toast.success("Bukti pembayaran berhasil diunggah!");
      fetchReservations();
    } catch {
      toast.error("Gagal mengunggah bukti.");
    } finally {
      setUploadingId(null);
    }
  }

  async function handleConfirmReschedule(e: React.FormEvent) {
    e.preventDefault();
    if (!reschedulingItem || !newSlot) return;
    setRescheduleSaving(true);
    try {
      const res = await fetch(
        `/api/reservations/${reschedulingItem.id}/reschedule`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ booking_date: newDate, time_slot: newSlot }),
        }
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message || "Gagal menjadwal ulang.");
        return;
      }
      toast.success("Jadwal berhasil diperbarui!");
      setReschedulingItem(null);
      fetchReservations();
    } catch {
      toast.error("Koneksi terputus.");
    } finally {
      setRescheduleSaving(false);
    }
  }

  if (unauthorized) {
    return (
      <RevealBlock className="mx-auto flex min-h-[60dvh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <Ticket className="h-10 w-10 text-[#ea301f]" />
        <h1 className="mt-4 font-display text-3xl font-bold text-[#ffffe3] uppercase">
          Masuk untuk Melihat Tiket
        </h1>
        <p className="mt-2 text-sm text-[#a3a3a3]">
          Riwayat reservasi, kode tiket digital, dan fitur reschedule tersedia setelah Anda login.
        </p>
        <Link
          href="/login?redirect=/reservations"
          className="mt-6 inline-flex min-h-[48px] items-center bg-[#ffffe3] px-6 py-3 font-mono-tech text-xs font-semibold uppercase text-[#09080a] press-tactile hover:bg-[#ea301f] hover:text-[#ffffe3]"
        >
          Masuk ke Akun
        </Link>
      </RevealBlock>
    );
  }

  return (
    <div className="relative overflow-hidden">
      <ScrollMovingSectionBg watermark="TICKETS" accent="#ea301f" direction={1} />
      <div className="relative z-10 mx-auto max-w-4xl px-4 py-8 sm:px-8 sm:py-12">
      <ScrollParallaxHeader
        eyebrow="[ TIKET DIGITAL & RIWAYAT ]"
        title="Reservasi"
        accentWord="saya"
        exposureLabel="TICKET // LOGS"
        subtitle="Pantau status konfirmasi, unggah bukti pembayaran QRIS/Transfer, atau atur ulang jadwal."
        action={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={fetchReservations}
              className="inline-flex min-h-[44px] items-center gap-2 border border-[#ffffe3]/20 bg-[#111111] px-4 py-2 font-mono-tech text-xs text-[#ffffe3] press-tactile"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Muat Ulang
            </button>
            <Link
              href="/booking"
              className="inline-flex min-h-[44px] items-center bg-[#ea301f] px-4 py-2 font-mono-tech text-xs font-semibold uppercase text-[#ffffe3] press-tactile"
            >
              + Booking Baru
            </Link>
          </div>
        }
      />

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 animate-pulse border border-[#ffffe3]/15 bg-[#111111]" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <RevealBlock className="border border-[#ffffe3]/15 bg-[#111111] p-10 text-center">
          <Scissors className="mx-auto h-8 w-8 text-[#a3a3a3]" />
          <p className="mt-3 font-display text-xl font-bold text-[#ffffe3]">
            Belum Ada Reservasi
          </p>
          <p className="mt-1 text-sm text-[#a3a3a3]">
            Pesan slot pangkas pertama Anda dan kode tiket digital akan muncul di sini.
          </p>
          <Link
            href="/booking"
            className="mt-5 inline-flex min-h-[44px] items-center bg-[#ffffe3] px-5 py-2.5 font-mono-tech text-xs font-semibold uppercase text-[#09080a] press-tactile"
          >
            Pesan Sekarang
          </Link>
        </RevealBlock>
      ) : (
        <div className="space-y-5">
          {items.map((item, idx) => {
            const locked = parseJsonStringArray(item.locked_slots, [item.time_slot]);
            const dateDisplay = item.booking_date.slice(0, 10);
            const canUploadProof =
              item.status === "PENDING" &&
              (item.payment?.payment_status === "UNPAID" ||
                item.payment?.payment_status === "REJECTED") &&
              item.payment.payment_method !== "CASH";
            const canReschedule =
              item.status === "PENDING" || item.status === "CONFIRMED";

            return (
              <ScrollMorphCard key={item.id} delay={Math.min(idx * 0.05, 0.25)}>
                <article
                  data-cursor="service"
                  data-cursor-label="TIKET"
                  className="mugen-card viewfinder-hover dg-glow-hover group relative overflow-hidden border border-[#ffffe3]/20 bg-[#111111] p-5 sm:p-6"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-[#ea301f] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-y-100"
                  />
                  <ViewfinderCrosshairs />

                  <div className="flex flex-col justify-between gap-3 pb-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-tech text-xs font-bold tracking-wider text-[#ea301f]">
                          {item.booking_code}
                        </span>
                        {item.user?.name && (
                          <span className="inline-flex items-center gap-1 border border-[#ffffe3]/15 bg-[#09080a] px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-[0.06em] text-[#ffffe3]/85">
                            <User className="h-3 w-3 text-[#ff6200]" />
                            {item.user.name}
                          </span>
                        )}
                      </div>
                      <h2 className="mt-1 font-display text-xl font-bold text-[#ffffe3]">
                        {item.service.name}
                      </h2>
                    </div>

                    <div className="flex flex-wrap gap-2 font-mono-tech text-[11px] uppercase">
                      <span
                        className={`px-2.5 py-1 font-semibold ${
                          item.status === "CONFIRMED"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : item.status === "COMPLETED"
                            ? "bg-[#ffffe3]/15 text-[#ffffe3]"
                            : item.status === "CANCELLED"
                            ? "bg-[#ea301f]/20 text-[#ea301f]"
                            : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        {item.status}
                      </span>
                      {item.payment && (
                        <span className="border border-[#ffffe3]/20 px-2.5 py-1 text-[#d4d4d4]">
                          {item.payment.payment_method} · {item.payment.payment_status}
                        </span>
                      )}
                    </div>
                  </div>
                  <ScrollHairline color="bg-[#ffffe3]/15" />

                  <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                    <div className="flex items-center gap-2 font-mono-tech text-xs text-[#d4d4d4]">
                      <Calendar className="h-4 w-4 text-[#ea301f]" />
                      <span>{dateDisplay}</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono-tech text-xs text-[#d4d4d4]">
                      <Clock className="h-4 w-4 text-[#ea301f]" />
                      <span>{locked.join(" & ")} WIB</span>
                    </div>
                    <div className="font-mono-tech text-sm font-bold text-[#ffffe3] sm:text-right">
                      <ScrollCounter value={item.total_amount} prefix="Rp " />
                    </div>
                  </div>

                {item.haircut_description && (
                  <p className="mt-3 border-l-2 border-[#ea301f] bg-[#09080a] px-3 py-2 text-xs text-[#d4d4d4]">
                    Catatan model: {item.haircut_description}
                  </p>
                )}

                {item.products.length > 0 && (
                  <div className="mt-3 font-mono-tech text-xs text-[#a3a3a3]">
                    Produk Hair Care (ambil di tempat):{" "}
                    {item.products
                      .map((p) => `${p.product.name} ×${p.quantity}`)
                      .join(", ")}
                  </div>
                )}

                {item.cancelled_reason && (
                  <p className="mt-3 text-xs text-[#ea301f]">
                    Keterangan: {item.cancelled_reason}
                  </p>
                )}

                {(canUploadProof || canReschedule || item.status === "COMPLETED") && (
                  <div className="mt-5 flex flex-wrap gap-3 border-t border-[#ffffe3]/15 pt-4">
                    {item.status === "COMPLETED" && (
                      <Link
                        href={`/?service=${encodeURIComponent(item.service.name)}#tulis-testimoni`}
                        data-cursor="cta"
                        data-cursor-label="REVIEW →"
                        className="group inline-flex min-h-[44px] items-center gap-2 border border-dashed border-[#767676] bg-black px-4 py-2 font-mono-tech text-xs uppercase text-[#dfdfdf] transition-colors hover:border-[#EB0004] hover:text-white press-tactile"
                      >
                        <span>Tulis Testimoni</span>
                        <span className="text-[#EB0004] transition-transform duration-200 group-hover:translate-x-1">
                          →
                        </span>
                      </Link>
                    )}
                    {canUploadProof && (
                      <label
                        data-cursor="cta"
                        data-cursor-label="UPLOAD ↗"
                        className="cta-wipe relative overflow-hidden inline-flex min-h-[44px] cursor-pointer items-center gap-2 bg-[#ffffe3] px-4 py-2 font-mono-tech text-xs font-semibold uppercase text-[#09080a] press-tactile"
                      >
                        <span className="cta-wipe-bg absolute inset-0 translate-y-full bg-[#ea301f] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]" />
                        <span className="relative z-10 flex items-center gap-2 transition-colors duration-200 hover:text-[#ffffe3]">
                          <Upload className="h-4 w-4" />
                          {uploadingId === item.id
                            ? "Mengunggah..."
                            : item.payment?.payment_status === "REJECTED"
                            ? "Upload Ulang Bukti Bayar"
                            : "Upload Bukti Bayar"}
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png"
                          className="sr-only"
                          disabled={uploadingId === item.id}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleUploadProof(item.id, f);
                          }}
                        />
                      </label>
                    )}

                    {canReschedule && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => {
                          setReschedulingItem(item);
                          setNewDate(dateDisplay);
                          setNewSlot("");
                        }}
                        data-cursor="cta"
                        data-cursor-label="UBAH JAM"
                        className="bh-diag-hover inline-flex min-h-[44px] items-center gap-2 border border-[#ffffe3]/25 bg-[#09080a] px-4 py-2 font-mono-tech text-xs uppercase text-[#ffffe3] press-tactile"
                      >
                        Ubah Jadwal (Reschedule)
                      </motion.button>
                    )}
                  </div>
                )}
                </article>
              </ScrollMorphCard>
            );
          })}
        </div>
      )}

      {/* Reschedule Modal (Smooth AnimatePresence Spring Enter/Exit) */}
      <AnimatePresence>
        {reschedulingItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#09080a]/80 p-4 backdrop-blur-sm"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onSubmit={handleConfirmReschedule}
              className="viewfinder-hover relative w-full max-w-md border border-[#ffffe3]/25 bg-[#171717] p-6 space-y-5"
            >
              <ViewfinderCrosshairs />
              <div className="border-b border-[#262626] pb-3">
                <span className="font-mono-tech text-[11px] uppercase text-[#ea301f]">
                  Reschedule {reschedulingItem.booking_code}
                </span>
                <h3 className="mt-1 font-display text-xl font-bold text-[#ffffe3]">
                  Pilih Tanggal &amp; Jam Baru
                </h3>
                <p className="mt-1 text-xs text-[#a3a3a3]">
                  Minimal 1 jam sebelum jadwal lama dimulai.
                </p>
              </div>

              <div>
                <label className="mb-1.5 block font-mono-tech text-xs uppercase text-[#a3a3a3]">
                  Tanggal Baru
                </label>
                <select
                  value={newDate}
                  onChange={(e) => {
                    setNewDate(e.target.value);
                    setNewSlot("");
                  }}
                  className="min-h-[44px] w-full border border-[#4d4d4d] bg-[#0f0f0f] px-3 py-2 text-base text-[#ffffe3] focus:border-[#ea301f] focus:outline-none"
                >
                  {dateChoices.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-mono-tech text-xs uppercase text-[#a3a3a3]">
                  Slot Tersedia
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {availableSlots.map((s) => {
                    const isNewChosen = newSlot === s.time_slot;
                    return (
                      <motion.button
                        key={s.time_slot}
                        type="button"
                        disabled={!s.available}
                        whileHover={s.available ? { y: -2, scale: 1.03 } : undefined}
                        whileTap={s.available ? { scale: 0.94 } : undefined}
                        onClick={() => setNewSlot(s.time_slot)}
                        className={`relative min-h-[44px] overflow-hidden border font-mono-tech text-xs press-tactile ${
                          !s.available
                            ? "border-[#262626] bg-[#0f0f0f] text-[#737373] opacity-40"
                            : isNewChosen
                            ? "border-[#ea301f] text-[#ffffe3]"
                            : "border-[#4d4d4d] bg-[#0f0f0f] text-[#ffffe3] hover:border-[#ffffe3]"
                        }`}
                      >
                        {isNewChosen && (
                          <motion.span
                            layoutId="reschedule-slot-active"
                            transition={{ type: "spring", stiffness: 360, damping: 28 }}
                            className="absolute inset-0 bg-[#ea301f]"
                          />
                        )}
                        <span className="relative z-10">{s.time_slot}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setReschedulingItem(null)}
                  className="bh-diag-hover min-h-[44px] flex-1 border border-[#4d4d4d] font-mono-tech text-xs uppercase text-[#d4d4d4] press-tactile"
                >
                  Batal
                </motion.button>
                <motion.button
                  type="submit"
                  disabled={!newSlot || rescheduleSaving}
                  whileTap={{ scale: 0.96 }}
                  className="cta-wipe relative overflow-hidden min-h-[44px] flex-1 bg-[#fafafa] font-mono-tech text-xs font-semibold uppercase text-[#000000] disabled:opacity-40 press-tactile"
                >
                  <span className="cta-wipe-bg absolute inset-0 translate-y-full bg-[#ea301f] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]" />
                  <span className="relative z-10 transition-colors duration-200 hover:text-[#ffffe3]">
                    {rescheduleSaving ? "Menyimpan..." : "Simpan Jadwal"}
                  </span>
                </motion.button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}

export default function ReservationsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12">
          <div className="h-44 animate-pulse border border-[#ffffe3]/15 bg-[#111111]" />
        </div>
      }
    >
      <ReservationsContent />
    </Suspense>
  );
}
