"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Flame,
  Grid2x2,
  Layers,
  Maximize2,
  Minimize2,
  MoveHorizontal,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ParallaxExposureRuler,
  RevealBlock,
  ScrollDepthStage,
  ScrollHairline,
  ScrollMovingSectionBg,
  ScrollVelocitySkew,
  ViewfinderCrosshairs,
  WaterfallColumn,
} from "@/components/motion/MotionPrimitives";
import { formatRupiah } from "@/lib/format";
import { LookbookShowcase } from "./LookbookShowcase";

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

type GalleryViewMode = "slit" | "flow" | "grid";

/**
 * Mode 1: SLIT ACCORDION (Inspirasi Philipp Antoni phlntn.com + TryKala Dashed Rail)
 * - Item aktif mengembang menjadi bingkai utama 1:1 / 4:5 bertepi hairline crisp
 * - Item non-aktif menyempit menjadi irisan vertikal tipis di kiri & kanan
 * - Hover/klik irisan langsung memekarkan bingkai; klik bingkai aktif membuka Lightbox detail
 */
function SlitAccordionGallery({
  items,
  onOpenLightbox,
}: {
  items: PublicGalleryItem[];
  onOpenLightbox: (idx: number) => void;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const safeActiveIdx = items.length > 0 ? Math.min(activeIdx, items.length - 1) : 0;

  if (items.length === 0) return null;

  const activeItem = items[safeActiveIdx];
  const progressPct =
    items.length > 1 ? (safeActiveIdx / (items.length - 1)) * 100 : 100;

  return (
    <div className="space-y-6">
      {/* Desktop Horizontal Hairline Slit Accordion */}
      <div className="hidden md:flex h-[520px] xl:h-[580px] w-full items-stretch border border-[#edebe4]/20 bg-[#0b0b0a]">
        {items.map((item, idx) => {
          const isActive = idx === safeActiveIdx;
          return (
            <motion.button
              key={item.id}
              type="button"
              layout
              onMouseEnter={() => setActiveIdx(idx)}
              onClick={() => {
                if (isActive) {
                  onOpenLightbox(idx);
                } else {
                  setActiveIdx(idx);
                }
              }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              data-cursor="cta"
              data-cursor-label={isActive ? "BUKA DETAIL ↗" : `#${String(idx + 1).padStart(2, "0")}`}
              className={`group relative overflow-hidden border-r last:border-r-0 border-[#edebe4]/15 text-left transition-colors ${
                isActive ? "flex-[6]" : "flex-[0.65] hover:flex-[0.9]"
              }`}
            >
              {/* Photo */}
              <Image
                src={item.image_url}
                alt={item.title}
                fill
                sizes={isActive ? "55vw" : "12vw"}
                className={`object-cover transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isActive
                    ? "grayscale-0 scale-100"
                    : "grayscale opacity-45 scale-105 group-hover:opacity-80 group-hover:grayscale-0"
                }`}
              />

              {/* Subtle Dark Scrim */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                  isActive
                    ? "bg-gradient-to-t from-[#0b0b0a]/90 via-transparent to-[#0b0b0a]/25"
                    : "bg-[#0b0b0a]/35"
                }`}
              />

              {/* Narrow Vertical Slice Index when collapsed */}
              {!isActive && (
                <div className="relative z-10 flex h-full flex-col items-center justify-between py-5 font-mono-tech text-[11px] text-[#edebe4]/70">
                  <span>{String(idx + 1).padStart(2, "0")}</span>
                  <span className="origin-center -rotate-90 whitespace-nowrap uppercase tracking-[0.2em] text-[#edebe4]/80 group-hover:text-[#ff5227]">
                    {item.category}
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ff5227] opacity-0 group-hover:opacity-100" />
                </div>
              )}

              {/* Active Expanded Frame Metadata Overlay */}
              {isActive && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-8"
                >
                  <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-[0.14em]">
                    <span className="border border-[#ff5227] bg-[#0b0b0a]/85 px-2.5 py-1 text-[#ff5227]">
                      FRAME {String(idx + 1).padStart(2, "0")} /{" "}
                      {String(items.length).padStart(2, "0")}
                    </span>
                    <span className="bg-[#0b0b0a]/85 px-2.5 py-1 text-[#edebe4]/80">
                      KLIK UNTUK LIGHTBOX &amp; BOOKING ↗
                    </span>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <span className="font-mono-tech text-xs uppercase text-[#ff5227]">
                        {item.category}
                      </span>
                      <h3 className="mt-1 font-anton text-3xl sm:text-5xl font-normal uppercase leading-[0.95] text-[#edebe4]">
                        {item.title}
                      </h3>
                      {item.style_notes && (
                        <p className="mt-2 max-w-lg text-sm text-[#edebe4]/75 line-clamp-2">
                          {item.style_notes}
                        </p>
                      )}
                    </div>
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[#ff5227] bg-[#ff5227] text-[#0b0b0a]">
                      <ArrowUpRight className="h-5 w-5" />
                    </span>
                  </div>
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Mobile Clean Active Frame + Slice Strip */}
      <div className="space-y-4 md:hidden">
        <button
          type="button"
          onClick={() => onOpenLightbox(safeActiveIdx)}
          className="relative block aspect-[4/5] w-full overflow-hidden border border-[#edebe4]/25 bg-[#0b0b0a] text-left"
        >
          <Image
            src={activeItem.image_url}
            alt={activeItem.title}
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0a]/90 via-transparent to-transparent" />
          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
            <div>
              <span className="font-mono-tech text-[10px] uppercase text-[#ff5227]">
                {activeItem.category}
              </span>
              <h3 className="font-anton text-2xl uppercase leading-none text-[#edebe4]">
                {activeItem.title}
              </h3>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#ff5227] text-[#0b0b0a]">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </button>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`relative h-16 w-14 shrink-0 overflow-hidden border transition-all ${
                idx === safeActiveIdx
                  ? "border-[#ff5227] ring-1 ring-[#ff5227]"
                  : "border-[#edebe4]/20 opacity-50"
              }`}
            >
              <Image
                src={item.image_url}
                alt={item.title}
                fill
                sizes="56px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      </div>

      {/* TryKala-Inspired Dashed Progress Rail with Moving Red Vertical Marker */}
      <div className="flex items-center justify-between gap-4 border-t border-dashed border-[#edebe4]/20 pt-4 font-mono-tech text-xs uppercase text-[#a3a3a3]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() =>
              setActiveIdx((safeActiveIdx - 1 + items.length) % items.length)
            }
            className="flex h-9 w-9 items-center justify-center border border-[#edebe4]/20 hover:border-[#ff5227] hover:text-[#ff5227]"
            aria-label="Frame sebelumnya"
          >
            ←
          </button>
          <span className="text-[#edebe4] tabular-nums">
            {String(safeActiveIdx + 1).padStart(2, "0")} /{" "}
            {String(items.length).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={() => setActiveIdx((safeActiveIdx + 1) % items.length)}
            className="flex h-9 w-9 items-center justify-center border border-[#edebe4]/20 hover:border-[#ff5227] hover:text-[#ff5227]"
            aria-label="Frame berikutnya"
          >
            →
          </button>
        </div>

        {/* Dashed Track + Red Vertical Playhead (TryKala SKIP -> bar style) */}
        <div className="relative hidden flex-1 sm:block max-w-md h-4 flex items-center">
          <div className="w-full border-b border-dashed border-[#767676]" />
          <motion.span
            animate={{ left: `${progressPct}%` }}
            transition={{ type: "spring", stiffness: 280, damping: 28 }}
            className="absolute top-0 bottom-0 w-[3px] -translate-x-1/2 bg-[#EB0004] shadow-[0_0_8px_#EB0004]"
          />
        </div>

        <button
          type="button"
          onClick={() => onOpenLightbox(safeActiveIdx)}
          className="inline-flex items-center gap-2 text-[#ff5227] hover:text-[#edebe4]"
        >
          <span>DETAIL &amp; BOOKING</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}

/**
 * Mode 2: FLOW 3D (Inspirasi Nero nero.lorenzobocchi.com)
 * - Watermark monumental "EIGIB" di belakang kanvas
 * - Kartu foto tersusun dalam perspektif 3D melengkung; hover menegakkan kartu & memunculkan warna penuh
 */
function NeroFlow3DGallery({
  items,
  onOpenLightbox,
}: {
  items: PublicGalleryItem[];
  onOpenLightbox: (idx: number) => void;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (items.length === 0) return null;

  return (
    <div className="relative overflow-hidden border border-[#edebe4]/15 bg-[#050505] py-16 sm:py-24">
      {/* Giant Faint Background Watermark ("EIGIB" ala NERO) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
      >
        <span className="font-anton text-[26vw] sm:text-[22vw] leading-none tracking-[-0.04em] text-[#edebe4]/[0.045] uppercase">
          EIGIB
        </span>
      </div>

      <div className="relative z-10 flex items-center gap-6 overflow-x-auto px-6 sm:px-12 pb-6 snap-x snap-mandatory [perspective:1200px] [scrollbar-width:thin]">
        {items.map((item, idx) => {
          const isHovered = hoveredIdx === idx;
          const isDimmed = hoveredIdx !== null && !isHovered;
          const tiltAngle = idx % 2 === 0 ? -10 : 10;

          return (
            <motion.button
              key={item.id}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={() => onOpenLightbox(idx)}
              animate={{
                rotateY: isHovered ? 0 : tiltAngle,
                scale: isHovered ? 1.06 : isDimmed ? 0.94 : 0.98,
                opacity: isDimmed ? 0.45 : 1,
                y: idx % 2 === 1 && !isHovered ? 24 : 0,
              }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              data-cursor="cta"
              data-cursor-label="INSPECT ↗"
              style={{ transformStyle: "preserve-3d" }}
              className="group relative w-[250px] sm:w-[290px] shrink-0 snap-center border border-[#edebe4]/20 bg-[#0b0b0a] p-2.5 text-left hover:border-[#ff5227] will-change-transform"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#111111]">
                <Image
                  src={item.image_url}
                  alt={item.title}
                  fill
                  sizes="290px"
                  className="object-cover grayscale transition-all duration-700 group-hover:grayscale-0 group-hover:scale-105"
                />
                <span className="absolute top-2.5 left-2.5 bg-[#050505]/85 px-2 py-0.5 font-mono-tech text-[10px] text-[#edebe4]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 px-1 pb-1">
                <div className="min-w-0">
                  <p className="truncate font-display text-base font-bold text-[#edebe4] group-hover:text-[#ff5227] transition-colors">
                    {item.title}
                  </p>
                  <p className="font-mono-tech text-[10px] uppercase text-[#a3a3a3]">
                    {item.category}
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#ff5227]" />
              </div>
            </motion.button>
          );
        })}
      </div>

      <div className="relative z-10 mt-6 flex items-center justify-between px-6 sm:px-12 font-mono-tech text-[11px] uppercase text-[#edebe4]/55">
        <span>FLOW MODE · PERSPECTIVE ARCHIVE</span>
        <span>GESER &amp; KLIK KARTU UNTUK DETAIL ↗</span>
      </div>
    </div>
  );
}

/**
 * Interactive Before & After Comparison Slider (Astrox-inspired)
 */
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
    <section className="border-t border-[#edebe4]/15 bg-[#0b0b0a] py-16 sm:py-24">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-8 lg:px-12">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#ff5227]">
              [ TRANSFORMASI NYATA ]
            </span>
            <h2 className="mt-2 font-fc-condensed text-4xl sm:text-6xl font-normal uppercase leading-[0.9] tracking-[-0.03em] text-[#edebe4]">
              BEFORE &amp; AFTER{" "}
              <span className="font-instrument-italic lowercase text-[#ff5227]">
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
                      ? "border-[#ff5227] bg-[#ff5227] text-[#0b0b0a] font-semibold"
                      : "border-[#edebe4]/20 bg-[#131311] text-[#a3a3a3] hover:text-[#edebe4]"
                  }`}
                >
                  {item.title}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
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
              className="relative aspect-[4/3] sm:aspect-[16/10] w-full cursor-ew-resize overflow-hidden border border-[#edebe4]/25 bg-[#131311] select-none touch-none"
            >
              <Image
                src={activeItem.image_url}
                alt={`After — ${activeItem.title}`}
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover"
              />
              <span className="pointer-events-none absolute top-3 right-3 z-10 border border-[#ff5227] bg-[#0b0b0a]/85 px-2.5 py-1 font-mono-tech text-[10px] font-bold uppercase text-[#ff5227]">
                AFTER · HASIL AKHIR
              </span>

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
                <span className="pointer-events-none absolute top-3 left-3 border border-[#edebe4]/35 bg-[#0b0b0a]/85 px-2.5 py-1 font-mono-tech text-[10px] font-bold uppercase text-[#edebe4]">
                  BEFORE · KONDISI AWAL
                </span>
              </div>

              <div
                style={{ left: `${sliderPct}%` }}
                className="pointer-events-none absolute inset-y-0 z-20 w-[2px] -translate-x-1/2 bg-[#ff5227] shadow-[0_0_16px_#ff5227]"
              >
                <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#0b0b0a] bg-[#ff5227] text-[#0b0b0a] shadow-xl">
                  <MoveHorizontal className="h-5 w-5" />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="viewfinder-hover relative border border-dashed border-[#767676] bg-[#131311] p-6 sm:p-8 space-y-5">
              <ViewfinderCrosshairs />
              <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
                <span className="text-[#ff5227]">{activeItem.category}</span>
                <span>INTERACTIVE SLIDER</span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#edebe4]">
                {activeItem.title}
              </h3>

              {activeItem.style_notes && (
                <p className="text-sm sm:text-base leading-relaxed text-[#edebe4]/70">
                  {activeItem.style_notes}
                </p>
              )}

              {activeItem.service && (
                <div className="border-t border-dashed border-[#767676] pt-4 space-y-1.5 font-mono-tech text-xs">
                  <div className="flex justify-between text-[#a3a3a3]">
                    <span>Layanan Terkait</span>
                    <span className="text-[#edebe4]">{activeItem.service.name}</span>
                  </div>
                  <div className="flex justify-between text-[#a3a3a3]">
                    <span>Tarif &amp; Durasi</span>
                    <span className="text-[#ff5227] font-bold">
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
                className="flex h-[54px] w-full items-center justify-between bg-[#ff5227] px-5 font-fc-condensed text-[20px] uppercase tracking-[0.03em] text-[#0b0b0a] transition-colors hover:bg-[#edebe4] press-tactile"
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

/**
 * Version 2 Gallery Experience:
 * Synthesizing Nero (3-Mode View Switcher & Flow 3D), Philipp Antoni (Slit Accordion),
 * SheiChobi (Solid+Outline Title, Safelight Mode `R`, Collection Row Index & Inverted Pills),
 * and TryKala (Dashed Borders, Path Prefix Hover & Dashed Progress Rail).
 */
export function GalleryExperience({ items }: { items: PublicGalleryItem[] }) {
  const shouldReduce = useReducedMotion();
  const [viewMode, setViewMode] = useState<GalleryViewMode>("slit");
  const [safelight, setSafelight] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("SEMUA");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.category)));
    return ["SEMUA", ...unique];
  }, [items]);

  const collectionStats = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.category)));
    return unique.map((cat) => ({
      category: cat,
      count: items.filter((i) => i.category === cat).length,
    }));
  }, [items]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === "SEMUA") return items;
    return items.filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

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

  // Global keyboard shortcuts: 'R' toggles Darkroom Safelight Mode (SheiChobi motif)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if ((e.key === "r" || e.key === "R") && lightboxIndex === null) {
        setSafelight((s) => !s);
      }
      if (lightboxIndex !== null) {
        if (e.key === "Escape") setLightboxIndex(null);
        if (e.key === "ArrowRight") stepLightbox(1);
        if (e.key === "ArrowLeft") stepLightbox(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, stepLightbox]);

  useEffect(() => {
    if (lightboxIndex !== null) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [lightboxIndex]);

  const viewModes: Array<{
    id: GalleryViewMode;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "slit",
      label: "SLIT ACCORDION",
      icon: <SlidersHorizontal className="h-3.5 w-3.5" />,
    },
    {
      id: "flow",
      label: "FLOW CAROUSEL",
      icon: <Layers className="h-3.5 w-3.5" />,
    },
    {
      id: "grid",
      label: "DARKROOM GRID",
      icon: <Grid2x2 className="h-3.5 w-3.5" />,
    },
  ];

  return (
    <div
      className={`relative w-full transition-colors duration-500 ${
        safelight
          ? "bg-[#1a0504] text-[#ffd6c9]"
          : "bg-[#0b0b0a] text-[#edebe4]"
      }`}
    >
      {/* Analog Darkroom Safelight Ambient Filter Overlay (SheiChobi 'R' key motif) */}
      {safelight && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 bg-[#ff3b14]/15 mix-blend-color"
        />
      )}

      {/* 1. SHEICHOBI-INSPIRED DARKROOM HERO HEADER */}
      <section className="relative overflow-hidden border-b border-[#edebe4]/15 py-12 sm:py-16 lg:py-20">
        {/* SVG Film Grain Texture */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.04]"
        >
          <filter id="sheichobi-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#sheichobi-grain)" />
        </svg>

        <div className="relative z-10 mx-auto max-w-[1600px] px-4 sm:px-8 lg:px-12">
          <ParallaxExposureRuler label="THE DARKROOM // EIGIB ARCHIVE" className="mb-6" />

          {/* Top 3-Part Strip + Safelight Pill Toggle */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-dashed border-[#767676]/60 pb-4 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#edebe4]/60">
            <span>THE DARKROOM · EIGIB PADANG</span>
            <span className="hidden md:inline">STUDIO GROOMING PORTFOLIO · SINCE 2024</span>
            <button
              type="button"
              onClick={() => setSafelight((s) => !s)}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-full border px-4 py-1.5 font-mono-tech text-[11px] uppercase transition-all press-tactile ${
                safelight
                  ? "border-[#ff5227] bg-[#ff5227] text-[#0b0b0a] font-bold shadow-[0_0_20px_rgba(255,82,39,0.5)]"
                  : "border-[#edebe4]/25 bg-[#131311] text-[#edebe4] hover:border-[#ff5227] hover:text-[#ff5227]"
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              <span>
                {safelight ? "SAFELIGHT ON · TEKAN R" : "DARKROOM SAFELIGHT (R)"}
              </span>
            </button>
          </div>

          {/* Monumental Two-Line Solid + Outline Split Title (SheiChobi Hero) */}
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <h1
                data-cursor="cta"
                data-cursor-label="ARCHIVE"
                className="group/galhead relative inline-block cursor-default font-anton text-[clamp(4rem,13vw,11rem)] uppercase leading-[0.86] tracking-[-0.02em]"
              >
                <span className="block text-[#edebe4] transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/galhead:translate-x-2">
                  CUT
                </span>
                <span
                  style={{
                    WebkitTextStroke: "1.5px #edebe4",
                    color: "transparent",
                  }}
                  className="block transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/galhead:-translate-x-1 group-hover/galhead:![color:#ff5227] group-hover/galhead:![-webkit-text-stroke:1.5px_#ff5227]"
                >
                  ARCHIVE
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-[#edebe4]/65">
                Jelajahi koleksi gaya potongan rambut kami dalam tiga mode tampilan
                interaktif: Slit Accordion, Flow View, dan Darkroom Grid. Pilih foto
                mana saja untuk melihat detail potongan atau langsung menjadwalkan
                sesi Anda.
              </p>
            </div>

            {/* Right Stats Stack (SheiChobi 84 FRAMES / 06 COLLECTIONS style) */}
            <div className="flex flex-col items-start gap-4 lg:items-end">
              <div className="flex gap-6 font-mono-tech text-xs uppercase text-[#edebe4]/80">
                <div>
                  <span className="block text-2xl font-bold text-[#ff5227] tabular-nums">
                    {String(items.length).padStart(2, "0")}
                  </span>
                  <span className="text-[10px] text-[#edebe4]/50">FRAMES</span>
                </div>
                <div className="border-l border-dashed border-[#767676] pl-6">
                  <span className="block text-2xl font-bold text-[#edebe4] tabular-nums">
                    {String(collectionStats.length).padStart(2, "0")}
                  </span>
                  <span className="text-[10px] text-[#edebe4]/50">COLLECTIONS</span>
                </div>
              </div>

              <Link
                href="/booking"
                data-cursor="cta"
                data-cursor-label="BOOK ↗"
                className="inline-flex min-h-[48px] items-center gap-3 border border-[#ff5227] bg-[#ff5227] px-6 font-fc-condensed text-[20px] uppercase tracking-[0.04em] text-[#0b0b0a] transition-colors hover:bg-[#edebe4] press-tactile"
              >
                <span>Booking Kursi Sekarang</span>
                <span>↗</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SHEICHOBI-STYLE NUMBERED COLLECTION INDEX ROWS (FILTER ON CLICK) */}
      <section className="relative overflow-hidden border-b border-[#edebe4]/15 bg-[#131311] py-12 sm:py-16">
        <ScrollMovingSectionBg watermark="KOLEKSI" accent="#ff5227" direction={1} />
        <div className="relative z-10 mx-auto max-w-[1600px] px-4 sm:px-8 lg:px-12">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-[-0.02em] text-[#edebe4]">
              PILIH{" "}
              <span className="font-instrument-italic font-normal lowercase text-[#ff5227]">
                koleksi
              </span>
            </h2>
            <span className="font-mono-tech text-[11px] uppercase text-[#edebe4]/50">
              KLIK BARIS UNTUK FILTER ↓
            </span>
          </div>

          <ScrollVelocitySkew>
            <div className="divide-y divide-dashed divide-[#767676]/60 border-y border-dashed border-[#767676]/60">
            {collectionStats.map((col, idx) => {
              const active = selectedCategory === col.category;
              return (
                <button
                  key={col.category}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(
                      active ? "SEMUA" : col.category
                    );
                    document
                      .getElementById("gallery-stage")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="group flex w-full cursor-pointer items-center justify-between gap-4 py-4 px-2 text-left transition-colors hover:bg-[#edebe4]/[0.04]"
                >
                  <div className="flex items-center gap-4 sm:gap-8">
                    <span className="font-mono-tech text-xs text-[#ff5227]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={`font-display text-xl sm:text-3xl font-bold uppercase transition-transform duration-200 group-hover:translate-x-2 ${
                        active ? "text-[#ff5227]" : "text-[#edebe4]"
                      }`}
                    >
                      {col.category}
                    </span>
                    {/* TryKala-inspired subtle path reveal on hover */}
                    <span className="hidden md:inline font-mono-tech text-xs text-[#767676] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                      eigib.barber/{col.category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 font-mono-tech text-xs uppercase text-[#edebe4]/70">
                    <span>{String(col.count).padStart(2, "0")} FRAMES</span>
                    <span className="text-[#ff5227] transition-transform duration-200 group-hover:translate-y-0.5">
                      ↓
                    </span>
                  </div>
                </button>
              );
            })}
            </div>
          </ScrollVelocitySkew>
        </div>
      </section>

      {/* 2.5. PINNED LOOKBOOK SHOWCASE (STICKY SCROLL HORIZONTAL TRACK) */}
      <LookbookShowcase
        items={items}
        onOpenItem={(item) => {
          const idx = filteredItems.findIndex((i) => i.id === item.id);
          if (idx >= 0) {
            setLightboxIndex(idx);
          } else {
            setSelectedCategory("SEMUA");
            const allIdx = items.findIndex((i) => i.id === item.id);
            if (allIdx >= 0) setLightboxIndex(allIdx);
          }
        }}
      />

      {/* 3. MULTI-VIEW GALLERY STAGE (NERO PILL SWITCHER + INVERTED CATEGORY PILLS) */}
      <section id="gallery-stage" className="relative overflow-hidden py-14 sm:py-20">
        <ScrollMovingSectionBg watermark="GALLERY" accent="#ff5227" direction={-1} />
        <div className="relative z-10 mx-auto max-w-[1600px] px-4 sm:px-8 lg:px-12">
          {/* Controls Bar: Nero Segmented Pill Switcher + SheiChobi Inverted Category Pills */}
          <div className="mb-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            {/* SheiChobi Inverted Category Pills */}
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
                    className={`min-h-[42px] rounded-full border px-4 font-mono-tech text-[11px] uppercase tracking-[0.1em] transition-all press-tactile ${
                      active
                        ? "border-[#edebe4] bg-[#edebe4] text-[#0b0b0a] font-bold"
                        : "border-[#edebe4]/20 bg-transparent text-[#edebe4]/70 hover:border-[#ff5227] hover:text-[#ff5227]"
                    }`}
                  >
                    {cat} · {String(count).padStart(2, "0")}
                  </button>
                );
              })}
            </div>

            {/* Nero Floating View Mode Switcher Pill */}
            <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[#edebe4]/20 bg-[#131311] p-1 self-start lg:self-auto">
              {viewModes.map((mode) => {
                const isActive = viewMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setViewMode(mode.id)}
                    className={`relative flex min-h-[38px] items-center gap-2 rounded-full px-4 font-mono-tech text-[11px] uppercase tracking-[0.08em] transition-colors ${
                      isActive
                        ? "text-[#0b0b0a] font-bold"
                        : "text-[#edebe4]/75 hover:text-[#edebe4]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nero-view-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 28 }}
                        className="absolute inset-0 rounded-full bg-[#ff5227]"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      {mode.icon}
                      <span>{mode.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stage Switcher Content */}
          <ScrollDepthStage>
          {filteredItems.length === 0 ? (
            <div className="border border-dashed border-[#767676] bg-[#131311] p-12 text-center">
              <p className="font-mono-tech text-sm text-[#edebe4]/60">
                Belum ada foto pada kategori ini. Unggah lewat Dashboard Admin → Gallery.
              </p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {viewMode === "slit" && (
                <motion.div
                  key="mode-slit"
                  initial={shouldReduce ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                >
                  <SlitAccordionGallery
                    items={filteredItems}
                    onOpenLightbox={openLightboxAt}
                  />
                </motion.div>
              )}

              {viewMode === "flow" && (
                <motion.div
                  key="mode-flow"
                  initial={shouldReduce ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                >
                  <NeroFlow3DGallery
                    items={filteredItems}
                    onOpenLightbox={openLightboxAt}
                  />
                </motion.div>
              )}

              {viewMode === "grid" && (
                <motion.div
                  key="mode-grid"
                  initial={shouldReduce ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className="group/grid grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
                >
                  {filteredItems.map((item, idx) => (
                    <WaterfallColumn key={item.id} columnIndex={idx}>
                      <RevealBlock delay={Math.min(idx * 0.04, 0.2)} className="h-full">
                      <button
                        type="button"
                        onClick={() => openLightboxAt(idx)}
                        data-cursor="cta"
                        data-cursor-label="DETAIL ↗"
                        className="viewfinder-hover group relative flex w-full flex-col overflow-hidden border border-dashed border-[#767676] bg-[#131311] p-3 text-left transition-all duration-300 md:group-hover/grid:opacity-55 md:hover:!opacity-100 hover:border-[#ff5227] press-tactile"
                      >
                        <ViewfinderCrosshairs />
                        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#0b0b0a]">
                          <Image
                            src={item.image_url}
                            alt={item.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover grayscale transition-all duration-700 ease-out md:group-hover:grayscale-0 md:group-hover:scale-105"
                          />
                          <span className="absolute top-2.5 left-2.5 bg-[#0b0b0a]/85 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#ff5227]">
                            #{String(idx + 1).padStart(2, "0")}
                          </span>
                        </div>
                        <div className="mt-4 flex items-center justify-between gap-3 border-t border-dashed border-[#767676]/60 pt-3">
                          <div className="min-w-0">
                            <span className="font-mono-tech text-[10px] uppercase text-[#ff5227]">
                              {item.category}
                            </span>
                            <h3 className="truncate font-display text-lg font-bold text-[#edebe4] group-hover:text-[#ff5227] transition-colors">
                              {item.title}
                            </h3>
                          </div>
                          <span className="font-mono-tech text-xs text-[#ff5227]">→</span>
                        </div>
                      </button>
                      </RevealBlock>
                    </WaterfallColumn>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          )}
          </ScrollDepthStage>
        </div>
      </section>

      {/* 4. BEFORE & AFTER SLIDER */}
      <BeforeAfterComparisonCard items={beforeAfterItems} />

      <div className="mx-auto max-w-[1600px] px-4 pb-12 sm:px-8 lg:px-12">
        <ScrollHairline color="bg-[#ff5227]/30" />
      </div>

      {/* FULLSCREEN VIEWFINDER LIGHTBOX MODAL */}
      <AnimatePresence>
        {activeLightboxItem && lightboxIndex !== null && (
          <motion.div
            initial={shouldReduce ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduce ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]/92 p-3 sm:p-6 backdrop-blur-xl"
          >
            <motion.div
              initial={shouldReduce ? false : { opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduce ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="viewfinder-hover relative grid max-h-[92dvh] w-full max-w-5xl grid-cols-1 overflow-y-auto border border-[#edebe4]/25 bg-[#131311] lg:grid-cols-12"
            >
              <ViewfinderCrosshairs />

              <div className="relative flex min-h-[340px] sm:min-h-[480px] items-center justify-center overflow-hidden bg-[#0b0b0a] lg:col-span-7">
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
                  className="absolute top-3 left-3 z-20 flex h-10 w-10 items-center justify-center border border-[#edebe4]/25 bg-[#0b0b0a]/85 text-[#edebe4] hover:border-[#ff5227] hover:text-[#ff5227]"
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
                      className="flex h-10 items-center gap-1.5 border border-[#edebe4]/25 bg-[#0b0b0a]/85 px-3 font-mono-tech text-xs text-[#edebe4] hover:border-[#ff5227] hover:text-[#ff5227]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> PREV
                    </button>
                    <span className="bg-[#0b0b0a]/85 px-2.5 py-1 font-mono-tech text-[11px] text-[#a3a3a3]">
                      {lightboxIndex + 1} / {filteredItems.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => stepLightbox(1)}
                      className="flex h-10 items-center gap-1.5 border border-[#edebe4]/25 bg-[#0b0b0a]/85 px-3 font-mono-tech text-xs text-[#edebe4] hover:border-[#ff5227] hover:text-[#ff5227]"
                    >
                      NEXT <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-between border-t border-dashed border-[#767676] p-6 sm:p-8 lg:col-span-5 lg:border-t-0 lg:border-l">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-xs uppercase text-[#ff5227]">
                      {activeLightboxItem.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(null)}
                      aria-label="Tutup lightbox"
                      className="flex h-10 w-10 items-center justify-center border border-[#edebe4]/20 text-[#a3a3a3] hover:border-[#ff5227] hover:text-[#edebe4]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#edebe4]">
                    {activeLightboxItem.title}
                  </h2>

                  {activeLightboxItem.style_notes && (
                    <p className="text-sm leading-relaxed text-[#edebe4]/70">
                      {activeLightboxItem.style_notes}
                    </p>
                  )}

                  {activeLightboxItem.service && (
                    <div className="border-t border-dashed border-[#767676] pt-4 space-y-2 font-mono-tech text-xs">
                      <div className="flex justify-between text-[#a3a3a3]">
                        <span>Rekomendasi Layanan</span>
                        <span className="text-[#edebe4]">
                          {activeLightboxItem.service.name}
                        </span>
                      </div>
                      <div className="flex justify-between text-[#a3a3a3]">
                        <span>Estimasi &amp; Tarif</span>
                        <span className="font-bold text-[#ff5227]">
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
                    className="flex h-[54px] w-full items-center justify-between bg-[#ff5227] px-5 font-fc-condensed text-[21px] uppercase tracking-[0.03em] text-[#0b0b0a] transition-colors hover:bg-[#edebe4] press-tactile"
                  >
                    <span>BOOKING MODEL INI SEKARANG</span>
                    <span>↗</span>
                  </Link>
                  <p className="text-center font-mono-tech text-[10px] uppercase text-[#a3a3a3]">
                    Catatan potongan otomatis terisi di form booking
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
