"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, Phone, Plus, Scissors, Sparkles } from "lucide-react";
import { useRef, useState } from "react";
import { AstroxPhilosophySection } from "./AstroxPhilosophySection";
import {
  AstroxTestimonialsSection,
  type PublicTestimonialItem,
} from "./AstroxTestimonialsSection";
import { EliasHeroSection } from "./EliasHeroSection";
import { LinieFaqSection, type PublicFaqItem } from "./LinieFaqSection";
import {
  FannedCard,
  RevealBlock,
  ScrollCounter,
  ScrollHairline,
  ScrollScrubStatement,
  ShowcaseScrollSplit,
  ViewfinderCrosshairs,
  WaterfallColumn,
} from "./MotionPrimitives";

export interface PublicServiceItem {
  id: number;
  name: string;
  description: string | null;
  price: number;
  duration_minutes: number;
}

export interface PublicProductItem {
  id: number;
  name: string;
  category: string;
  description: string | null;
  price: number;
  stock: number;
  image_url: string | null;
}

export interface PublicShopOverview {
  is_open: boolean;
  announcement_message: string | null;
  open_time: string;
  close_time: string;
  break_slots: string[];
  availableSlotsTodayCount: number;
  totalSlotsTodayCount: number;
}

const BOOKING_STEPS = [
  {
    num: "01",
    title: "Pilih Layanan & Tanggal",
    desc: "Tentukan paket pangkas atau perawatan (60m atau 120m) dan pilih hari kedatangan hingga H+7.",
  },
  {
    num: "02",
    title: "Kunci Slot & Gaya Rambut",
    desc: "Lihat slot real-time yang masih kosong (istirahat sholat terjeda otomatis), lalu tulis catatan model potongan yang Anda mau.",
  },
  {
    num: "03",
    title: "Add-on Hair Care & Bayar",
    desc: "Tambahkan pomade, clay, tonic, atau serum untuk diambil saat selesai cukur. Bayar via Transfer/QRIS atau di tempat.",
  },
  {
    num: "04",
    title: "Dapat Tiket Digital",
    desc: "Kode tiket unik langsung terbit. Pantau status konfirmasi atau atur ulang jadwal (reschedule) minimal 1 jam sebelum kedatangan.",
  },
];

