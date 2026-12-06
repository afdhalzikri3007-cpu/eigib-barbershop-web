"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Maximize2,
  Minimize2,
  MoveHorizontal,
  Scissors,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ParallaxExposureRuler,
  RevealBlock,
  ScrollHairline,
  ScrollScrubStatement,
  ShowcaseScrollSplit,
  ViewfinderCrosshairs,
  WaterfallColumn,
} from "./MotionPrimitives";

export interface PublicGalleryItem {
  id: number;
  title: string;
  category: string;
  style_notes: string | null;
  image_url: string;
  before_image_url: string | null;
  service_id: number | null;
  is_featured: boolean;
  service: {
    id: number;
    name: string;
    price: number;
    duration_minutes: number;
  } | null;
}

function formatRupiah(val: number) {
  return `Rp ${val.toLocaleString("id-ID")}`;
}

/** Interactive Before & After Comparison Slider (Astrox-inspired) */
function BeforeAfterComparisonCard({ items }: { items: PublicGalleryItem[] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [sliderPct, setSliderPct] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const activeItem = items[activeIdx];
  if (!activeItem || !activeItem.before_image_url) return null;

  const updatePct = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setSliderPct(Math.max(4, Math.min(96, raw)));
  };

  const bookingHref = activeItem.service
    ? `/booking?serviceId=${activeItem.service.id}&note=${encodeURIComponent(
        `Ingin transformasi seperti Gallery: ${activeItem.title}`
      )}`
    : `/booking?note=${encodeURIComponent(
        `Ingin transformasi seperti Gallery: ${activeItem.title}`
      )}`;

  return (
    <section className="border-t border-[#ffffe3]/15 bg-[#09080a] py-16 sm:py-24">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-8 lg:px-12">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#FF7723]">
              [ TRANSFORMASI NYATA ]
            </span>
            <h2 className="mt-2 font-fc-condensed text-4xl sm:text-6xl font-normal uppercase leading-[0.9] tracking-[-0.03em] text-[#ffffe3]">
              BEFORE &amp; AFTER{" "}
              <span className="font-instrument-italic lowercase text-[#ea301f]">
                comparison
              </span>
            </h2>
          </div>

          {items.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {items.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveIdx(idx);
                    setSliderPct(50);
                  }}
                  className={`min-h-[40px] border px-3 font-mono-tech text-xs uppercase transition-colors press-tactile ${
                    idx === activeIdx
                      ? "border-[#FF7723] bg-[#FF7723] text-[#09080a] font-semibold"
                      : "border-[#ffffe3]/20 bg-[#111111] text-[#a3a3a3] hover:text-[#ffffe3]"
                  }`}
                >
                  {item.title}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          {/* Interactive Drag Comparison Canvas */}
          <div className="lg:col-span-7">
            <div
              ref={containerRef}
              onPointerDown={(e) => {
                draggingRef.current = true;
                (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
                updatePct(e.clientX);
              }}
              onPointerMove={(e) => {
                if (draggingRef.current) updatePct(e.clientX);
              }}
              onPointerUp={() => {
                draggingRef.current = false;
              }}
              data-cursor="cta"
              data-cursor-label="GESER ↔"
              className="relative aspect-[4/3] sm:aspect-[16/10] w-full cursor-ew-resize overflow-hidden border border-[#ffffe3]/25 bg-[#111111] select-none touch-none"
            >
              {/* After Image (Full Base Layer) */}
              <Image
                src={activeItem.image_url}
                alt={`After — ${activeItem.title}`}
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover"
              />
              <span className="pointer-events-none absolute top-3 right-3 z-10 border border-[#FF7723] bg-[#09080a]/85 px-2.5 py-1 font-mono-tech text-[10px] font-bold uppercase text-[#FF7723]">
                AFTER · HASIL AKHIR
              </span>

              {/* Before Image (Clipped Left Layer) */}
              <div
                style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
                className="absolute inset-0 z-10"
              >
                <Image
                  src={activeItem.before_image_url}
                  alt={`Before — ${activeItem.title}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover grayscale"
                />
                <span className="pointer-events-none absolute top-3 left-3 border border-[#ffffe3]/35 bg-[#09080a]/85 px-2.5 py-1 font-mono-tech text-[10px] font-bold uppercase text-[#ffffe3]">
                  BEFORE · KONDISI AWAL
                </span>
              </div>

              {/* Laser Divider Line + Handle */}
              <div
                style={{ left: `${sliderPct}%` }}
                className="pointer-events-none absolute inset-y-0 z-20 w-[2px] -translate-x-1/2 bg-[#FF7723] shadow-[0_0_16px_#FF7723]"
              >
                <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#09080a] bg-[#FF7723] text-[#09080a] shadow-xl">
                  <MoveHorizontal className="h-5 w-5" />
                </div>
              </div>
            </div>
          </div>

          {/* Right Style Details Card */}
          <div className="lg:col-span-5">
            <div className="viewfinder-hover relative border border-[#ffffe3]/20 bg-[#111111] p-6 sm:p-8 space-y-5">
              <ViewfinderCrosshairs />
              <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
                <span className="text-[#FF7723]">{activeItem.category}</span>
                <span>INTERACTIVE SLIDER</span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#ffffe3]">
                {activeItem.title}
              </h3>

              {activeItem.style_notes && (
                <p className="text-sm sm:text-base leading-relaxed text-[#a3a3a3]">
                  {activeItem.style_notes}
                </p>
              )}

              {activeItem.service && (
                <div className="border-t border-[#ffffe3]/15 pt-4 space-y-1.5 font-mono-tech text-xs">
                  <div className="flex justify-between text-[#a3a3a3]">
                    <span>Layanan Terkait</span>
                    <span className="text-[#ffffe3]">{activeItem.service.name}</span>
                  </div>
                  <div className="flex justify-between text-[#a3a3a3]">
                    <span>Tarif &amp; Durasi</span>
                    <span className="text-[#FF7723] font-bold">
                      {formatRupiah(activeItem.service.price)} ·{" "}
                      {activeItem.service.duration_minutes}M
                    </span>
                  </div>
                </div>
              )}

              <Link
                href={bookingHref}
                data-cursor="cta"
                data-cursor-label="BOOK NOW ↗"
                className="flex h-[54px] w-full items-center justify-between bg-[#FF7723] px-5 font-fc-condensed text-[20px] uppercase tracking-[0.03em] text-[#09080a] transition-colors hover:bg-[#ffffe3] press-tactile"
              >
                <span>PESAN LAYANAN INI SEKARANG</span>
                <span>↗</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function GalleryExperience({ items }: { items: PublicGalleryItem[] }) {
  const shouldReduce = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState<string>("SEMUA");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.category)));
    return ["SEMUA", ...unique];
  }, [items]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === "SEMUA") return items;
    return items.filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

  const featuredItems = useMemo(
    () => items.filter((i) => i.is_featured),
    [items]
  );

  const beforeAfterItems = useMemo(
    () => items.filter((i) => Boolean(i.before_image_url)),
    [items]
  );

  const activeLightboxItem =
    lightboxIndex !== null ? filteredItems[lightboxIndex] ?? null : null;

  const openLightboxAt = useCallback((idx: number) => {
    setZoomed(false);
    setLightboxIndex(idx);
  }, []);

  const stepLightbox = useCallback(
    (delta: number) => {
      if (lightboxIndex === null || filteredItems.length === 0) return;
      setZoomed(false);
      setLightboxIndex(
        (lightboxIndex + delta + filteredItems.length) % filteredItems.length
      );
    },
    [lightboxIndex, filteredItems.length]
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") stepLightbox(1);
      if (e.key === "ArrowLeft") stepLightbox(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightboxIndex, stepLightbox]);

  return (
    <div className="relative w-full bg-[#09080a] text-[#ffffe3]">
      {/* 1. EDITORIAL DARKROOM HERO HEADER */}
      <section className="border-b border-[#ffffe3]/15 bg-[#0F0E0C] py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8 lg:px-12">
          <ParallaxExposureRuler label="ARCHIVE // CUT PORTFOLIO" className="mb-8" />

          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <div className="mb-3 flex items-center gap-2 font-jetbrains-mono text-xs uppercase tracking-[0.12em] text-[#F3EEE5]/70">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#ea301f]" />
                <span>EIGIB BARBERSHOP · {items.length} KARYA ARSIP</span>
              </div>

              <h1 className="font-anton text-[clamp(3.6rem,11vw,9.2rem)] leading-[0.86] tracking-[-0.015em] text-[#F3EEE5] uppercase">
                CUT ARCHIVE{" "}
                <span className="font-instrument-italic font-normal lowercase text-[#ea301f]">
                  by Eigib
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base sm:text-lg text-[#a3a3a3] leading-relaxed">
                Kumpulan hasil potongan rambut, gradasi *skin fade*, *two-block*, dan
                suasana studio di Belimbing Padang. Klik foto mana saja untuk melihat
                detail gaya atau langsung memesan model yang sama.
              </p>
            </div>

            <Link
              href="/booking"
              data-cursor="cta"
              data-cursor-label="BOOK ↗"
              className="cta-wipe relative overflow-hidden inline-flex min-h-[54px] shrink-0 items-center justify-center gap-3 bg-[#FF7723] px-6 font-fc-condensed text-[22px] uppercase tracking-[0.03em] text-[#09080a] press-tactile"
            >
              <span className="cta-wipe-bg absolute inset-0 translate-y-full bg-[#ffffe3] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]" />
              <span className="relative z-10 flex items-center gap-2">
                Booking Kursi Sekarang <ArrowUpRight className="h-5 w-5" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. SCROLL-SPLIT SHOWCASE REEL FOR FEATURED CUTS */}
      {featuredItems.length > 0 && (
        <ShowcaseScrollSplit leftWord="FEATURED" rightWord="ARCHIVE">
          <div className="space-y-4">
            <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
              <span className="flex items-center gap-2 text-[#ffffe3]">
                <Scissors className="h-3.5 w-3.5 text-[#FF7723]" /> SOROTAN KARYA
                TERBAIK
              </span>
              <span>GESER / KLIK FOTO UNTUK DETAIL →</span>
            </div>

            <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory cursor-grab active:cursor-grabbing [scrollbar-width:thin]">
              {featuredItems.map((item, idx) => {
                const matchFilteredIdx = filteredItems.findIndex(
                  (f) => f.id === item.id
                );
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (matchFilteredIdx >= 0) {
                        openLightboxAt(matchFilteredIdx);
                      } else {
                        setSelectedCategory("SEMUA");
                        const fullIdx = items.findIndex((i) => i.id === item.id);
                        openLightboxAt(fullIdx >= 0 ? fullIdx : 0);
                      }
                    }}
                    data-cursor="cta"
                    data-cursor-label="VIEW ↗"
                    className="group relative w-[240px] sm:w-[270px] shrink-0 snap-start overflow-hidden border border-[#ffffe3]/20 bg-[#111111] p-2.5 text-left transition-all duration-300 hover:border-[#FF7723] press-tactile"
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#09080a]">
                      <Image
                        src={item.image_url}
                        alt={item.title}
                        fill
                        sizes="270px"
                        className="object-cover grayscale transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] md:group-hover:grayscale-0 md:group-hover:scale-[1.06]"
                      />
                      <span className="absolute top-2.5 left-2.5 bg-[#09080a]/85 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#FF7723]">
                        #{String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <p className="mt-3 truncate font-display text-base font-bold text-[#ffffe3] group-hover:text-[#FF7723] transition-colors">
                      {item.title}
                    </p>
                    <p className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
                      {item.category}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </ShowcaseScrollSplit>
      )}

      {/* 3. INTERACTIVE BEFORE & AFTER SLIDER (IF AVAILABLE) */}
      <BeforeAfterComparisonCard items={beforeAfterItems} />

      {/* 4. STICKY FILTER BAR + ASYMMETRIC WATERFALL GALLERY GRID */}
      <section className="border-t border-[#ffffe3]/15 bg-[#111111] py-16 sm:py-24">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8 lg:px-12">
          {/* Sticky Filter Tabs */}
          <div className="sticky top-0 z-30 -mx-4 mb-10 border-b border-[#ffffe3]/15 bg-[#111111]/92 px-4 py-4 backdrop-blur-md sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  const count =
                    cat === "SEMUA"
                      ? items.length
                      : items.filter((i) => i.category === cat).length;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`relative min-h-[44px] px-4 py-2 font-mono-tech text-xs uppercase transition-colors press-tactile ${
                        active
                          ? "text-[#09080a] font-semibold"
                          : "border border-[#ffffe3]/20 bg-[#09080a] text-[#a3a3a3] hover:border-[#FF7723]/60 hover:text-[#ffffe3]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="gallery-filter-pill"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 30,
                          }}
                          className="absolute inset-0 bg-[#FF7723]"
                        />
                      )}
                      <span className="relative z-10">
                        {cat} ({count})
                      </span>
                    </button>
                  );
                })}
              </div>

              <span className="font-mono-tech text-xs uppercase text-[#a3a3a3]">
                {filteredItems.length} FOTO DITAMPILKAN
              </span>
            </div>
          </div>

          {/* Gallery Grid with Sibling Dimming & Waterfall Parallax */}
          {filteredItems.length === 0 ? (
            <div className="border border-dashed border-[#ffffe3]/20 bg-[#09080a] p-12 text-center">
              <p className="font-mono-tech text-sm text-[#a3a3a3]">
                Belum ada foto di kategori ini. Tambahkan melalui Portal Owner Admin.
              </p>
            </div>
          ) : (
            <div className="group/grid grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item, idx) => (
                <WaterfallColumn key={item.id} columnIndex={idx}>
                  <RevealBlock delay={Math.min(idx * 0.04, 0.2)}>
                    <button
                      type="button"
                      onClick={() => openLightboxAt(idx)}
                      data-cursor="cta"
                      data-cursor-label="DETAIL ↗"
                      className="viewfinder-hover mugen-card group relative flex w-full flex-col overflow-hidden border border-[#3a3a3a] bg-[#09080a] p-3 text-left transition-all duration-300 md:group-hover/grid:opacity-55 md:hover:!opacity-100 hover:border-[#FF7723] press-tactile"
                    >
                      <ViewfinderCrosshairs />

                      {/* Bottom Crimson/Orange Wipe Bar */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-[4px] origin-left scale-x-0 bg-[#FF7723] transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] md:group-hover:scale-x-100"
                      />

                      {/* Photo Frame with Monochrome -> Color Hover + Slow Zoom */}
                      <div
                        className={`relative w-full overflow-hidden bg-[#141414] ${
                          idx % 2 === 0 ? "aspect-[3/4]" : "aspect-[4/5]"
                        }`}
                      >
                        <Image
                          src={item.image_url}
                          alt={item.title}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-cover grayscale transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] md:group-hover:grayscale-0 md:group-hover:scale-[1.05]"
                        />

                        {/* Subtle Dark Vignette */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09080a]/70 via-transparent to-transparent"
                        />

                        {/* Index + Tilted Category Badge on Hover */}
                        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between">
                          <span className="bg-[#09080a]/85 px-2 py-1 font-mono-tech text-[11px] font-bold text-[#FF7723]">
                            #{String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="border border-[#FF7723] bg-[#09080a]/90 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase text-[#FF7723] opacity-0 -rotate-3 transition-all duration-200 md:group-hover:opacity-100">
                            {item.category}
                          </span>
                        </div>
                      </div>

                      {/* Card Metadata Footer */}
                      <div className="mt-4 flex items-start justify-between gap-3 px-1 pb-2">
                        <div className="min-w-0 flex-1">
                          <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#FF7723]">
                            {item.category}
                          </span>
                          <h3 className="mt-1 truncate font-display text-xl font-bold text-[#ffffe3] transition-colors md:group-hover:text-[#FF7723]">
                            {item.title}
                          </h3>
                          {item.style_notes && (
                            <p className="mt-1 line-clamp-2 text-xs text-[#a3a3a3]">
                              {item.style_notes}
                            </p>
                          )}
                        </div>
                        <span className="mt-2 flex h-8 w-8 shrink-0 items-center justify-center border border-[#ffffe3]/20 text-[#ffffe3] transition-colors md:group-hover:border-[#FF7723] md:group-hover:bg-[#FF7723] md:group-hover:text-[#09080a]">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                    </button>
                  </RevealBlock>
                </WaterfallColumn>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. SCROLL-SCRUB EDITORIAL MANIFESTO BAND */}
      <section className="border-t border-[#ffffe3]/15 bg-[#09080a] py-20 sm:py-24">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8 lg:px-12">
          <ScrollScrubStatement
            words={[
              "Pilih",
              "gaya",
              "terbaik,",
              "tunjukkan",
              "referensi",
              "Anda,",
              "dan",
              "kami",
              "eksekusi",
              "dengan",
              "ketelitian",
              "satu",
              "kursi.",
            ]}
          />
          <ScrollHairline className="mt-12" color="bg-[#FF7723]/35" />
        </div>
      </section>

      {/* FULLSCREEN VIEWFINDER LIGHTBOX MODAL */}
      <AnimatePresence>
        {activeLightboxItem && lightboxIndex !== null && (
          <motion.div
            initial={shouldReduce ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduce ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#09080a]/92 p-3 sm:p-6 backdrop-blur-xl"
          >
            <motion.div
              initial={shouldReduce ? false : { opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduce ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="viewfinder-hover relative grid max-h-[92dvh] w-full max-w-5xl grid-cols-1 overflow-y-auto border border-[#ffffe3]/25 bg-[#111111] lg:grid-cols-12"
            >
              <ViewfinderCrosshairs />

              {/* Left Photo Preview with Zoom & Prev/Next */}
              <div className="relative flex min-h-[340px] sm:min-h-[480px] items-center justify-center overflow-hidden bg-[#09080a] lg:col-span-7">
                <Image
                  src={activeLightboxItem.image_url}
                  alt={activeLightboxItem.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className={`object-contain transition-transform duration-300 ${
                    zoomed ? "scale-150 cursor-zoom-out" : "scale-100 cursor-zoom-in"
                  }`}
                  onClick={() => setZoomed((z) => !z)}
                />

                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  aria-label="Zoom foto"
                  className="absolute top-3 left-3 z-20 flex h-10 w-10 items-center justify-center border border-[#ffffe3]/25 bg-[#09080a]/85 text-[#ffffe3] hover:border-[#FF7723] hover:text-[#FF7723]"
                >
                  {zoomed ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </button>

                {filteredItems.length > 1 && (
                  <div className="absolute inset-x-3 bottom-3 z-20 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => stepLightbox(-1)}
                      className="flex h-10 items-center gap-1.5 border border-[#ffffe3]/25 bg-[#09080a]/85 px-3 font-mono-tech text-xs text-[#ffffe3] hover:border-[#FF7723] hover:text-[#FF7723]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> PREV
                    </button>
                    <span className="bg-[#09080a]/85 px-2.5 py-1 font-mono-tech text-[11px] text-[#a3a3a3]">
                      {lightboxIndex + 1} / {filteredItems.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => stepLightbox(1)}
                      className="flex h-10 items-center gap-1.5 border border-[#ffffe3]/25 bg-[#09080a]/85 px-3 font-mono-tech text-xs text-[#ffffe3] hover:border-[#FF7723] hover:text-[#FF7723]"
                    >
                      NEXT <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Right Detail & Direct Look-to-Booking Panel */}
              <div className="flex flex-col justify-between border-t border-[#ffffe3]/15 p-6 sm:p-8 lg:col-span-5 lg:border-t-0 lg:border-l">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-xs uppercase text-[#FF7723]">
                      {activeLightboxItem.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(null)}
                      aria-label="Tutup lightbox"
                      className="flex h-10 w-10 items-center justify-center border border-[#ffffe3]/20 text-[#a3a3a3] hover:border-[#ea301f] hover:text-[#ffffe3]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#ffffe3]">
                    {activeLightboxItem.title}
                  </h2>

                  {activeLightboxItem.style_notes && (
                    <p className="text-sm leading-relaxed text-[#a3a3a3]">
                      {activeLightboxItem.style_notes}
                    </p>
                  )}

                  {activeLightboxItem.service && (
                    <div className="border-t border-[#ffffe3]/15 pt-4 space-y-2 font-mono-tech text-xs">
                      <div className="flex justify-between text-[#a3a3a3]">
                        <span>Rekomendasi Layanan</span>
                        <span className="text-[#ffffe3]">
                          {activeLightboxItem.service.name}
                        </span>
                      </div>
                      <div className="flex justify-between text-[#a3a3a3]">
                        <span>Estimasi &amp; Tarif</span>
                        <span className="font-bold text-[#FF7723]">
                          {activeLightboxItem.service.duration_minutes}M ·{" "}
                          {formatRupiah(activeLightboxItem.service.price)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-8 space-y-3">
                  <Link
                    href={
                      activeLightboxItem.service
                        ? `/booking?serviceId=${activeLightboxItem.service.id}&note=${encodeURIComponent(
                            `Ingin model seperti Gallery: ${activeLightboxItem.title}`
                          )}`
                        : `/booking?note=${encodeURIComponent(
                            `Ingin model seperti Gallery: ${activeLightboxItem.title}`
                          )}`
                    }
                    className="flex h-[54px] w-full items-center justify-between bg-[#FF7723] px-5 font-fc-condensed text-[21px] uppercase tracking-[0.03em] text-[#09080a] transition-colors hover:bg-[#ffffe3] press-tactile"
                  >
                    <span>BOOKING MODEL INI SEKARANG</span>
                    <span>↗</span>
                  </Link>
                  <p className="text-center font-mono-tech text-[10px] uppercase text-[#a3a3a3]">
                    Catatan potongan akan otomatis terisi di form booking
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
