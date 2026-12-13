"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Maximize2 } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import type { PublicGalleryItem } from "./GalleryExperience";
import { ViewfinderCrosshairs } from "./MotionPrimitives";

function formatRupiah(val: number) {
  return `Rp ${val.toLocaleString("id-ID")}`;
}

/**
 * Pinned Lookbook Showcase (Mugen Sticky + DG Cinema Viewfinder + RAWLINE Editorial + Horizontal Scroll Track)
 * - Outer container memiliki tinggi ekstra (260vh di desktop) agar inner viewport menempel (position: sticky).
 * - Saat user scroll vertikal, track foto di kanan bergerak horizontal dengan efek depth 3D,
 *   sementara panel editorial di kiri memperbarui judul, catatan gaya, dan exposure progress secara real-time.
 */
export function PinnedLookbookShowcase({
  items,
  onOpenItem,
}: {
  items: PublicGalleryItem[];
  onOpenItem: (item: PublicGalleryItem) => void;
}) {
  const shouldReduce = useReducedMotion();
  const containerRef = useRef<HTMLElement>(null);

  const featured = useMemo(() => {
    const flagged = items.filter((i) => i.is_featured);
    const pool = flagged.length >= 3 ? flagged : items;
    return pool.slice(0, 5);
  }, [items]);

  const [activeIdx, setActiveIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Track horizontal translation driven by vertical scroll
  const maxShiftPct = Math.max(0, (featured.length - 1) * 56);
  const trackX = useTransform(
    scrollYProgress,
    [0, 1],
    ["0%", `-${maxShiftPct}%`]
  );
  const progressScaleX = useTransform(scrollYProgress, [0, 1], [0.06, 1]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (featured.length <= 1) return;
    const next = Math.min(
      featured.length - 1,
      Math.max(0, Math.round(latest * (featured.length - 1)))
    );
    if (next !== activeIdx) {
      setActiveIdx(next);
    }
  });

  if (featured.length === 0) return null;

  const activeItem = featured[activeIdx] ?? featured[0];

  return (
    <section
      ref={containerRef}
      aria-label="Pinned Lookbook Showcase"
      className={`relative border-b border-[#edebe4]/15 bg-[#0e0e0e] ${
        shouldReduce ? "py-14" : "lg:h-[260vh]"
      }`}
    >
      {/* Sticky Viewport Stage (tanpa overflow-hidden di parent agar sticky bekerja) */}
      <div
        className={`${
          shouldReduce
            ? "relative"
            : "lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:flex lg:items-center"
        } overflow-x-clip py-12 lg:py-0`}
      >
        {/* Subtle Background Grid Hairlines (Mugen / Elian Kent) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mx-auto max-w-[1600px] border-x border-[#edebe4]/[0.07]"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1600px] px-4 sm:px-8 lg:px-12">
          {/* Top Viewfinder Bar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[#767676]/50 pb-3 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#edebe4]/60">
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#ff5227] animate-pulse" />
              [PINNED LOOKBOOK • SCROLL UNTUK MENJELAJAH]
            </span>
            <span className="tabular-nums text-[#edebe4]">
              FRAME {String(activeIdx + 1).padStart(2, "0")} /{" "}
              {String(featured.length).padStart(2, "0")}
            </span>
          </div>

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* LEFT 1/3: Editorial Info & Controls */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#ff5227]">
                  {activeItem.category}
                </p>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeItem.id}
                    initial={shouldReduce ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduce ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-2 space-y-3"
                  >
                    <h2 className="font-display text-3xl sm:text-4xl xl:text-5xl font-bold uppercase leading-[0.95] tracking-[-0.02em] text-[#edebe4]">
                      {activeItem.title}
                    </h2>
                    <p className="max-w-md text-sm leading-relaxed text-[#edebe4]/70">
                      {activeItem.style_notes ||
                        "Potongan presisi dengan detail gradasi bersih dan finishing natural khas Eigib Barbershop."}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Linked Service Metadata */}
              {activeItem.service && (
                <div className="inline-flex flex-wrap items-center gap-4 border border-[#edebe4]/15 bg-[#141413] px-4 py-2.5 font-mono-tech text-xs">
                  <span className="uppercase text-[#edebe4]/60">
                    {activeItem.service.name}
                  </span>
                  <span className="text-[#ff5227] font-semibold tabular-nums">
                    {formatRupiah(activeItem.service.price)}
                  </span>
                  <span className="text-[#edebe4]/45 tabular-nums">
                    {activeItem.service.duration_minutes}M
                  </span>
                </div>
              )}

              {/* Hairline Progress Bar */}
              <div className="space-y-2">
                <div className="h-[2px] w-full bg-[#edebe4]/15 overflow-hidden">
                  <motion.div
                    className="h-full w-full origin-left bg-[#ff5227]"
                    style={{ scaleX: shouldReduce ? 1 : progressScaleX }}
                  />
                </div>
                <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#edebe4]/45">
                  <span>01</span>
                  <span>SCROLL PROGRESS</span>
                  <span>{String(featured.length).padStart(2, "0")}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenItem(activeItem)}
                  data-cursor="cta"
                  data-cursor-label="LIGHTBOX ↗"
                  className="inline-flex min-h-[44px] items-center gap-2 border border-[#edebe4]/30 bg-[#141413] px-5 font-mono-tech text-xs uppercase tracking-[0.08em] text-[#edebe4] transition-colors hover:border-[#ff5227] hover:text-[#ff5227] press-tactile"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Lihat Detail</span>
                </button>

                <Link
                  href="/booking"
                  data-cursor="cta"
                  data-cursor-label="BOOK ↗"
                  className="inline-flex min-h-[44px] items-center gap-2 border border-[#ff5227] bg-[#ff5227] px-5 font-mono-tech text-xs font-bold uppercase tracking-[0.08em] text-[#0b0b0a] transition-colors hover:bg-[#edebe4] hover:border-[#edebe4] press-tactile"
                >
                  <span>Booking Gaya Ini</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* RIGHT 2/3: Horizontal Scroll-Driven 3D Track */}
            <div className="lg:col-span-7 overflow-hidden">
              <motion.div
                style={{ x: shouldReduce ? 0 : trackX }}
                className="flex gap-5 sm:gap-6 will-change-transform"
              >
                {featured.map((item, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      onClick={() => onOpenItem(item)}
                      animate={{
                        scale: isActive ? 1 : 0.93,
                        opacity: isActive ? 1 : 0.52,
                      }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      data-cursor="cta"
                      data-cursor-label="BUKA ↗"
                      className={`group relative shrink-0 w-[78vw] sm:w-[54vw] lg:w-[400px] xl:w-[440px] aspect-[4/5] border text-left transition-colors ${
                        isActive
                          ? "border-[#ff5227] shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
                          : "border-[#edebe4]/20 hover:border-[#edebe4]/50"
                      } bg-[#141413]`}
                    >
                      <ViewfinderCrosshairs />

                      <Image
                        src={item.image_url}
                        alt={item.title}
                        fill
                        sizes="(max-width: 640px) 78vw, (max-width: 1024px) 54vw, 440px"
                        className={`object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isActive
                            ? "grayscale-0 group-hover:scale-105"
                            : "grayscale group-hover:grayscale-0"
                        }`}
                      />

                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0b0a]/90 via-transparent to-[#0b0b0a]/25"
                      />

                      {/* Top Badges */}
                      <div className="absolute left-3 right-3 top-3 flex items-center justify-between font-mono-tech text-[10px] uppercase">
                        <span className="border border-[#edebe4]/25 bg-[#0b0b0a]/80 px-2 py-0.5 text-[#edebe4]">
                          #{String(idx + 1).padStart(2, "0")}
                        </span>
                        {item.before_image_url && (
                          <span className="bg-[#ff5227] px-2 py-0.5 font-bold text-[#0b0b0a]">
                            BEFORE / AFTER
                          </span>
                        )}
                      </div>

                      {/* Bottom Caption */}
                      <div className="absolute inset-x-0 bottom-0 p-4">
                        <p className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#ff5227]">
                          {item.category}
                        </p>
                        <p className="mt-1 font-display text-lg sm:text-xl font-bold uppercase text-[#edebe4] line-clamp-1">
                          {item.title}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