export function LandingExperience({
  shop,
  services,
  products,
  testimonials,
  faqs,
  currentUser,
}: {
  shop: PublicShopOverview;
  services: PublicServiceItem[];
  products: PublicProductItem[];
  testimonials: PublicTestimonialItem[];
  faqs: PublicFaqItem[];
  currentUser: { name: string; role: string } | null;
}) {
  const servicesSectionRef = useRef<HTMLElement>(null);
  const shouldReduce = useReducedMotion();

  const { scrollYProgress: servicesProgress } = useScroll({
    target: servicesSectionRef,
    offset: ["start 80%", "end 60%"],
  });

  const [activeStep, setActiveStep] = useState(0);

  const lowestServicePrice =
    services.length > 0 ? Math.min(...services.map((s) => s.price)) : 20000;

  return (
    <div className="relative w-full">
      {/* Emergency / Shop Closure Announcement Banner */}
      {!shop.is_open && (
        <div className="border-b border-[#ffffe3]/20 bg-[#ea301f] px-4 py-3 text-center">
          <p className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#ffffe3]">
            [ TOKO TUTUP SEMENTARA ]{" "}
            {shop.announcement_message ||
              "Owner sedang berhalangan hadir. Pemesanan ditutup sementara."}
          </p>
        </div>
      )}

      {/* 1. HERO SECTION (100% Clone Gaya Elias Ward untuk Halaman Awal) */}
      <EliasHeroSection shop={shop} lowestPrice={lowestServicePrice} />

      {/* 2. METADATA BAR 4-KOLOM (Elian Kent Staggered Grid + Hairline Sweep + Hover Accent) */}
      <section className="border-b border-[#ffffe3]/15 bg-[#09080a]">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#ffffe3]/15">
          <RevealBlock delay={0} className="group relative overflow-hidden p-5 sm:p-6 transition-colors duration-200 md:hover:bg-[#111111]">
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[#ea301f] transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] md:group-hover:scale-x-100" />
            <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[#a3a3a3]">
              <MapPin className="h-3.5 w-3.5 text-[#ea301f] transition-transform duration-200 md:group-hover:scale-125" /> Lokasi Toko
            </div>
            <p className="mt-2 font-display text-base font-semibold text-[#ffffe3]">
              Jl. Mangga 1 No. 206, Belimbing, Padang
            </p>
          </RevealBlock>

          <RevealBlock delay={0.06} className="group relative overflow-hidden p-5 sm:p-6 transition-colors duration-200 md:hover:bg-[#111111]">
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[#ea301f] transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] md:group-hover:scale-x-100" />
            <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[#a3a3a3]">
              <Clock className="h-3.5 w-3.5 text-[#ea301f] transition-transform duration-200 md:group-hover:rotate-45" /> Jam Operasional
            </div>
            <p className="mt-2 font-display text-base font-semibold text-[#ffffe3]">
              {shop.open_time} – {shop.close_time} WIB (Jeda Sholat 12/15/18)
            </p>
          </RevealBlock>

          <RevealBlock delay={0.12} className="group relative overflow-hidden p-5 sm:p-6 transition-colors duration-200 md:hover:bg-[#111111]">
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[#ea301f] transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] md:group-hover:scale-x-100" />
            <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[#a3a3a3]">
              <Scissors className="h-3.5 w-3.5 text-[#ea301f] transition-transform duration-200 md:group-hover:-rotate-12 md:group-hover:scale-110" /> Aturan Kursi
            </div>
            <p className="mt-2 font-display text-base font-semibold text-[#ffffe3]">
              1 Kursi · Anti Double-Booking
            </p>
          </RevealBlock>

          <RevealBlock delay={0.18} className="group relative overflow-hidden p-5 sm:p-6 transition-colors duration-200 md:hover:bg-[#111111]">
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[#ea301f] transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] md:group-hover:scale-x-100" />
            <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[#a3a3a3]">
              <Phone className="h-3.5 w-3.5 text-[#ea301f] transition-transform duration-200 md:group-hover:rotate-12" /> WhatsApp Resmi
            </div>
            <a
              href="https://wa.me/6282175066596"
              target="_blank"
              rel="noreferrer"
              data-cursor="cta"
              data-cursor-label="WA ↗"
              className="bh-link-brackets relative mt-2 inline-flex items-center gap-1 font-mono-tech text-base font-semibold text-[#ffffe3] transition-colors hover:text-[#ea301f] press-tactile"
            >
              <span className="bh-bracket opacity-0 text-[#ea301f] transition-opacity duration-150">[</span>
              <span>0821-7506-6596 ↗</span>
              <span className="bh-bracket opacity-0 text-[#ea301f] transition-opacity duration-150">]</span>
            </a>
          </RevealBlock>
        </div>
        <ScrollHairline color="bg-[#ea301f]/35" />
      </section>

      {/* 3. SCROLL-SCRUBBED STATEMENT (Elian Kent) */}
      <section className="mx-auto max-w-[1600px] px-4 py-20 sm:px-8 sm:py-28 lg:px-12">
        <ScrollScrubStatement
          words={[
            "Datang",
            "tepat",
            "waktu,",
            "duduk",
            "di",
            "kursi,",
            "dan",
            "dapatkan",
            "potongan",
            "presisi",
            "tanpa",
            "harus",
            "menunggu",
            "antrean",
            "panjang.",
          ]}
        />
      </section>

      {/* 3B. SCROLL-DRIVEN SHOWCASE SPLIT (Elian Kent SHOW | CASE) */}
      <ShowcaseScrollSplit leftWord="PRECISION" rightWord="GROOMING">
        <div className="viewfinder-hover group relative border border-[#ffffe3]/25 bg-[#111111] p-6 sm:p-8">
          <ViewfinderCrosshairs />
          <div className="flex items-center justify-between border-b border-[#ffffe3]/15 pb-3 font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
            <span className="flex items-center gap-2">
              <span className="inline-block h-1.5 w-1.5 bg-[#ea301f]" />
              [ STUDIO STANDAR ]
            </span>
            <span className="text-[#ffffe3]">45–120 MENIT</span>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FannedCard index={0}>
              <div className="mugen-card group/card relative flex h-full flex-col justify-between border border-[#ffffe3]/15 bg-[#09080a] p-4 hover:border-[#ea301f]/60">
                <div>
                  <div className="flex items-center justify-between">
                    <p className="font-mono-tech text-[11px] text-[#ea301f]">01</p>
                    <span className="mugen-corner-box flex h-5 w-5 items-center justify-center border border-[#ffffe3]/20 font-mono-tech text-[10px] text-[#a3a3a3] transition-all duration-200">+</span>
                  </div>
                  <p className="mt-2 font-display text-base font-bold text-[#ffffe3] transition-colors group-hover/card:text-[#ea301f]">
                    Konsultasi Model
                  </p>
                  <p className="mt-1 text-xs text-[#a3a3a3]">
                    Tulis catatan potongan langsung saat booking.
                  </p>
                </div>
              </div>
            </FannedCard>
            <FannedCard index={1}>
              <div className="mugen-card group/card relative flex h-full flex-col justify-between border border-[#ffffe3]/15 bg-[#09080a] p-4 hover:border-[#ea301f]/60">
                <div>
                  <div className="flex items-center justify-between">
                    <p className="font-mono-tech text-[11px] text-[#ea301f]">02</p>
                    <span className="mugen-corner-box flex h-5 w-5 items-center justify-center border border-[#ffffe3]/20 font-mono-tech text-[10px] text-[#a3a3a3] transition-all duration-200">+</span>
                  </div>
                  <p className="mt-2 font-display text-base font-bold text-[#ffffe3] transition-colors group-hover/card:text-[#ea301f]">
                    1 Kursi Terkunci
                  </p>
                  <p className="mt-1 text-xs text-[#a3a3a3]">
                    Sinkron antara online &amp; tamu walk-in.
                  </p>
                </div>
              </div>
            </FannedCard>
            <FannedCard index={2}>
              <div className="mugen-card group/card relative flex h-full flex-col justify-between border border-[#ffffe3]/15 bg-[#09080a] p-4 hover:border-[#ea301f]/60">
                <div>
                  <div className="flex items-center justify-between">
                    <p className="font-mono-tech text-[11px] text-[#ea301f]">03</p>
                    <span className="mugen-corner-box flex h-5 w-5 items-center justify-center border border-[#ffffe3]/20 font-mono-tech text-[10px] text-[#a3a3a3] transition-all duration-200">+</span>
                  </div>
                  <p className="mt-2 font-display text-base font-bold text-[#ffffe3] transition-colors group-hover/card:text-[#ea301f]">
                    Hair Care Siap Ambil
                  </p>
                  <p className="mt-1 text-xs text-[#a3a3a3]">
                    Pomade, clay &amp; serum diserahkan di toko.
                  </p>
                </div>
              </div>
            </FannedCard>
          </div>
        </div>
      </ShowcaseScrollSplit>

      {/* 4. DAFTAR LAYANAN & TARIF (Astrox + Mugen Sticky Header + Kinetic Hover) */}
      <section
        id="layanan"
        ref={servicesSectionRef}
        className="border-t border-[#ffffe3]/15 bg-[#111111] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left Sticky Heading with Vertical Scroll Progress Rail */}
            <div className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
              <RevealBlock>
                <h2 className="font-display text-4xl sm:text-6xl font-bold leading-[0.92] tracking-[-0.04em] text-[#ffffe3] uppercase">
                  Layanan{" "}
                  <span className="font-editorial-italic font-semibold lowercase text-[#ea301f]">
                    &amp; tarif
                  </span>
                </h2>
                <ScrollHairline className="mt-5" color="bg-[#ffffe3]/20" />
                <div className="mt-4 flex gap-3">
                  <div
                    aria-hidden="true"
                    className="relative hidden sm:block w-[2px] shrink-0 overflow-hidden bg-[#ffffe3]/15"
                  >
                    <motion.div
                      style={
                        shouldReduce
                          ? { scaleY: 1 }
                          : { scaleY: servicesProgress }
                      }
                      className="h-full w-full origin-top bg-[#ea301f]"
                    />
                  </div>
                  <p className="text-sm sm:text-base text-[#a3a3a3] leading-relaxed">
                    Seluruh daftar layanan langsung terhubung ke sistem jadwal. Layanan
                    perawatan 120 menit yang dimulai sebelum waktu sholat akan dijeda
                    otomatis dan dilanjutkan di sesi aktif berikutnya.
                  </p>
                </div>
                <Link
                  href="/booking"
                  data-cursor="cta"
                  data-cursor-label="BOOKING ↗"
                  className="mt-6 inline-flex min-h-[44px] items-center gap-2 border border-[#ffffe3]/25 bg-[#09080a] px-5 py-2.5 font-mono-tech text-xs uppercase text-[#ffffe3] press-tactile hover:border-[#ea301f] hover:bg-[#ea301f]"
                >
                  Pilih Jadwal Sekarang <ArrowUpRight className="h-4 w-4" />
                </Link>
              </RevealBlock>

              {/* Added Monochrome Editorial Studio Photograph in the Left Sticky Empty Area */}
              <RevealBlock delay={0.12} className="mt-8 hidden lg:block">
                <div className="viewfinder-hover mugen-card group relative overflow-hidden border border-[#ffffe3]/15 bg-[#09080a] p-2.5">
                  <ViewfinderCrosshairs />
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#09080a]">
                    <Image
                      src="/images/layanan-barber-monochrome.jpg"
                      alt="Khibran Hawari — Detail Grooming & Presisi Eigib Barbershop"
                      fill
                      sizes="(max-width: 1280px) 32vw, 440px"
                      className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09080a]/75 via-transparent to-[#09080a]/20"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-3.5 py-3 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#ffffe3]/80">
                      <span>[ STUDIO GROOMING ]</span>
                      <span className="text-[#ea301f]">PADANG</span>
                    </div>
                  </div>
                </div>
              </RevealBlock>
            </div>

            {/* Right Interactive Service Directory */}
            <div className="lg:col-span-8 divide-y divide-[#ffffe3]/15 border-t border-b border-[#ffffe3]/15">
              {services.map((srv, idx) => (
                <RevealBlock
                  key={srv.id}
                  delay={Math.min(idx * 0.04, 0.22)}
                >
                  <Link
                    href={`/booking?serviceId=${srv.id}`}
                    data-cursor="service"
                    data-cursor-label="PILIH ↗"
                    className="group relative flex flex-col justify-between gap-4 overflow-hidden py-6 px-3 sm:flex-row sm:items-center sm:px-5 press-tactile"
                  >
                    {/* Top Linie razor line + GPU left bar + Brass diagonal carbon hatch on hover */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 inset-x-0 h-[1.5px] origin-left scale-x-0 bg-[#ea301f] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover:scale-x-100"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-[#ea301f] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] md:group-hover:scale-y-100"
                    />
                    <span
                      aria-hidden="true"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(135deg, rgba(255, 98, 0, 0.06) 0px, rgba(255, 98, 0, 0.06) 1.5px, transparent 1.5px, transparent 5px)",
                      }}
                      className="pointer-events-none absolute inset-0 bg-[#151517] opacity-0 transition-opacity duration-200 md:group-hover:opacity-100"
                    />

                    <div className="relative z-10 flex items-start gap-4">
                      <span className="font-mono-tech text-xs font-semibold text-[#ea301f] pt-1 transition-all duration-200 md:group-hover:translate-x-1 md:group-hover:text-[#ff7723]">
                        {String(idx + 1).padStart(2, "0")}.
                      </span>
                      <div>
                        <h3 className="relative inline-flex items-center gap-1 font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#ffffe3] transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover:translate-x-2">
                          <span
                            aria-hidden="true"
                            className="hidden sm:inline-block font-mono-tech text-base text-[#ea301f] opacity-0 -translate-x-2 transition-all duration-200 md:group-hover:opacity-100 md:group-hover:translate-x-0"
                          >
                            [
                          </span>
                          <span className="relative transition-colors duration-200 md:group-hover:text-[#fff4df]">
                            {srv.name}
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute -bottom-1 left-0 right-0 h-[1.5px] origin-left scale-x-0 bg-[#ea301f] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover:scale-x-100"
                            />
                          </span>
                          <span
                            aria-hidden="true"
                            className="hidden sm:inline-block font-mono-tech text-base text-[#ea301f] opacity-0 translate-x-2 transition-all duration-200 md:group-hover:opacity-100 md:group-hover:translate-x-0"
                          >
                            ]
                          </span>
                        </h3>
                        {srv.description && (
                          <p className="mt-1.5 max-w-xl text-sm text-[#a3a3a3] transition-colors duration-200 md:group-hover:text-[#d4d4d4]">
                            {srv.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="relative z-10 flex items-center justify-between gap-4 sm:justify-end pl-8 sm:pl-0 shrink-0">
                      {/* Kala dashed pill sliding in smoothly on hover */}
                      <span className="hidden lg:inline-flex items-center gap-1 border border-dashed border-[#ea301f] bg-[#ea301f]/12 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase text-[#ea301f] opacity-0 translate-x-3 transition-all duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] md:group-hover:opacity-100 md:group-hover:translate-x-0">
                        BOOK SLOT →
                      </span>
                      <span className="border border-[#ffffe3]/20 bg-[#09080a] px-2.5 py-1 font-mono-tech text-[11px] uppercase text-[#a3a3a3] transition-colors duration-200 md:group-hover:border-[#ea301f]/50 md:group-hover:text-[#ffffe3]">
                        {srv.duration_minutes} MENIT
                      </span>
                      <span className="font-mono-tech text-base sm:text-lg font-bold text-[#ffffe3] transition-colors duration-200 md:group-hover:text-[#FF7723]">
                        <ScrollCounter value={srv.price} prefix="Rp " />
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-[#a3a3a3] transition-transform duration-150 md:group-hover:translate-x-1 md:group-hover:-translate-y-1 md:group-hover:text-[#ea301f]" />
                    </div>
                  </Link>
                </RevealBlock>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. ALUR BOOKING 4 LANGKAH (Mugen Horizontal Accordion + Scroll Reveal) */}
      <section className="border-t border-[#ffffe3]/15 bg-[#09080a] py-16 sm:py-24">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8 lg:px-12">
          <RevealBlock>
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.04em] text-[#ffffe3]">
                Alur booking{" "}
                <span className="text-[#a3a3a3]">cepat &amp; jelas.</span>
              </h2>
              <span className="font-mono-tech text-xs text-[#a3a3a3]">
                Klik langkah untuk melihat detail
              </span>
            </div>
          </RevealBlock>
          <ScrollHairline className="mb-10" color="bg-[#ffffe3]/15" />

          {/* Desktop Horizontal Expandable Cards */}
          <RevealBlock delay={0.08}>
            <div className="hidden lg:flex h-[320px] gap-3">
            {BOOKING_STEPS.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <motion.button
                  key={step.num}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  layout
                  whileHover={{ y: isActive ? 0 : -4 }}
                  whileTap={{ scale: 0.985 }}
                  data-cursor="cta"
                  data-cursor-label={isActive ? "AKTIF" : `LANGKAH ${step.num}`}
                  transition={{ duration: 0.32, ease: [0.23, 1, 0.32, 1] }}
                  className={`group relative flex flex-col justify-between overflow-hidden border p-6 text-left touch-manipulation transition-colors duration-200 ${
                    isActive
                      ? "flex-[3] border-[#828282] bg-[#111111]"
                      : "flex-[1] border-[#363636] bg-[#09080a] hover:border-[#ea301f]/70 hover:bg-[#111111]/60"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="booking-step-laser"
                      transition={{ type: "spring", stiffness: 320, damping: 28 }}
                      className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-[#ea301f]"
                    />
                  )}
                  <div className="flex w-full items-start justify-between">
                    <span
                      className={`font-display text-4xl font-bold tracking-[-0.04em] transition-transform duration-300 ${
                        isActive
                          ? "text-[#ea301f] rotate-0"
                          : "text-[#a3a3a3] -rotate-90 origin-bottom-left translate-y-8 group-hover:text-[#ffffe3]"
                      }`}
                    >
                      {step.num}
                    </span>
                    <span
                      className={`flex h-7 w-7 items-center justify-center border font-mono-tech text-xs transition-all duration-200 ${
                        isActive
                          ? "border-[#ea301f] bg-[#ea301f] text-[#ffffe3]"
                          : "border-[#ffffe3]/20 text-[#a3a3a3] group-hover:border-[#ffffe3] group-hover:bg-[#ffffe3] group-hover:text-[#09080a]"
                      }`}
                    >
                      {isActive ? "↗" : "+"}
                    </span>
                  </div>

                  <div className="mt-auto">
                    <h3
                      className={`font-display text-xl font-bold transition-colors duration-200 ${
                        isActive ? "text-[#ffffe3]" : "text-[#a3a3a3] group-hover:text-[#ffffe3]"
                      }`}
                    >
                      {step.title}
                    </h3>
                    <AnimatePresence mode="wait">
                      {isActive && (
                        <motion.p
                          key={step.num}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                          className="mt-2 max-w-md text-sm text-[#a3a3a3] leading-relaxed"
                        >
                          {step.desc}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.button>
              );
            })}
            </div>
          </RevealBlock>

          {/* Mobile/Android Clean Stacked Step Switcher */}
          <div className="flex flex-col gap-2 lg:hidden">
            {BOOKING_STEPS.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`w-full overflow-hidden border p-4 text-left press-tactile transition-colors duration-200 ${
                    isActive
                      ? "border-[#ea301f] bg-[#111111]"
                      : "border-[#ffffe3]/15 bg-[#09080a]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-xs font-bold text-[#ea301f]">
                      LANGKAH {step.num}
                    </span>
                    <Plus
                      className={`h-4 w-4 text-[#a3a3a3] transition-transform duration-250 ${
                        isActive ? "rotate-45 text-[#ea301f]" : ""
                      }`}
                    />
                  </div>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#ffffe3]">
                    {step.title}
                  </h3>
                  <AnimatePresence initial={false}>
                    {isActive && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="mt-2 text-sm text-[#a3a3a3] leading-relaxed">
                          {step.desc}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. KATALOG PRODUK HAIR CARE (RAWLINE Sharp Grid + Waterfall Parallax) */}
      <section
        id="produk"
        className="border-t border-[#ffffe3]/15 bg-[#111111] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8 lg:px-12">
          <RevealBlock>
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-4xl sm:text-6xl font-bold tracking-[-0.04em] text-[#ffffe3] uppercase">
                  <span className="font-editorial-italic font-semibold lowercase text-[#ea301f] mr-3">
                    hair care
                  </span>
                  KATALOG
                </h2>
                <p className="mt-3 max-w-xl text-sm sm:text-base text-[#a3a3a3]">
                  Produk perawatan rambut yang tersedia di etalase barbershop. Dapat
                  ditambahkan saat memesan jadwal dan diambil langsung setelah cukur.
                </p>
              </div>
              <Link
                href="/booking"
                className="inline-flex min-h-[44px] items-center gap-2 border border-[#ffffe3]/25 px-4 py-2 font-mono-tech text-xs uppercase text-[#ffffe3] press-tactile hover:border-[#ea301f] hover:text-[#ea301f]"
              >
                Tambah saat Booking <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </RevealBlock>
          <ScrollHairline className="mb-10" color="bg-[#ffffe3]/15" />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((prod, idx) => {
              const outOfStock = prod.stock <= 0;
              return (
                <WaterfallColumn key={prod.id} columnIndex={idx}>
                  <RevealBlock delay={Math.min(idx * 0.05, 0.25)} className="h-full">
                    <div
                      data-cursor="product"
                      data-cursor-label={outOfStock ? "STOK HABIS" : `STOK ${prod.stock}`}
                      className="mugen-card viewfinder-hover dg-glow-hover group relative flex h-full flex-col justify-between overflow-hidden border border-[#474747] bg-[#09080a] p-5 press-tactile md:hover:bg-[#141414]"
                    >
                      <ViewfinderCrosshairs />
                      {/* RAWLINE bottom 5px crimson bar reveal on hover */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-[4px] origin-left scale-x-0 bg-[#ea301f] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] md:group-hover:scale-x-100"
                      />
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="border border-[#ffffe3]/20 px-2.5 py-1 font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
                            {prod.category}
                          </span>
                          <span
                            className={`px-2.5 py-1 font-mono-tech text-[11px] font-semibold uppercase ${
                              outOfStock
                                ? "bg-[#ea301f]/15 text-[#ea301f]"
                                : "bg-[#ffffe3]/10 text-[#ffffe3]"
                            }`}
                          >
                            {outOfStock ? "Habis" : `Stok: ${prod.stock}`}
                          </span>
                        </div>

                        <div className="my-6 flex h-32 items-center justify-center border border-[#ffffe3]/10 bg-[#111111] overflow-hidden">
                          {prod.image_url ? (
                            <Image
                              src={prod.image_url}
                              alt={prod.name}
                              width={180}
                              height={120}
                              className="h-full w-full object-contain p-2 transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] md:group-hover:scale-105"
                            />
                          ) : (
                            <Sparkles className="h-8 w-8 text-[#ffffe3]/25 transition-transform duration-250 md:group-hover:scale-110 md:group-hover:text-[#ea301f]" />
                          )}
                        </div>

                        <h3 className="font-display text-xl font-bold uppercase tracking-[-0.02em] text-[#ffffe3] md:group-hover:text-[#ea301f] transition-colors">
                          {prod.name}
                        </h3>
                        {prod.description && (
                          <p className="mt-1.5 text-sm text-[#a3a3a3] leading-relaxed">
                            {prod.description}
                          </p>
                        )}
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-[#ffffe3]/10 pt-4">
                        <span className="font-mono-tech text-lg font-bold text-[#ffffe3]">
                          <ScrollCounter value={prod.price} prefix="Rp " />
                        </span>
                        <span className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
                          Ambil di tempat
                        </span>
                      </div>
                    </div>
                  </RevealBlock>
                </WaterfallColumn>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. OUR GROOMING PHILOSOPHY (100% Clone Gaya Astrox Beauty) */}
      <AstroxPhilosophySection />

      {/* 8. TESTIMONI PELANGGAN (100% Clone Gaya Astrox Beauty + Kala Submission Form) */}
      <AstroxTestimonialsSection
        testimonials={testimonials}
        currentUser={currentUser}
        serviceNames={services.map((s) => s.name)}
      />

      {/* 9. FAQ ACCORDION (Linie 4-Column Dashed Swiss Grid + Scroll/Hover Kinetics) */}
      <LinieFaqSection faqs={faqs} />
    </div>
  );
}
