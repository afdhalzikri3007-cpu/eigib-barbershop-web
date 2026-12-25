"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, Minus, Plus, Upload } from "lucide-react";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Booking3DBackdrop } from "@/components/booking/Booking3DBackdrop";
import { BookingDropdownField } from "@/components/booking/BookingDropdownField";
import { BookingNoteTextarea } from "@/components/booking/BookingNoteTextarea";
import { Interactive3DShears } from "@/components/booking/Interactive3DShears";
import {
  ScrollCounter,
  ScrollDepthStage,
  ScrollHairline,
  ScrollMorphCard,
  ScrollMovingSectionBg,
  ScrollParallaxLayer,
  ViewfinderCrosshairs,
} from "@/components/motion/MotionPrimitives";
import { getUpcomingWibDates } from "@/lib/datetime";
import { formatRupiah } from "@/lib/format";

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
    payment_method: "TRANSFER" | "QRIS";
    payment_status: string;
    expires_at: string | null;
  } | null;
}

function EyebrowScissorsSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 26 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="5.5" cy="5.5" r="3.5" stroke="#FF7723" strokeWidth="1.6" />
      <circle cx="5.5" cy="14.5" r="3.5" stroke="#FF7723" strokeWidth="1.6" />
      <path
        d="M8.5 7.2L24 16M8.5 12.8L24 4"
        stroke="#FF7723"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="14.2" cy="10" r="1.2" fill="#FF7723" />
    </svg>
  );
}

function BookingStudioInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const shouldReduce = useReducedMotion();

  const preselectedServiceId = Number(searchParams.get("serviceId") || 0);
  const preselectedDate = searchParams.get("date") || "";
  const preselectedSlot = searchParams.get("slot") || "";
  const preselectedNote = searchParams.get("note") || "";

  const dateChoices = useMemo(() => getUpcomingWibDates(7), []);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [shop, setShop] = useState<ShopStatus | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [userPhone, setUserPhone] = useState<string>("");
  const [waInput, setWaInput] = useState<string>("");
  const [savingWa, setSavingWa] = useState(false);

  const [selectedServiceId, setSelectedServiceId] = useState<number>(0);
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    dateChoices.some((d) => d.ymd === preselectedDate)
      ? preselectedDate
      : dateChoices[0].ymd
  );
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<SlotItem | null>(null);

  const [step, setStep] = useState<"form" | "payment">("form");
  const [haircutDescription, setHaircutDescription] = useState(preselectedNote);
  const [showAddons, setShowAddons] = useState(false);
  const [productQuantities, setProductQuantities] = useState<Record<number, number>>({});
  const [paymentMethod, setPaymentMethod] = useState<"TRANSFER" | "QRIS">("TRANSFER");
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
      .then(([servicesJson, productsJson, shopJson, authJson]) => {
        const list: ServiceItem[] = servicesJson?.data?.services || [];
        setServices(list);
        if (list.length > 0) {
          const validPreselect = list.find((s) => s.id === preselectedServiceId);
          setSelectedServiceId(validPreselect ? validPreselect.id : list[0].id);
        }
        setProducts(productsJson?.data?.products || []);
        setShop(shopJson?.data || null);
        const logged = Boolean(authJson?.success);
        setIsLoggedIn(logged);
        if (logged && authJson?.data?.user) {
          setUserPhone(authJson.data.user.phone || "-");
        }
      })
      .catch(() => {
        toast.error("Gagal memuat data booking.");
      });
  }, [preselectedServiceId]);

  const loadSlots = useCallback(
    async (dateYmd: string, serviceId: number) => {
      if (!serviceId) return;
      setSlotsLoading(true);
      setSelectedSlot(null);
      try {
        const res = await fetch(`/api/slots?date=${dateYmd}&serviceId=${serviceId}`, {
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
  const activeDateLabel =
    dateChoices.find((d) => d.ymd === selectedDate)?.label || selectedDate;

  const addonsTotal = useMemo(() => {
    return products.reduce((sum, product) => {
      const quantity = productQuantities[product.id] || 0;
      return sum + product.price * quantity;
    }, 0);
  }, [products, productQuantities]);

  const totalAddonCount = useMemo(
    () => Object.values(productQuantities).reduce((a, b) => a + b, 0),
    [productQuantities]
  );

  const grandTotal = (activeService?.price || 0) + addonsTotal;

  function adjustQuantity(productId: number, delta: number, maxStock: number) {
    setProductQuantities((prev) => {
      const next = Math.max(0, Math.min(maxStock, (prev[productId] || 0) + delta));
      return { ...prev, [productId]: next };
    });
  }

  const needsWhatsApp =
    isLoggedIn === true &&
    (!userPhone ||
      userPhone.trim() === "-" ||
      !/^(\+62|62|0)8[1-9][0-9]{6,11}$/.test(userPhone.trim()));

  async function handleSaveWhatsApp() {
    const trimmed = waInput.trim();
    if (!/^(\+62|62|0)8[1-9][0-9]{6,11}$/.test(trimmed)) {
      toast.error("Nomor WhatsApp tidak valid (contoh: 081234567890).");
      return;
    }
    setSavingWa(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: trimmed }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message || "Gagal menyimpan nomor WhatsApp.");
        return;
      }
      setUserPhone(json.data.user.phone);
      toast.success("Nomor WhatsApp tersimpan! Anda bisa melanjutkan booking.");
    } catch {
      toast.error("Koneksi terputus saat menyimpan nomor WhatsApp.");
    } finally {
      setSavingWa(false);
    }
  }

  async function handleConfirmBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!activeService || !selectedSlot) {
      toast.error("Pilih jam slot yang tersedia terlebih dahulu.");
      return;
    }

    if (!isLoggedIn) {
      toast.info("Silakan login atau daftar terlebih dahulu untuk mengunci jadwal.");
      router.push(
        `/login?redirect=${encodeURIComponent(`/booking?serviceId=${activeService.id}`)}`
      );
      return;
    }

    if (needsWhatsApp) {
      toast.error("Lengkapi nomor WhatsApp aktif Anda terlebih dahulu sebelum booking.");
      return;
    }

    setSubmitting(true);
    try {
      const selectedAddons = Object.entries(productQuantities)
        .filter(([, quantity]) => quantity > 0)
        .map(([productId, quantity]) => ({ product_id: Number(productId), quantity }));

      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: activeService.id,
          booking_date: selectedDate,
          time_slot: selectedSlot.time_slot,
          haircut_description: haircutDescription.trim() || null,
          payment_method: paymentMethod,
          products: selectedAddons,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message || "Gagal membuat reservasi.");
        if (json?.error?.code === "SLOT_ALREADY_OCCUPIED") {
          loadSlots(selectedDate, activeService.id);
        }
        return;
      }

      const created: CreatedReservation = json.data.reservation;
      setCreatedReservation(created);

      toast.success("Slot berhasil dikunci! Silakan unggah bukti pembayaran.");
      setStep("payment");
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
    <Booking3DBackdrop>
      <ScrollMovingSectionBg watermark="BOOKING" accent="#FF7723" direction={1} />
      <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-col items-center px-4 sm:px-8 lg:px-12">
        {/* TOP CENTERED ASTROX HEADER WITH SCROLL PARALLAX */}
        <ScrollParallaxLayer offsetY={[0, -22]} className="flex flex-col items-center text-center select-none">
          <div className="mb-3 flex items-center gap-2">
            <EyebrowScissorsSvg className="h-[16px] sm:h-[18px] lg:h-[20px] w-auto" />
            <span className="font-fc-condensed text-[18px] font-normal uppercase leading-[22px] tracking-[-0.02em] text-[#ffffe3]/85">
              BOOKING
            </span>
          </div>

          <h1 className="font-fc-condensed text-[42px] sm:text-[76px] md:text-[96px] lg:text-[140px] font-normal uppercase leading-[0.9] lg:leading-[140px] tracking-[-0.04em] text-[#ffffe3]">
            WE ARE AVAILABLE
          </h1>

          <p className="mt-3 max-w-[481px] text-[16px] sm:text-[20px] lg:text-[24px] font-normal leading-[1.6] tracking-[-0.02em] text-[#ffffe3]/75">
            Berdedikasi Memberikan Potongan Presisi &amp; Pelayanan Terbaik
          </p>

          {isLoggedIn === false && (
            <Link
              href="/login?redirect=/booking"
              className="mt-5 inline-flex min-h-[44px] items-center gap-3 border border-[#FF7723]/60 bg-[#09080a] px-5 py-2 font-fc-condensed text-[18px] uppercase tracking-[0.04em] text-[#FF7723] transition-colors hover:bg-[#FF7723] hover:text-[#09080a] press-tactile"
            >
              <span>Masuk Akun Pelanggan Sebelum Booking</span>
              <span>↗</span>
            </Link>
          )}
        </ScrollParallaxLayer>

        {/* Shop Closed Banner */}
        {shop && !shop.is_open && (
          <div className="mt-8 flex w-full max-w-[1472px] items-start gap-3 border border-[#ea301f] bg-[#ea301f]/10 p-4">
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
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === "form" ? (
            /* MAIN 3-PART ASTROX LAYOUT */
            <motion.div
              key="astrox-booking-form"
              initial={shouldReduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="relative mt-12 flex w-full max-w-[1472px] flex-col items-start justify-between gap-12 lg:mt-16 lg:flex-row lg:items-center lg:gap-8"
            >
              {/* LEFT COLUMN: OPENING TIME & CLOSING / LIVE SUMMARY */}
              <ScrollMorphCard className="z-10 flex w-full shrink-0 flex-col items-start justify-between gap-8 py-0 lg:w-[380px] lg:gap-[32px] lg:py-[24px] xl:w-[410px]">
                <div className="flex w-full flex-col items-start gap-4 lg:gap-[20px]">
                  <h2 className="font-fc-condensed text-[36px] sm:text-[42px] lg:text-[48px] font-normal uppercase leading-[1.1] tracking-[-0.01em] text-[#ffffe3]">
                    OPENING TIME
                  </h2>

                  <div className="flex w-full flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span className="text-[14px] sm:text-[18px] lg:text-[20px] font-medium leading-[1.4] tracking-[-0.02em] text-[#ffffe3]/60">
                      Senin – Minggu
                    </span>
                    <span className="font-fc-condensed text-[18px] sm:text-[22px] lg:text-[24px] font-normal uppercase leading-[1.1] tracking-[-0.02em] text-[#ffffe3]/90 tabular-nums">
                      {shop ? `${shop.open_time} – ${shop.close_time} WIB` : "09:00 – 21:00 WIB"}
                    </span>
                  </div>

                  <div className="flex w-full flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span className="text-[14px] sm:text-[18px] lg:text-[20px] font-medium leading-[1.4] tracking-[-0.02em] text-[#ffffe3]/60">
                      Jeda Sholat Wajib
                    </span>
                    <span className="font-fc-condensed text-[18px] sm:text-[22px] lg:text-[24px] font-normal uppercase leading-[1.1] tracking-[-0.02em] text-[#ffffe3]/90 tabular-nums">
                      {shop && shop.break_slots.length > 0
                        ? `${shop.break_slots.join(" · ")} WIB`
                        : "12:00 · 15:00 · 18:00 WIB"}
                    </span>
                  </div>
                </div>

                {/* Hairline Divider */}
                <ScrollHairline color="bg-[#ffffe3]/15" />

                <div className="flex w-full flex-col items-start gap-4 lg:gap-[20px]">
                  <h2 className="font-fc-condensed text-[34px] sm:text-[42px] lg:text-[48px] font-normal uppercase leading-[1.1] tracking-[-0.01em] text-[#ffffe3]">
                    RINGKASAN SESI
                  </h2>

                  <div className="flex w-full flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span className="text-[14px] sm:text-[18px] lg:text-[20px] font-medium leading-[1.4] tracking-[-0.02em] text-[#ffffe3]/60">
                      Barber &amp; Kursi
                    </span>
                    <span className="font-fc-condensed text-[18px] sm:text-[22px] lg:text-[24px] font-normal uppercase leading-[1.1] tracking-[-0.02em] text-[#ffffe3]/90">
                      KHIBRAN HAWARI · 1 KURSI
                    </span>
                  </div>

                  {activeService && (
                    <div className="flex w-full flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <span className="text-[14px] sm:text-[18px] lg:text-[20px] font-medium leading-[1.4] tracking-[-0.02em] text-[#ffffe3]/60">
                        Durasi &amp; Lokasi
                      </span>
                      <span className="font-fc-condensed text-[18px] sm:text-[22px] lg:text-[24px] font-normal uppercase leading-[1.1] tracking-[-0.02em] text-[#ffffe3]/90">
                        {activeService.duration_minutes} MENIT · PADANG
                      </span>
                    </div>
                  )}

                  <div className="flex w-full items-center justify-between gap-4 border-t border-[#ffffe3]/15 pt-4">
                    <span className="text-[16px] sm:text-[18px] lg:text-[20px] font-medium leading-[1.4] tracking-[-0.02em] text-[#ffffe3]">
                      Total Tagihan
                    </span>
                    <span className="font-fc-condensed text-[28px] sm:text-[32px] font-normal uppercase leading-none text-[#FF7723] tabular-nums">
                      <ScrollCounter value={grandTotal} prefix="Rp " />
                    </span>
                  </div>
                </div>
              </ScrollMorphCard>

              {/* CENTER COLUMN: INTERACTIVE 3D FLOATING BARBER SHEARS */}
              <Interactive3DShears />

              {/* RIGHT COLUMN: REAL-TIME BOOKING FORM */}
              <ScrollDepthStage className="z-10 w-full max-w-[660px]">
              <form
                onSubmit={handleConfirmBooking}
                className="flex w-full flex-col gap-4"
              >
                {/* Row 1: Custom Animated Service & Date Dropdowns */}
                <div className="relative z-30 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <BookingDropdownField
                    eyebrow="01. Layanan"
                    placeholder="Pilih Layanan"
                    value={String(selectedServiceId || "")}
                    displayText={
                      activeService
                        ? `${activeService.name} · ${formatRupiah(activeService.price)}`
                        : "Memuat layanan..."
                    }
                    onChange={(val) => setSelectedServiceId(Number(val))}
                    wideMenu
                    options={services.map((service) => ({
                      value: String(service.id),
                      label: service.name,
                      badge: `${service.duration_minutes}M`,
                      priceLabel: formatRupiah(service.price),
                    }))}
                  />

                  <BookingDropdownField
                    eyebrow="02. Tanggal (H+7)"
                    placeholder="Pilih Tanggal"
                    value={selectedDate}
                    displayText={activeDateLabel}
                    onChange={setSelectedDate}
                    options={dateChoices.map((dateOption, idx) => ({
                      value: dateOption.ymd,
                      label: dateOption.label,
                      badge: idx === 0 ? "HARI INI" : `H+${idx}`,
                    }))}
                  />
                </div>

                {/* Row 2: Real-Time Slot Grid inside Sharp Astrox Frame + Viewfinder & Spring Morph Pill */}
                <ScrollMorphCard delay={0.04} className="viewfinder-hover relative border border-[#ffffe3]/20 bg-[#09080a] p-4 transition-colors duration-200 focus-within:border-[#FF7723]">
                  <ViewfinderCrosshairs />
                  <div className="mb-3 flex items-center justify-between font-mono-tech text-[11px] uppercase text-[#ffffe3]/65">
                    <span>Pilih Jam Tersedia (Real-Time)</span>
                    <span className="text-[#FF7723]">{selectedDate}</span>
                  </div>

                  {slotsLoading ? (
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div
                          key={i}
                          className="h-11 animate-pulse border border-[#ffffe3]/10 bg-[#171717]"
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                      {slots.map((slot) => {
                        const isChosen = selectedSlot?.time_slot === slot.time_slot;
                        return (
                          <motion.button
                            key={slot.time_slot}
                            type="button"
                            disabled={!slot.available}
                            onClick={() => setSelectedSlot(slot)}
                            whileHover={
                              slot.available && !shouldReduce
                                ? { y: -2 }
                                : undefined
                            }
                            whileTap={
                              slot.available && !shouldReduce
                                ? { scale: 0.92 }
                                : undefined
                            }
                            transition={{ type: "spring", stiffness: 420, damping: 24 }}
                            className={`relative min-h-[44px] overflow-hidden border px-2 font-mono-tech text-xs font-semibold transition-colors ${
                              !slot.available
                                ? "cursor-not-allowed border-[#ffffe3]/10 bg-[#141414] text-[#737373] opacity-40 line-through"
                                : isChosen
                                ? "border-[#FF7723] text-[#09080a]"
                                : "bh-diag-hover border-[#ffffe3]/20 bg-[#111111] text-[#ffffe3] hover:border-[#FF7723]"
                            }`}
                          >
                            {isChosen && (
                              <motion.span
                                layoutId="booking-slot-active"
                                transition={{ type: "spring", stiffness: 380, damping: 28 }}
                                className="absolute inset-0 bg-[#FF7723]"
                              />
                            )}
                            <span className="relative z-10">{slot.time_slot}</span>
                          </motion.button>
                        );
                      })}
                    </div>
                  )}

                  <AnimatePresence>
                    {selectedSlot && (
                      <motion.p
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2 }}
                        className="mt-3 font-mono-tech text-[11px] text-[#ffffe3]/80"
                      >
                        Slot terkunci:{" "}
                        <span className="font-bold text-[#FF7723]">
                          {(selectedSlot.locked_slots || [selectedSlot.time_slot]).join(" & ")} WIB
                        </span>
                      </motion.p>
                    )}
                  </AnimatePresence>
                </ScrollMorphCard>

                {/* Row 3: Haircut Description Note with Reactive Typing Feedback & Viewfinder Frame */}
                <ScrollMorphCard delay={0.08} className="viewfinder-hover relative border border-[#ffffe3]/20 bg-[#09080a] transition-colors duration-200 focus-within:border-[#FF7723]">
                  <ViewfinderCrosshairs />
                  <BookingNoteTextarea
                    value={haircutDescription}
                    onChange={setHaircutDescription}
                    placeholder="Catatan Model Rambut (Opsional, misal: mid fade rapi atas sedikit)"
                  />
                </ScrollMorphCard>

                {/* Row 4: Collapsible Hair Care Add-ons (Linie Kinetic Accordion + Spring Counter Controls) */}
                <ScrollMorphCard delay={0.12} className="border border-[#ffffe3]/20 bg-[#09080a]">
                  <motion.button
                    type="button"
                    whileTap={shouldReduce ? undefined : { scale: 0.99 }}
                    onClick={() => setShowAddons((v) => !v)}
                    className="bh-diag-hover group flex min-h-[48px] w-full items-center justify-between px-3.5 font-mono-tech text-xs uppercase text-[#ffffe3]/85 transition-colors hover:text-[#FF7723]"
                  >
                    <span className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#FF7723]" />
                      <span>
                        Tambah Hair Care di Toko{" "}
                        {totalAddonCount > 0 ? `(${totalAddonCount} item · ${formatRupiah(addonsTotal)})` : "(Opsional)"}
                      </span>
                    </span>
                    {/* Linie rotating +/- bar */}
                    <span
                      aria-hidden="true"
                      className="relative flex h-5 w-5 items-center justify-center text-[#FF7723]"
                    >
                      <span className="absolute h-[1.5px] w-3.5 bg-current" />
                      <span
                        className={`absolute h-3.5 w-[1.5px] bg-current transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          showAddons ? "rotate-90 scale-y-0 opacity-0" : "rotate-0 scale-y-100 opacity-100"
                        }`}
                      />
                    </span>
                  </motion.button>

                  <AnimatePresence initial={false}>
                    {showAddons && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{
                          height: "auto",
                          opacity: 1,
                          transition: {
                            height: { type: "spring", duration: 0.36, bounce: 0.1 },
                            opacity: { duration: 0.22, delay: 0.04 },
                          },
                        }}
                        exit={{
                          height: 0,
                          opacity: 0,
                          transition: {
                            height: { duration: 0.22, ease: [0.23, 1, 0.32, 1] },
                            opacity: { duration: 0.14 },
                          },
                        }}
                        className="overflow-hidden border-t border-[#ffffe3]/15"
                      >
                        <div className="divide-y divide-[#ffffe3]/10 max-h-56 overflow-y-auto">
                          {products.map((product) => {
                            const qty = productQuantities[product.id] || 0;
                            const isOutOfStock = product.stock <= 0;
                            return (
                              <div
                                key={product.id}
                                className={`group/addon relative flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors duration-200 ${
                                  qty > 0 ? "bg-[#FF7723]/[0.08]" : "hover:bg-[#171619]"
                                }`}
                              >
                                <span
                                  aria-hidden="true"
                                  className={`pointer-events-none absolute inset-y-0 left-0 w-[3px] origin-top transition-transform duration-200 ${
                                    qty > 0
                                      ? "scale-y-100 bg-[#FF7723]"
                                      : "scale-y-0 bg-[#FF7723] group-hover/addon:scale-y-100"
                                  }`}
                                />
                                <div className="min-w-0 flex-1 pl-1">
                                  <p className="truncate text-sm font-medium text-[#ffffe3] transition-colors group-hover/addon:text-white">
                                    {product.name}
                                  </p>
                                  <p className="font-mono-tech text-[11px] text-[#a3a3a3]">
                                    {formatRupiah(product.price)} · {isOutOfStock ? "Habis" : `Stok ${product.stock}`}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <motion.button
                                    type="button"
                                    disabled={qty <= 0}
                                    whileHover={qty > 0 && !shouldReduce ? { scale: 1.08, borderColor: "#FF7723" } : undefined}
                                    whileTap={qty > 0 && !shouldReduce ? { scale: 0.84 } : undefined}
                                    onClick={() => adjustQuantity(product.id, -1, product.stock)}
                                    aria-label={`Kurangi ${product.name}`}
                                    className="flex h-9 w-9 items-center justify-center border border-[#ffffe3]/25 bg-[#111111] text-[#ffffe3] transition-colors hover:text-[#FF7723] disabled:opacity-30"
                                  >
                                    <Minus className="h-3.5 w-3.5" />
                                  </motion.button>
                                  <motion.span
                                    key={qty}
                                    initial={shouldReduce ? false : { scale: 1.3, color: "#FF7723" }}
                                    animate={{ scale: 1, color: qty > 0 ? "#FF7723" : "#ffffe3" }}
                                    transition={{ type: "spring", stiffness: 450, damping: 22 }}
                                    className="w-6 text-center font-mono-tech text-xs font-bold tabular-nums"
                                  >
                                    {qty}
                                  </motion.span>
                                  <motion.button
                                    type="button"
                                    disabled={isOutOfStock || qty >= product.stock}
                                    whileHover={!isOutOfStock && qty < product.stock && !shouldReduce ? { scale: 1.08, borderColor: "#FF7723" } : undefined}
                                    whileTap={!isOutOfStock && qty < product.stock && !shouldReduce ? { scale: 0.84 } : undefined}
                                    onClick={() => adjustQuantity(product.id, 1, product.stock)}
                                    aria-label={`Tambah ${product.name}`}
                                    className="flex h-9 w-9 items-center justify-center border border-[#ffffe3]/25 bg-[#111111] text-[#ffffe3] transition-colors hover:text-[#FF7723] disabled:opacity-30"
                                  >
                                    <Plus className="h-3.5 w-3.5" />
                                  </motion.button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </ScrollMorphCard>

                {/* Row 5: Payment Method Selector (LayoutId Spring Morph Pill) */}
                <ScrollMorphCard delay={0.16} className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: "TRANSFER", label: "Transfer Bank" },
                      { id: "QRIS", label: "QRIS" },
                    ] as const
                  ).map((m) => {
                    const active = paymentMethod === m.id;
                    return (
                      <motion.button
                        key={m.id}
                        type="button"
                        whileHover={shouldReduce ? undefined : { y: -2 }}
                        whileTap={shouldReduce ? undefined : { scale: 0.94 }}
                        transition={{ type: "spring", stiffness: 420, damping: 24 }}
                        onClick={() => setPaymentMethod(m.id)}
                        className={`relative min-h-[46px] overflow-hidden border px-2 font-mono-tech text-xs uppercase transition-colors ${
                          active
                            ? "border-[#FF7723] font-bold text-[#FF7723]"
                            : "bh-diag-hover border-[#ffffe3]/20 bg-[#09080a] text-[#ffffe3]/75 hover:border-[#ffffe3]/50"
                        }`}
                      >
                        {active && (
                          <>
                            <motion.span
                              layoutId="booking-payment-pill"
                              transition={{ type: "spring", stiffness: 360, damping: 28 }}
                              className="absolute inset-0 bg-[#FF7723]/15"
                            />
                            <motion.span
                              layoutId="booking-payment-bar"
                              transition={{ type: "spring", stiffness: 360, damping: 28 }}
                              className="absolute top-0 inset-x-0 h-[2px] bg-[#FF7723]"
                            />
                          </>
                        )}
                        <span className="relative z-10">{m.label}</span>
                      </motion.button>
                    );
                  })}
                </ScrollMorphCard>

                {/* WhatsApp Guard for Google OAuth users without active phone */}
                {needsWhatsApp && (
                  <div className="border border-[#FF7723]/60 bg-[#FF7723]/10 p-4 space-y-3">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-[#FF7723] mt-0.5" />
                      <div>
                        <p className="font-mono-tech text-xs font-bold uppercase tracking-wider text-[#FF7723]">
                          Nomor WhatsApp Aktif Diperlukan
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#d4d4d4]">
                          Akun Google Anda belum memiliki nomor WhatsApp. Lengkapi untuk konfirmasi jadwal dan notifikasi tiket.
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="tel"
                        placeholder="081234567890"
                        value={waInput}
                        onChange={(e) => setWaInput(e.target.value)}
                        className="min-h-[42px] flex-1 border border-[#ffffe3]/25 bg-[#09080a] px-3 font-mono-tech text-xs text-[#ffffe3] placeholder:text-[#767676] focus:border-[#FF7723] focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={savingWa}
                        onClick={handleSaveWhatsApp}
                        className="min-h-[42px] bg-[#FF7723] px-4 font-mono-tech text-xs font-bold uppercase text-[#09080a] transition-colors hover:bg-[#ffffe3] disabled:opacity-50"
                      >
                        {savingWa ? "MENYIMPAN..." : "SIMPAN NO. WA"}
                      </button>
                    </div>
                  </div>
                )}

                {/* SUBMIT CTA BUTTON (RAWLINE Upward Curtain Wipe + Spring Detent + Arrow Leap) */}
                <motion.button
                  type="submit"
                  disabled={submitting || !shop?.is_open}
                  whileHover={!submitting && shop?.is_open && !shouldReduce ? { y: -2 } : undefined}
                  whileTap={!submitting && shop?.is_open && !shouldReduce ? { scale: 0.97 } : undefined}
                  transition={{ type: "spring", stiffness: 440, damping: 24 }}
                  data-cursor="cta"
                  data-cursor-label="RESERVE ↗"
                  className="cta-wipe group relative flex h-[56px] lg:h-[60px] w-full cursor-pointer items-center justify-between overflow-hidden bg-[#FF7723] px-6 font-fc-condensed text-[20px] sm:text-[22px] font-normal uppercase tracking-[0.02em] text-[#09080a] shadow-[0_12px_30px_-10px_rgba(255,119,35,0.45)] transition-shadow duration-300 hover:shadow-[0_16px_36px_-8px_rgba(255,255,227,0.35)] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span
                    aria-hidden="true"
                    className="cta-wipe-bg absolute inset-0 translate-y-full bg-[#ffffe3] transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  />
                  <span className="relative z-10">
                    {submitting
                      ? "MEMPROSES RESERVASI..."
                      : "RESERVE YOUR SEAT & BAYAR"}
                  </span>
                  <span
                    className="relative z-10 text-[22px] leading-none transition-transform duration-200 group-hover:translate-x-1.5 group-hover:-translate-y-1.5"
                    aria-hidden="true"
                  >
                    ↗
                  </span>
                </motion.button>
              </form>
              </ScrollDepthStage>
            </motion.div>
          ) : (
            /* STAGE 2: PAYMENT PROOF UPLOAD (TRANSFER / QRIS) */
            createdReservation && (
              <motion.form
                key="astrox-booking-payment"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.28 }}
                onSubmit={handleUploadProof}
                className="mt-12 w-full max-w-2xl border border-[#ffffe3]/20 bg-[#09080a] p-6 sm:p-8 space-y-6"
              >
                <div className="flex items-start gap-3 border-b border-[#ffffe3]/15 pb-5">
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400" />
                  <div>
                    <span className="font-mono-tech text-xs uppercase text-[#FF7723]">
                      Kode Booking: {createdReservation.booking_code}
                    </span>
                    <h2 className="mt-1 font-fc-condensed text-3xl uppercase text-[#ffffe3]">
                      Selesaikan Pembayaran dalam 60 Menit
                    </h2>
                    <p className="mt-1 text-sm text-[#a3a3a3]">
                      Slot Anda sudah dikunci sementara. Unggah bukti pembayaran agar segera
                      dikonfirmasi Owner.
                    </p>
                  </div>
                </div>

                <div className="border border-[#ffffe3]/15 bg-[#111111] p-4 space-y-2 font-mono-tech text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#a3a3a3]">Total Pembayaran</span>
                    <span className="text-base font-bold text-[#FF7723]">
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
                    className="block w-full border border-[#ffffe3]/20 bg-[#111111] p-3 text-sm text-[#ffffe3] file:mr-4 file:border-0 file:bg-[#FF7723] file:px-3 file:py-1.5 file:font-mono-tech file:text-xs file:font-semibold file:text-[#09080a]"
                  />
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="submit"
                    disabled={uploadingProof}
                    className="flex h-[54px] flex-1 cursor-pointer items-center justify-center gap-2 bg-[#FF7723] px-5 font-fc-condensed text-[20px] uppercase text-[#09080a] transition-colors hover:bg-[#ffffe3] press-tactile disabled:opacity-50"
                  >
                    <Upload className="h-4 w-4" />
                    {uploadingProof ? "MENGUNGGAH..." : "KIRIM BUKTI PEMBAYARAN"}
                  </button>
                  <Link
                    href="/reservations"
                    className="flex h-[54px] items-center justify-center border border-[#ffffe3]/25 px-5 font-mono-tech text-xs uppercase text-[#ffffe3] hover:border-[#FF7723] hover:text-[#FF7723] press-tactile"
                  >
                    Upload Nanti di Tiket Saya
                  </Link>
                </div>
              </motion.form>
            )
          )}
        </AnimatePresence>
      </div>
    </Booking3DBackdrop>
  );
}

export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1472px] px-4 py-16">
          <div className="h-96 animate-pulse border border-[#ffffe3]/15 bg-[#111111]" />
        </div>
      }
    >
      <BookingStudioInner />
    </Suspense>
  );
}
