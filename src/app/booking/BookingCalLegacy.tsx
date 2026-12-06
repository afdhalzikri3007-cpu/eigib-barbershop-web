"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  Minus,
  Plus,
  Scissors,
  Upload,
} from "lucide-react";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  RevealBlock,
  ScrollCounter,
  ScrollHairline,
  ScrollParallaxHeader,
  ViewfinderCrosshairs,
} from "@/components/MotionPrimitives";

interface ServiceItem {
  id: number;
  name: string;
  description: string | null;
  price: number;
  duration_minutes: number;
}

interface ProductItem {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
}

interface ShopStatus {
  is_open: boolean;
  announcement_message: string | null;
  open_time: string;
  close_time: string;
  break_slots: string[];
  bank_name: string | null;
  bank_account_number: string | null;
  bank_account_holder: string | null;
  qris_image_url: string | null;
}

interface SlotItem {
  time_slot: string;
  available: boolean;
  locked_slots?: string[];
  reason: "SHOP_CLOSED" | "PASSED" | "BLOCKED" | "OCCUPIED" | null;
}

interface CreatedReservation {
  id: number;
  booking_code: string;
  total_amount: number;
  status: string;
  payment: {
    payment_method: "TRANSFER" | "QRIS" | "CASH";
    payment_status: string;
    expires_at: string | null;
  } | null;
}

function getNext8WibDates() {
  const offsetMs = 7 * 60 * 60 * 1000;
  const nowWib = new Date(Date.now() + offsetMs);
  const dates: Array<{ ymd: string; dayShort: string; dayNum: string; monthShort: string }> = [];
  const dayNames = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

  for (let i = 0; i <= 7; i++) {
    const d = new Date(nowWib.getTime() + i * 24 * 60 * 60 * 1000);
    const ymd = d.toISOString().slice(0, 10);
    dates.push({
      ymd,
      dayShort: i === 0 ? "Hari Ini" : dayNames[d.getUTCDay()],
      dayNum: String(d.getUTCDate()).padStart(2, "0"),
      monthShort: monthNames[d.getUTCMonth()],
    });
  }
  return dates;
}

function formatRupiah(val: number) {
  return `Rp ${val.toLocaleString("id-ID")}`;
}

function BookingStudioInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedServiceId = Number(searchParams.get("serviceId") || 0);
  const preselectedDate = searchParams.get("date") || "";
  const preselectedSlot = searchParams.get("slot") || "";
  const preselectedNote = searchParams.get("note") || "";

  const dateChoices = useMemo(() => getNext8WibDates(), []);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [shop, setShop] = useState<ShopStatus | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  const [selectedServiceId, setSelectedServiceId] = useState<number>(0);
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    dateChoices.some((d) => d.ymd === preselectedDate)
      ? preselectedDate
      : dateChoices[0].ymd
  );
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<SlotItem | null>(null);

  const [step, setStep] = useState<"pick" | "confirm" | "payment">("pick");
  const [haircutDesc, setHaircutDesc] = useState(preselectedNote);
  const [productQty, setProductQty] = useState<Record<number, number>>({});
  const [paymentMethod, setPaymentMethod] = useState<"TRANSFER" | "QRIS" | "CASH">("TRANSFER");
  const [submitting, setSubmitting] = useState(false);

  const [createdReservation, setCreatedReservation] = useState<CreatedReservation | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [uploadingProof, setUploadingProof] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/services").then((r) => r.json()),
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/shop-status").then((r) => r.json()),
      fetch("/api/auth/me").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([srvJson, prdJson, shopJson, authJson]) => {
        const list: ServiceItem[] = srvJson?.data?.services || [];
        setServices(list);
        if (list.length > 0) {
          const validPreselect = list.find((s) => s.id === preselectedServiceId);
          setSelectedServiceId(validPreselect ? validPreselect.id : list[0].id);
        }
        setProducts(prdJson?.data?.products || []);
        setShop(shopJson?.data || null);
        setIsLoggedIn(Boolean(authJson?.success));
      })
      .catch(() => {
        toast.error("Gagal memuat data booking.");
      });
  }, [preselectedServiceId]);

  const loadSlots = useCallback(
    async (dateYmd: string, srvId: number) => {
      if (!srvId) return;
      setSlotsLoading(true);
      setSelectedSlot(null);
      try {
        const res = await fetch(`/api/slots?date=${dateYmd}&serviceId=${srvId}`, {
          cache: "no-store",
        });
        const json = await res.json();
        if (json.success) {
          const fetchedSlots: SlotItem[] = json.data.slots || [];
          setSlots(fetchedSlots);
          if (preselectedSlot && (!preselectedDate || dateYmd === preselectedDate)) {
            const matched = fetchedSlots.find(
              (s) => s.time_slot === preselectedSlot && s.available
            );
            if (matched) setSelectedSlot(matched);
          }
        }
      } catch {
        toast.error("Gagal memuat ketersediaan slot.");
      } finally {
        setSlotsLoading(false);
      }
    },
    [preselectedDate, preselectedSlot]
  );

  useEffect(() => {
    if (selectedServiceId && selectedDate) {
      const timer = setTimeout(() => {
        void loadSlots(selectedDate, selectedServiceId);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [selectedDate, selectedServiceId, loadSlots]);

  const activeService = services.find((s) => s.id === selectedServiceId) || null;

  const addonsTotal = useMemo(() => {
    return products.reduce((sum, p) => {
      const qty = productQty[p.id] || 0;
      return sum + p.price * qty;
    }, 0);
  }, [products, productQty]);

  const grandTotal = (activeService?.price || 0) + addonsTotal;

  function adjustQty(productId: number, delta: number, maxStock: number) {
    setProductQty((prev) => {
      const next = Math.max(0, Math.min(maxStock, (prev[productId] || 0) + delta));
      return { ...prev, [productId]: next };
    });
  }

  async function handleConfirmBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!activeService || !selectedSlot) return;

    if (!isLoggedIn) {
      toast.info("Silakan login atau daftar terlebih dahulu untuk mengunci jadwal.");
      router.push(`/login?redirect=${encodeURIComponent(`/booking?serviceId=${activeService.id}`)}`);
      return;
    }

    setSubmitting(true);
    try {
      const selectedAddons = Object.entries(productQty)
        .filter(([, qty]) => qty > 0)
        .map(([pid, quantity]) => ({ product_id: Number(pid), quantity }));

      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: activeService.id,
          booking_date: selectedDate,
          time_slot: selectedSlot.time_slot,
          haircut_description: haircutDesc.trim() || null,
          payment_method: paymentMethod,
          products: selectedAddons,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message || "Gagal membuat reservasi.");
        if (json?.error?.code === "SLOT_ALREADY_OCCUPIED") {
          setStep("pick");
          loadSlots(selectedDate, activeService.id);
        }
        return;
      }

      const created: CreatedReservation = json.data.reservation;
      setCreatedReservation(created);

      if (paymentMethod === "CASH") {
        toast.success(`Reservasi terkonfirmasi! Kode: ${created.booking_code}`);
        router.push("/reservations");
      } else {
        toast.success("Slot berhasil dikunci! Silakan unggah bukti pembayaran.");
        setStep("payment");
      }
    } catch {
      toast.error("Koneksi terputus saat mengirim booking.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUploadProof(e: React.FormEvent) {
    e.preventDefault();
    if (!createdReservation || !proofFile) {
      toast.error("Pilih foto bukti transfer (JPG/PNG) terlebih dahulu.");
      return;
    }

    setUploadingProof(true);
    try {
      const formData = new FormData();
      formData.append("file", proofFile);
      const res = await fetch(`/api/reservations/${createdReservation.id}/proof`, {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message || "Gagal mengunggah bukti bayar.");
        return;
      }

      toast.success("Bukti pembayaran diterima! Menunggu konfirmasi Owner.");
      router.push("/reservations");
    } catch {
      toast.error("Gagal mengunggah gambar.");
    } finally {
      setUploadingProof(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-8 sm:py-12">
      {/* Parallax Page Header + Optical Exposure Ruler */}
      <ScrollParallaxHeader
        eyebrow="[ RESERVASI ONLINE ]"
        title="Pilih Jadwal"
        accentWord="pangkas"
        exposureLabel="BOOKING // ENGINE"
        subtitle="Kunci kursi cukur secara real-time, tulis detail model potongan, dan tambahkan produk hair care."
        action={
          isLoggedIn === false ? (
            <Link
              href="/login?redirect=/booking"
              className="inline-flex min-h-[44px] items-center gap-2 border border-[#ffffe3]/25 bg-[#111111] px-4 py-2 font-mono-tech text-xs text-[#ffffe3] press-tactile hover:border-[#ea301f]"
            >
              Masuk Akun Pelanggan <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : undefined
        }
      />

      {/* Shop Closed Alert */}
      {shop && !shop.is_open && (
        <RevealBlock className="mb-6 flex items-start gap-3 border border-[#ea301f] bg-[#ea301f]/10 p-4">
          <AlertTriangle className="h-5 w-5 shrink-0 text-[#ea301f]" />
          <div>
            <p className="font-display text-base font-bold text-[#ffffe3]">
              Barbershop Sedang Tutup Sementara
            </p>
            <p className="mt-1 text-sm text-[#d4d4d4]">
              {shop.announcement_message ||
                "Pemesanan online dijeda sementara oleh Owner."}
            </p>
          </div>
        </RevealBlock>
      )}

      {/* Main Cal.com-Inspired Dark Elevated Card */}
      <RevealBlock delay={0.05}>
        <div className="viewfinder-hover relative overflow-hidden rounded-lg border border-[#262626] bg-[#171717]">
          <ViewfinderCrosshairs />
          <AnimatePresence mode="wait">
          {step === "pick" && (
            <motion.div
              key="step-pick"
              initial={{ opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 14 }}
              transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#262626]"
            >
              {/* PANEL 1: Ringkasan & Pilih Layanan (280px feel) */}
              <RevealBlock delay={0.04} className="p-5 sm:p-6 lg:col-span-4 space-y-5">
              <div className="flex items-center gap-3">
                <div className="relative h-8 w-8 overflow-hidden rounded-full border border-[#ffffe3]/30">
                  <Image src="/images/logo.jpg" alt="Eigib" fill sizes="32px" className="object-cover" />
                </div>
                <div>
                  <p className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
                    Eigib Barbershop
                  </p>
                  <p className="text-sm font-semibold text-[#ffffe3]">
                    Khibran Hawari
                  </p>
                </div>
              </div>

              <div>
                <label className="mb-2 block font-mono-tech text-xs uppercase text-[#a3a3a3]">
                  1. Pilih Layanan
                </label>
                <select
                  value={selectedServiceId}
                  onChange={(e) => setSelectedServiceId(Number(e.target.value))}
                  className="min-h-[48px] w-full rounded-md border border-[#4d4d4d] bg-[#0f0f0f] px-3 py-2 text-base text-[#ffffe3] focus:border-[#fafafa] focus:outline-none"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} — {formatRupiah(s.price)} ({s.duration_minutes}m)
                    </option>
                  ))}
                </select>
              </div>

              {activeService && (
                <div className="space-y-2.5 border-t border-[#262626] pt-4 text-sm text-[#d4d4d4]">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#a3a3a3]">
                      <Clock className="h-4 w-4" /> Estimasi Durasi
                    </span>
                    <span className="font-mono-tech font-semibold text-[#ffffe3]">
                      {activeService.duration_minutes} Menit
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#a3a3a3]">
                      <Scissors className="h-4 w-4" /> Tarif Layanan
                    </span>
                    <span className="font-mono-tech font-bold text-[#ffffe3]">
                      <ScrollCounter value={activeService.price} prefix="Rp " />
                    </span>
                  </div>
                  <div className="flex items-start gap-2 pt-1 text-xs text-[#a3a3a3]">
                    <MapPin className="h-4 w-4 shrink-0 text-[#ea301f]" />
                    <span>Jl. Mangga 1 No. 206, Belimbing, Padang</span>
                  </div>
                  {activeService.duration_minutes > 60 && (
                    <p className="rounded-md border border-[#4d4d4d] bg-[#0f0f0f] p-2.5 text-xs text-[#d4d4d4]">
                      Layanan 120 menit mengunci 2 slot aktif. Jika mulai sebelum
                      istirahat sholat (12/15/18), pengerjaan dilanjutkan setelah
                      istirahat. Slot 21:00 tetap dilayani sampai selesai.
                    </p>
                  )}
                </div>
              )}
            </RevealBlock>

            {/* PANEL 2: Kalender Tanggal H+0 .. H+7 */}
            <RevealBlock delay={0.1} className="p-5 sm:p-6 lg:col-span-4">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-mono-tech text-xs uppercase text-[#a3a3a3]">
                  2. Pilih Tanggal (H+7)
                </span>
                <CalendarDays className="h-4 w-4 text-[#a3a3a3]" />
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
                {dateChoices.map((d, dIdx) => {
                  const isSelected = selectedDate === d.ymd;
                  return (
                    <motion.button
                      key={d.ymd}
                      type="button"
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.1 }}
                      whileHover={{ y: -3, scale: 1.02 }}
                      whileTap={{ scale: 0.94 }}
                      transition={{ duration: 0.25, delay: Math.min(dIdx * 0.03, 0.2) }}
                      onClick={() => setSelectedDate(d.ymd)}
                      data-cursor="cta"
                      data-cursor-label={`${d.dayNum} ${d.monthShort}`}
                      className={`relative flex min-h-[60px] flex-col items-start justify-center overflow-hidden rounded-lg border-2 px-3.5 py-2 text-left transition-colors press-tactile ${
                        isSelected
                          ? "border-[#fafafa] text-[#000000]"
                          : "border-transparent bg-[#404040] text-[#fafafa] md:hover:border-[#fafafa]"
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="booking-date-active"
                          transition={{ type: "spring", stiffness: 360, damping: 28 }}
                          className="absolute inset-0 bg-[#fafafa]"
                        />
                      )}
                      <span
                        className={`relative z-10 font-mono-tech text-[11px] uppercase ${
                          isSelected ? "text-[#000000]/70" : "text-[#d4d4d4]"
                        }`}
                      >
                        {d.dayShort}
                      </span>
                      <span className="relative z-10 font-display text-base font-bold tabular-nums">
                        {d.dayNum} {d.monthShort}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {shop && shop.break_slots.length > 0 && (
                <p className="mt-4 font-mono-tech text-[11px] text-[#a3a3a3]">
                  Jam Istirahat Sholat: {shop.break_slots.join(", ")} WIB
                </p>
              )}
            </RevealBlock>

            {/* PANEL 3: Daftar Slot Jam Real-Time */}
            <RevealBlock delay={0.16} className="p-5 sm:p-6 lg:col-span-4 flex flex-col justify-between">
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-mono-tech text-xs uppercase text-[#a3a3a3]">
                    3. Pilih Jam Tersedia
                  </span>
                  <span className="font-mono-tech text-xs text-[#ffffe3]">
                    {selectedDate}
                  </span>
                </div>

                {slotsLoading ? (
                  <div className="grid grid-cols-2 gap-2">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <div
                        key={i}
                        className="h-11 animate-pulse rounded-[10px] border border-[#262626] bg-[#0f0f0f]"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {slots.map((slot, sIdx) => {
                      const isChosen = selectedSlot?.time_slot === slot.time_slot;
                      return (
                        <motion.button
                          key={slot.time_slot}
                          type="button"
                          disabled={!slot.available}
                          initial={{ opacity: 0, scale: 0.96 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true, amount: 0.1 }}
                          whileHover={slot.available ? { y: -2, scale: 1.03 } : undefined}
                          whileTap={slot.available ? { scale: 0.94 } : undefined}
                          transition={{ duration: 0.22, delay: Math.min(sIdx * 0.02, 0.2) }}
                          onClick={() => setSelectedSlot(slot)}
                          data-cursor={slot.available ? "cta" : undefined}
                          data-cursor-label={slot.available ? slot.time_slot : undefined}
                          className={`relative min-h-[44px] overflow-hidden rounded-[10px] border px-3 py-2 font-mono-tech text-sm font-medium transition-colors press-tactile ${
                            !slot.available
                              ? "cursor-not-allowed border-[#262626] bg-[#0f0f0f] text-[#737373] opacity-40 line-through"
                              : isChosen
                              ? "border-[#ea301f] text-[#ffffe3]"
                              : "border-[#4d4d4d] bg-[#0f0f0f] text-[#d4d4d4] md:hover:border-[#fafafa] md:hover:bg-[#171717] md:hover:text-[#fafafa]"
                          }`}
                        >
                          {isChosen && (
                            <motion.span
                              layoutId="booking-slot-active"
                              transition={{ type: "spring", stiffness: 360, damping: 28 }}
                              className="absolute inset-0 bg-[#ea301f]"
                            />
                          )}
                          <span className="relative z-10">{slot.time_slot}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="mt-6 border-t border-[#262626] pt-4">
                {selectedSlot && (
                  <motion.p
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={selectedSlot.time_slot}
                    className="mb-3 font-mono-tech text-xs text-[#d4d4d4]"
                  >
                    Slot dikunci:{" "}
                    <span className="text-[#ffffe3] font-semibold">
                      {(selectedSlot.locked_slots || [selectedSlot.time_slot]).join(" & ")} WIB
                    </span>
                  </motion.p>
                )}
                <motion.button
                  type="button"
                  disabled={!selectedSlot || !shop?.is_open}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setStep("confirm")}
                  data-cursor="cta"
                  data-cursor-label="LANJUT →"
                  className="cta-wipe relative overflow-hidden flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#fafafa] px-4 py-3 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#000000] press-tactile disabled:opacity-35 disabled:cursor-not-allowed"
                >
                  <span className="cta-wipe-bg absolute inset-0 translate-y-full bg-[#ea301f] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]" />
                  <span className="relative z-10 flex items-center gap-2 transition-colors duration-200 hover:text-[#ffffe3]">
                    Lanjut Isi Detail &amp; Produk <ArrowRight className="h-4 w-4" />
                  </span>
                </motion.button>
              </div>
            </RevealBlock>
          </motion.div>
        )}

        {/* STEP 2: 2-Column Confirmation (Cal.com collapse pattern) */}
        {step === "confirm" && activeService && selectedSlot && (
          <motion.form
            key="step-confirm"
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
            onSubmit={handleConfirmBooking}
            className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#262626]"
          >
            {/* Left Pinned Summary */}
            <div className="p-6 lg:col-span-5 space-y-5 bg-[#111111]">
              <button
                type="button"
                onClick={() => setStep("pick")}
                className="inline-flex min-h-[40px] items-center gap-2 font-mono-tech text-xs text-[#a3a3a3] hover:text-[#ffffe3]"
              >
                <ArrowLeft className="h-4 w-4" /> Ubah Jadwal / Layanan
              </button>

              <div className="border-t border-[#262626] pt-4 space-y-3">
                <span className="font-mono-tech text-[11px] uppercase text-[#ea301f]">
                  Ringkasan Jadwal
                </span>
                <h2 className="font-display text-2xl font-bold text-[#ffffe3]">
                  {activeService.name}
                </h2>
                <div className="space-y-1.5 font-mono-tech text-xs text-[#d4d4d4]">
                  <p>
                    Tanggal: <span className="text-[#ffffe3]">{selectedDate}</span>
                  </p>
                  <p>
                    Jam:{" "}
                    <span className="text-[#ffffe3]">
                      {(selectedSlot.locked_slots || [selectedSlot.time_slot]).join(" & ")} WIB
                    </span>
                  </p>
                  <p>
                    Durasi: <span className="text-[#ffffe3]">{activeService.duration_minutes} menit</span>
                  </p>
                </div>
              </div>

              <div className="border-t border-[#262626] pt-4 space-y-2 font-mono-tech text-xs">
                <div className="flex justify-between text-[#a3a3a3]">
                  <span>Biaya Layanan</span>
                  <span className="text-[#ffffe3]">{formatRupiah(activeService.price)}</span>
                </div>
                <div className="flex justify-between text-[#a3a3a3]">
                  <span>Produk Hair Care (Ambil di Tempat)</span>
                  <span className="text-[#ffffe3]">{formatRupiah(addonsTotal)}</span>
                </div>
                <div className="flex justify-between border-t border-[#262626] pt-3 text-base font-bold text-[#ffffe3]">
                  <span>Total Tagihan</span>
                  <span className="text-[#ea301f]">
                    <ScrollCounter value={grandTotal} prefix="Rp " />
                  </span>
                </div>
                <ScrollHairline className="mt-2" color="bg-[#ffffe3]/10" />
              </div>
            </div>

            {/* Right Haircut Notes + Add-ons + Payment Method */}
            <div className="p-6 lg:col-span-7 space-y-6">
              <div>
                <label className="mb-2 block font-mono-tech text-xs uppercase text-[#a3a3a3]">
                  Catatan Model Potongan Rambut (Opsional)
                </label>
                <textarea
                  rows={3}
                  value={haircutDesc}
                  onChange={(e) => setHaircutDesc(e.target.value)}
                  placeholder="Misal: Two-block fade samping tipis, bagian atas dirapikan sedikit saja."
                  className="w-full rounded-md border border-[#4d4d4d] bg-[#0f0f0f] p-3 text-base text-[#ffffe3] placeholder:text-[#737373] focus:border-[#fafafa] focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono-tech text-xs uppercase text-[#a3a3a3]">
                    Tambah Produk Hair Care (Opsional · Diambil Setelah Cukur)
                  </span>
                </div>
                <div className="space-y-2">
                  {products.map((p, pIdx) => {
                    const qty = productQty[p.id] || 0;
                    const out = p.stock <= 0;
                    return (
                      <RevealBlock key={p.id} delay={Math.min(pIdx * 0.04, 0.2)}>
                        <div className="mugen-card flex items-center justify-between gap-3 rounded-md border border-[#262626] bg-[#0f0f0f] px-3.5 py-2.5 md:hover:border-[#ea301f]/60">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#ffffe3] truncate">
                            {p.name}
                          </p>
                          <p className="font-mono-tech text-xs text-[#a3a3a3]">
                            {formatRupiah(p.price)} ·{" "}
                            {out ? "Stok habis" : `Tersedia ${p.stock}`}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <motion.button
                            type="button"
                            disabled={qty <= 0}
                            whileTap={{ scale: 0.85 }}
                            onClick={() => adjustQty(p.id, -1, p.stock)}
                            aria-label={`Kurangi ${p.name}`}
                            className="flex h-10 w-10 items-center justify-center rounded-md border border-[#4d4d4d] bg-[#171717] text-[#ffffe3] transition-colors hover:border-[#ea301f] hover:text-[#ea301f] disabled:opacity-30 press-tactile"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </motion.button>
                          <AnimatePresence mode="popLayout" initial={false}>
                            <motion.span
                              key={qty}
                              initial={{ opacity: 0, y: -6, scale: 0.85 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 6, scale: 0.85 }}
                              transition={{ duration: 0.16 }}
                              className="w-6 text-center font-mono-tech text-sm font-bold text-[#ffffe3] tabular-nums"
                            >
                              {qty}
                            </motion.span>
                          </AnimatePresence>
                          <motion.button
                            type="button"
                            disabled={out || qty >= p.stock}
                            whileTap={{ scale: 0.85 }}
                            onClick={() => adjustQty(p.id, 1, p.stock)}
                            aria-label={`Tambah ${p.name}`}
                            className="flex h-10 w-10 items-center justify-center rounded-md border border-[#4d4d4d] bg-[#171717] text-[#ffffe3] transition-colors hover:border-[#ea301f] hover:text-[#ea301f] disabled:opacity-30 press-tactile"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </motion.button>
                        </div>
                      </div>
                    </RevealBlock>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="mb-2 block font-mono-tech text-xs uppercase text-[#a3a3a3]">
                  Metode Pembayaran
                </span>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(
                    [
                      { id: "TRANSFER", label: "Transfer Bank", hint: "Upload bukti (60m)" },
                      { id: "QRIS", label: "QRIS", hint: "Scan & upload bukti" },
                      { id: "CASH", label: "Bayar di Tempat", hint: "Maks. 1 booking aktif" },
                    ] as const
                  ).map((m) => {
                    const active = paymentMethod === m.id;
                    return (
                      <motion.button
                        key={m.id}
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setPaymentMethod(m.id)}
                        data-cursor="cta"
                        data-cursor-label={m.id}
                        className={`relative min-h-[56px] overflow-hidden rounded-md border p-3 text-left transition-colors press-tactile ${
                          active
                            ? "border-[#ea301f] bg-[#ea301f]/15 text-[#ffffe3]"
                            : "border-[#4d4d4d] bg-[#0f0f0f] text-[#d4d4d4] hover:border-[#ffffe3]/50"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="booking-payment-indicator"
                            transition={{ type: "spring", stiffness: 360, damping: 28 }}
                            className="absolute inset-x-0 top-0 h-[2.5px] bg-[#ea301f]"
                          />
                        )}
                        <p className="font-mono-tech text-xs font-bold uppercase">
                          {m.label}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#a3a3a3]">
                          {m.hint}
                        </p>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={submitting}
                whileTap={{ scale: 0.98 }}
                data-cursor="cta"
                data-cursor-label="BOOK NOW ↗"
                className="cta-wipe relative overflow-hidden flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#fafafa] px-5 py-3 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#000000] press-tactile disabled:opacity-50"
              >
                <span className="cta-wipe-bg absolute inset-0 translate-y-full bg-[#ea301f] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]" />
                <span className="relative z-10 flex items-center gap-2 transition-colors duration-200 hover:text-[#ffffe3]">
                  {submitting
                    ? "Memproses Reservasi..."
                    : paymentMethod === "CASH"
                    ? "Konfirmasi Booking Sekarang"
                    : "Kunci Slot & Lanjut Pembayaran"}
                  <ArrowRight className="h-4 w-4" />
                </span>
              </motion.button>
            </div>
          </motion.form>
        )}

        {/* STEP 3: Payment Instruction & Upload Proof (for TRANSFER / QRIS) */}
        {step === "payment" && createdReservation && (
          <motion.form
            key="step-payment"
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
            onSubmit={handleUploadProof}
            className="p-6 sm:p-8 max-w-2xl mx-auto space-y-6"
          >
              <div className="flex items-start gap-3 border-b border-[#262626] pb-5">
                <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400" />
                <div>
                  <span className="font-mono-tech text-xs uppercase text-[#ea301f]">
                    Kode Booking: {createdReservation.booking_code}
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-bold text-[#ffffe3]">
                    Selesaikan Pembayaran dalam 60 Menit
                  </h2>
                  <p className="mt-1 text-sm text-[#a3a3a3]">
                    Slot Anda terkunci sementara. Unggah foto/screenshot bukti transfer
                    agar diverifikasi Owner.
                  </p>
                </div>
              </div>

              <div className="rounded-md border border-[#4d4d4d] bg-[#0f0f0f] p-4 space-y-2 font-mono-tech text-xs">
                <div className="flex justify-between">
                  <span className="text-[#a3a3a3]">Total Pembayaran</span>
                  <span className="text-base font-bold text-[#ea301f]">
                    <ScrollCounter value={createdReservation.total_amount} prefix="Rp " />
                  </span>
                </div>
                {shop?.bank_name && (
                  <div className="flex justify-between">
                    <span className="text-[#a3a3a3]">Bank / Rekening</span>
                    <span className="text-[#ffffe3]">
                      {shop.bank_name} · {shop.bank_account_number}
                    </span>
                  </div>
                )}
                {shop?.bank_account_holder && (
                  <div className="flex justify-between">
                    <span className="text-[#a3a3a3]">Atas Nama</span>
                    <span className="text-[#ffffe3]">{shop.bank_account_holder}</span>
                  </div>
                )}
                {paymentMethod === "QRIS" && (
                  <div className="pt-3 flex flex-col items-center gap-2">
                    <Image
                      src={shop?.qris_image_url || "/images/qris-draft.svg"}
                      alt="QRIS Eigib Barbershop"
                      width={220}
                      height={220}
                      className="border border-[#4d4d4d] bg-white p-2"
                    />
                    {!shop?.qris_image_url && (
                      <span className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
                        Draft QRIS — Belum diunggah admin
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="mb-2 block font-mono-tech text-xs uppercase text-[#a3a3a3]">
                  Unggah Bukti Pembayaran (JPG / PNG, Maks. 5 MB)
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  required
                  onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                  className="block w-full rounded-md border border-[#4d4d4d] bg-[#0f0f0f] p-3 text-sm text-[#ffffe3] file:mr-4 file:border-0 file:bg-[#ffffe3] file:px-3 file:py-1.5 file:font-mono-tech file:text-xs file:font-semibold file:text-[#09080a]"
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <motion.button
                  type="submit"
                  disabled={uploadingProof}
                  whileTap={{ scale: 0.98 }}
                  data-cursor="cta"
                  data-cursor-label="UPLOAD ↗"
                  className="cta-wipe relative overflow-hidden flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-md bg-[#fafafa] px-5 py-3 font-mono-tech text-xs font-semibold uppercase text-[#000000] press-tactile disabled:opacity-50"
                >
                  <span className="cta-wipe-bg absolute inset-0 translate-y-full bg-[#ea301f] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]" />
                  <span className="relative z-10 flex items-center gap-2 transition-colors duration-200 hover:text-[#ffffe3]">
                    <Upload className="h-4 w-4" />
                    {uploadingProof ? "Mengunggah..." : "Kirim Bukti Pembayaran"}
                  </span>
                </motion.button>
                <Link
                  href="/reservations"
                  data-cursor="cta"
                  data-cursor-label="TIKET →"
                  className="bh-diag-hover flex min-h-[48px] items-center justify-center rounded-md border border-[#4d4d4d] px-5 py-3 font-mono-tech text-xs uppercase text-[#d4d4d4] press-tactile"
                >
                  Upload Nanti di Tiket Saya
                </Link>
              </div>
            </motion.form>
        )}
          </AnimatePresence>
        </div>
      </RevealBlock>
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1200px] px-4 py-12">
          <div className="h-96 animate-pulse rounded-lg border border-[#262626] bg-[#171717]" />
        </div>
      }
    >
      <BookingStudioInner />
    </Suspense>
  );
}
