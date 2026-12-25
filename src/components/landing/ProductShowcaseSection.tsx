"use client";

import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Droplets,
  LayoutGrid,
  List,
  PackageCheck,
  RotateCw,
  ShoppingBag,
  Sparkles,
  Wind,
} from "lucide-react";
import React, { useMemo, useRef, useState } from "react";
import { Interactive3DProductObject } from "./Interactive3DProductObject";
import {
  ParallaxExposureRuler,
  RevealBlock,
  ScrollCounter,
  ScrollDepthStage,
  ScrollHairline,
  ScrollKineticHeading,
  ScrollMovingSectionBg,
  ViewfinderCrosshairs,
  WaterfallColumn,
} from "@/components/motion/MotionPrimitives";
import { formatRupiah } from "@/lib/format";

export interface ShowcaseProductItem {
  id: number;
  name: string;
  category: string;
  description: string | null;
  price: number;
  stock: number;
  image_url: string | null;
}

type CatalogViewMode = "grid" | "list";

/**
 * Kartu Katalog Grid dengan Efek 3D X-Axis Flip (Jiro Caprix) + Glassmorphism + Viewfinder Crosshairs
 */
function ProductGridFlipCard({
  product,
  index,
  isSelectedInStage,
  onSelectForStage,
}: {
  product: ShowcaseProductItem;
  index: number;
  isSelectedInStage: boolean;
  onSelectForStage: (product: ShowcaseProductItem) => void;
}) {
  const shouldReduce = useReducedMotion();
  const [flipped, setFlipped] = useState(false);
  const [hovered, setHovered] = useState(false);
  const outOfStock = product.stock <= 0;

  return (
    <RevealBlock delay={Math.min(index * 0.05, 0.25)} className="h-full">
      <div style={{ perspective: 1400 }} className="relative h-full min-h-[380px] w-full">
        <motion.div
          animate={shouldReduce ? undefined : { rotateX: flipped ? 180 : 0 }}
          transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
          style={{ transformStyle: "preserve-3d" }}
          className="relative h-full min-h-[380px] w-full"
        >
          {/* FRONT FACE */}
          <div
            style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            data-cursor={flipped ? undefined : "product"}
            data-cursor-label={
              flipped ? undefined : outOfStock ? "HABIS" : `STOK ${product.stock}`
            }
            className={`mugen-card viewfinder-hover dg-glow-hover group relative flex h-full min-h-[380px] flex-col justify-between overflow-hidden border p-5 backdrop-blur-xl transition-all duration-200 ${
              flipped ? "pointer-events-none" : "pointer-events-auto"
            } ${
              isSelectedInStage
                ? "border-[#ff6200]/75 bg-[#141210]/95 shadow-[0_20px_48px_-18px_rgba(255,98,0,0.3)]"
                : "border-white/[0.12] bg-gradient-to-b from-white/[0.04] to-[#09080a]/95 hover:border-[#ea301f]/70"
            }`}
          >
            <ViewfinderCrosshairs />

            {/* Top Left Caprix Connector Nub when active in Stage */}
            {isSelectedInStage && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-[3px] top-1/2 h-8 w-[6px] -translate-y-1/2 bg-[#ff6200]"
              />
            )}

            {/* RAWLINE Bottom Expanding Crimson Rail */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 bottom-0 h-[4px] origin-left bg-[#ea301f] transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                hovered || isSelectedInStage ? "scale-x-100" : "scale-x-0"
              }`}
            />

            <div>
              {/* Header Badges */}
              <div className="flex items-center justify-between gap-2">
                <span className="border border-white/15 bg-black/50 px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#c4c9cd]">
                  {product.category}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-mono-tech text-[10px] font-bold uppercase tracking-[0.1em] ${
                    outOfStock
                      ? "bg-[#ea301f]/15 text-[#ea301f]"
                      : "bg-[#ffffe3]/10 text-[#ffffe3]"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      outOfStock ? "bg-[#ea301f]" : "bg-[#00cf78] ew-live-dot"
                    }`}
                  />
                  {outOfStock ? "Habis" : `Stok ${product.stock}`}
                </span>
              </div>

              {/* Center 3D Visual Stage with Radial Halo */}
              <div
                onClick={() => onSelectForStage(product)}
                className="relative my-5 flex h-40 cursor-pointer items-center justify-center overflow-hidden border border-white/[0.08] bg-[#0e0d10]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute h-28 w-28 rounded-full bg-[#ea301f]/18 blur-2xl transition-opacity duration-300 group-hover:opacity-100 opacity-60"
                />
                <Interactive3DProductObject product={product} size="md" />
              </div>

              <h3 className="font-display text-xl font-bold uppercase tracking-[-0.02em] text-[#ffffe3] transition-colors group-hover:text-[#ff6200]">
                {product.name}
              </h3>
              {product.description && (
                <p className="mt-1.5 line-clamp-2 text-xs sm:text-sm leading-relaxed text-[#a3a3a3]">
                  {product.description}
                </p>
              )}
            </div>

            {/* Footer Price & 3D Flip Trigger */}
            <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/[0.08] pt-4">
              <div>
                <p className="font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[#767676]">
                  HARGA ETALASE
                </p>
                <span className="font-mono-tech text-lg font-bold text-[#ffffe3]">
                  <ScrollCounter value={product.price} prefix="Rp " />
                </span>
              </div>

              <motion.button
                type="button"
                onClick={() => setFlipped(true)}
                whileTap={shouldReduce ? undefined : { scale: 0.94 }}
                data-cursor="cta"
                data-cursor-label="FLIP ↻"
                className="bh-diag-hover inline-flex min-h-[40px] items-center gap-1.5 border border-white/20 bg-[#141416] px-3 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.12em] text-[#ffffe3]"
              >
                <span>DETAIL</span>
                <RotateCw className="h-3.5 w-3.5 text-[#ff6200]" />
              </motion.button>
            </div>
          </div>

          {/* BACK FACE (Revealed on 3D Flip) */}
          <div
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateX(180deg)",
            }}
            className={`viewfinder-hover absolute inset-0 flex h-full min-h-[380px] flex-col justify-between border border-[#ea301f]/75 bg-[#141010]/95 p-5 backdrop-blur-2xl shadow-[0_24px_60px_-20px_rgba(234,48,31,0.35)] ${
              flipped ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            <ViewfinderCrosshairs colorClass="text-[#ea301f]/70" />

            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono-tech text-[10px] uppercase tracking-[0.16em]">
                <span className="text-[#ff6200]">SPEC // PRODUK #{product.id}</span>
                <button
                  type="button"
                  onClick={() => setFlipped(false)}
                  aria-label="Tutup detail"
                  className="inline-flex min-h-[34px] items-center gap-1 border border-white/15 px-2 text-[#c4c9cd] hover:border-[#ffffe3] hover:text-[#ffffe3]"
                >
                  <span>BALIK</span>
                  <RotateCw className="h-3 w-3" />
                </button>
              </div>

              <h4 className="mt-4 font-display text-lg font-bold uppercase text-[#ffffe3]">
                {product.name}
              </h4>

              <p className="mt-2 text-xs leading-relaxed text-[#c4c9cd]">
                {product.description ||
                  "Formula grooming profesional pilihan Khibran Hawari untuk menjaga tekstur, kilau sehat, dan kerapian potongan."}
              </p>

              {/* Telemetry Specs */}
              <div className="mt-4 space-y-2 border border-dashed border-[#767676]/55 bg-[#09080a]/90 p-3 font-mono-tech text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#767676]">KATEGORI</span>
                  <span className="text-[#ffffe3] uppercase">{product.category}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#767676]">PENGAMBILAN</span>
                  <span className="text-[#00cf78]">LANGSUNG DI STUDIO</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#767676]">KETERSEDIAAN</span>
                  <span className={outOfStock ? "text-[#ea301f]" : "text-[#ffffe3]"}>
                    {outOfStock ? "0 PCS (HABIS)" : `${product.stock} PCS TERSEDIA`}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-3">
              <button
                type="button"
                onClick={() => {
                  onSelectForStage(product);
                  setFlipped(false);
                }}
                className="min-h-[42px] w-full border border-[#ffffe3]/25 bg-black/60 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.12em] text-[#ffffe3] transition-colors hover:border-[#ff6200] hover:text-[#ff6200]"
              >
                TAMPILKAN DI PODIUM ↑
              </button>
              <Link
                href="/booking"
                data-cursor="cta"
                data-cursor-label="BOOKING ↗"
                className="flex min-h-[44px] w-full items-center justify-between bg-[#ea301f] px-4 font-mono-tech text-[11px] font-bold uppercase tracking-[0.12em] text-[#ffffe3] transition-colors hover:bg-[#ff6200]"
              >
                <span>TAMBAH SAAT BOOKING</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </RevealBlock>
  );
}

/**
 * Halaman / Seksi Etalase Produk 3D Interaktif Multi-Referensi:
 * - Jiro `how-it-works-petalle`: Elliptical 3D Studio Podium + Slot-Swap CTA Button
 * - Jiro `coffee-varient-laounge`: Pill Variant Switcher dengan shared `layoutId` spring dot + AnimatePresence Y-slide
 * - Jiro `pricing-caprix`: 3D Perspective X-Axis Card Flip + Animated SVG Circuit Trace
 * - Jiro `testimonial-sericamask`: Frosted Dark Glass Cards (`backdrop-blur-xl`)
 * - Utopia Tokyo & ThisIsFC88: View Switcher (`GRID 3D` vs `LIST CEPAT`), Sibling Dimming List View, & L-Brackets
 */
export function ProductShowcaseSection({
  products,
  asStandalonePage = false,
}: {
  products: ShowcaseProductItem[];
  asStandalonePage?: boolean;
}) {
  const shouldReduce = useReducedMotion();
  const [selectedProductId, setSelectedProductId] = useState<number>(
    products[0]?.id ?? 0
  );
  const [activeCategory, setActiveCategory] = useState<string>("SEMUA");
  const [viewMode, setViewMode] = useState<CatalogViewMode>("grid");
  const [hoveredRowId, setHoveredRowId] = useState<number | null>(null);
  const [ctaHovered, setCtaHovered] = useState(false);

  // 3D Tilt Pointer Tracking on Spotlight Podium Card
  const stageRef = useRef<HTMLDivElement>(null);
  const rawRotX = useMotionValue(0);
  const rawRotY = useMotionValue(0);
  const rawSpotX = useMotionValue(50);
  const rawSpotY = useMotionValue(40);
  const rotX = useSpring(rawRotX, { stiffness: 220, damping: 24 });
  const rotY = useSpring(rawRotY, { stiffness: 220, damping: 24 });
  const spotX = useSpring(rawSpotX, { stiffness: 180, damping: 26 });
  const spotY = useSpring(rawSpotY, { stiffness: 180, damping: 26 });
  const stageSpotlight = useMotionTemplate`radial-gradient(460px circle at ${spotX}% ${spotY}%, rgba(255, 98, 0, 0.16), transparent 68%)`;

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ["SEMUA", ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === "SEMUA") return products;
    return products.filter((p) => p.category === activeCategory);
  }, [products, activeCategory]);

  const activeStageProduct = useMemo(() => {
    return (
      products.find((p) => p.id === selectedProductId) ||
      filteredProducts[0] ||
      products[0] ||
      null
    );
  }, [products, filteredProducts, selectedProductId]);

  function handleStagePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (shouldReduce || e.pointerType !== "mouse" || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawRotY.set((px - 0.5) * 8);
    rawRotX.set((0.5 - py) * 6);
    rawSpotX.set(px * 100);
    rawSpotY.set(py * 100);
  }

  function handleStagePointerLeave() {
    rawRotX.set(0);
    rawRotY.set(0);
    rawSpotX.set(50);
    rawSpotY.set(40);
  }

  const HeadingTag = asStandalonePage ? "h1" : "h2";

  return (
    <section
      id="produk"
      className="relative overflow-x-clip border-t border-[#ffffe3]/15 bg-[#0b0a0c] py-16 sm:py-24 text-[#ffffe3]"
    >
      <ScrollMovingSectionBg watermark="HAIR CARE" accent="#ff6200" direction={1} />
      {/* Subtle Ambient Dot Grain */}
      <div
        aria-hidden="true"
        className="bh-carbon-bg pointer-events-none absolute inset-0 opacity-40"
      />

      <div className="relative z-10 mx-auto max-w-[1600px] px-4 sm:px-8 lg:px-12">
        <ParallaxExposureRuler label="SHOWCASE // HAIR_CARE_LAB" className="mb-6" />

        {/* Header Row */}
        <RevealBlock>
          <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#ea301f]">
                <span className="ew-live-dot h-1.5 w-1.5 rounded-full bg-[#ea301f]" />
                [ 03 // ETALASE GROOMING STUDIO ]
              </span>
              <HeadingTag className="group/katalog relative mt-2 inline-block cursor-default font-display text-4xl sm:text-6xl font-bold uppercase tracking-[-0.04em] text-[#ffffe3] transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 hover:tracking-[-0.01em] hover:drop-shadow-[0_0_22px_rgba(255,98,0,0.32)]">
                <ScrollKineticHeading
                  words={["hair care", "KATALOG STUDIO"]}
                  accentIndex={0}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none mt-1 block h-[2.5px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#ea301f] via-[#ff6200] to-[#ffffe3] transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/katalog:scale-x-100"
                />
              </HeadingTag>
              <p className="mt-3 max-w-xl text-sm sm:text-base text-[#a3a3a3] leading-relaxed">
                Produk pilihan etalase Kuranji, Padang. Jelajahi panggung podium, balik kartu untuk spesifikasi detail, atau tambahkan langsung saat memesan jadwal cukur.
              </p>
            </div>

            {/* Jiro Petalle Slot-Swap + Diagonal Arrow Primary CTA */}
            <Link
              href="/booking"
              onMouseEnter={() => setCtaHovered(true)}
              onMouseLeave={() => setCtaHovered(false)}
              data-cursor="cta"
              data-cursor-label="BOOKING ↗"
              className="group relative inline-flex h-[54px] shrink-0 items-center justify-between gap-4 overflow-hidden rounded-full border border-[#ff6200] bg-[#ff6200] px-6 font-mono-tech text-xs font-bold uppercase tracking-[0.14em] text-[#09080a] shadow-[0_14px_30px_rgba(255,98,0,0.24)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#ffffe3] active:scale-[0.97]"
            >
              <span className="relative overflow-hidden leading-none">
                <span
                  className={`block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    ctaHovered ? "-translate-y-full" : "translate-y-0"
                  }`}
                >
                  TAMBAH SAAT BOOKING
                </span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-full block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    ctaHovered ? "-translate-y-full" : "translate-y-0"
                  }`}
                >
                  PILIH DI FORM BOOKING
                </span>
              </span>
              <ArrowRight
                className={`h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  ctaHovered ? "-rotate-45" : "rotate-0"
                }`}
              />
            </Link>
          </div>
        </RevealBlock>

        {/* INTERACTIVE 3D PODIUM SPOTLIGHT STAGE (Petalle Podium + Coffee Variant Selector + 3D Tilt) */}
        {activeStageProduct && (
          <ScrollDepthStage className="mb-12">
            <div style={{ perspective: 1300 }}>
            <motion.div
              ref={stageRef}
              onPointerMove={handleStagePointerMove}
              onPointerLeave={handleStagePointerLeave}
              style={
                shouldReduce
                  ? undefined
                  : { rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }
              }
              className="viewfinder-hover relative overflow-hidden border border-dashed border-[#767676]/65 bg-gradient-to-br from-[#161418] via-[#100f12] to-[#09080a] p-6 sm:p-8 lg:p-10 shadow-[0_32px_90px_-24px_rgba(234,48,31,0.28)]"
            >
              <ViewfinderCrosshairs />

              {/* Pointer Optical Spotlight */}
              {!shouldReduce && (
                <motion.div
                  aria-hidden="true"
                  style={{ background: stageSpotlight }}
                  className="pointer-events-none absolute inset-0 z-0"
                />
              )}

              {/* Subtle 3D Grid Backwall */}
              <div
                aria-hidden="true"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(255,255,227,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,227,0.03) 1px, transparent 1px)",
                  backgroundSize: "48px 48px",
                }}
                className="pointer-events-none absolute inset-0"
              />

              <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                {/* LEFT COLUMN: Active Product Telemetry & Copy */}
                <div className="lg:col-span-4 space-y-4">
                  <div className="inline-flex items-center gap-2 border border-[#ff6200]/45 bg-[#ff6200]/10 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#ff6200]">
                    <Sparkles className="h-3 w-3" />
                    <span>PODIUM SPOTLIGHT // {activeStageProduct.category}</span>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`info-${activeStageProduct.id}`}
                      initial={shouldReduce ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-3"
                    >
                      <h3 className="font-display text-3xl sm:text-4xl font-bold uppercase leading-[0.98] tracking-[-0.03em] text-[#ffffe3]">
                        {activeStageProduct.name}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#a3a3a3]">
                        {activeStageProduct.description ||
                          "Produk perawatan rambut berkualitas studio yang dapat langsung ditambahkan saat melakukan reservasi."}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 pt-2 font-mono-tech">
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.14em] text-[#767676]">
                            HARGA ETALASE
                          </p>
                          <p className="text-2xl font-bold text-[#ff6200]">
                            {formatRupiah(activeStageProduct.price)}
                          </p>
                        </div>
                        <div className="h-8 w-[1px] bg-white/15" />
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.14em] text-[#767676]">
                            STOK STUDIO
                          </p>
                          <p
                            className={`text-sm font-bold uppercase ${
                              activeStageProduct.stock > 0
                                ? "text-[#00cf78]"
                                : "text-[#ea301f]"
                            }`}
                          >
                            {activeStageProduct.stock > 0
                              ? `${activeStageProduct.stock} PCS READY`
                              : "STOK HABIS"}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Quick Highlight Features Strip */}
                  <div className="flex flex-wrap gap-2 pt-2 font-mono-tech text-[10px] uppercase text-[#c4c9cd] sm:grid sm:grid-cols-3">
                    <div className="flex flex-1 min-w-[100px] items-center gap-1.5 border border-white/10 bg-black/40 p-2">
                      <PackageCheck className="h-3.5 w-3.5 shrink-0 text-[#00cf78]" />
                      <span>ORI STUDIO</span>
                    </div>
                    <div className="flex flex-1 min-w-[100px] items-center gap-1.5 border border-white/10 bg-black/40 p-2">
                      <Wind className="h-3.5 w-3.5 shrink-0 text-[#ff6200]" />
                      <span>MATTE/PRO</span>
                    </div>
                    <div className="flex flex-1 min-w-[100px] items-center gap-1.5 border border-white/10 bg-black/40 p-2">
                      <Droplets className="h-3.5 w-3.5 shrink-0 text-[#ea301f]" />
                      <span>NO RESIDUE</span>
                    </div>
                  </div>
                </div>

                {/* CENTER COLUMN: Animated 3D Podium Cylinder Stage */}
                <div className="lg:col-span-4 relative flex min-h-[280px] sm:min-h-[320px] flex-col items-center justify-center">
                  {/* Ambient Halo Behind Product */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute h-56 w-56 rounded-full bg-[#ff6200]/16 blur-[60px]"
                  />

                  {/* Animated Product Floating on Podium (Clean Swap without Blocking Infinite Keyframes) */}
                  <div className="relative z-20 flex h-64 items-center justify-center">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`visual-${activeStageProduct.id}`}
                        initial={shouldReduce ? false : { y: 18, opacity: 0, scale: 0.94 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={shouldReduce ? { opacity: 0 } : { y: -16, opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <Interactive3DProductObject product={activeStageProduct} size="lg" />
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Elliptical 3D Studio Podium Cylinder (Adapted from Petalle) */}
                  <div aria-hidden="true" className="relative -mt-6 flex flex-col items-center">
                    <div
                      style={{
                        background:
                          "radial-gradient(ellipse at 45% 40%, #3a373b 0%, #201e24 58%, #121115 100%)",
                        boxShadow: "inset 0 -2px 6px rgba(255, 98, 0, 0.35)",
                      }}
                      className="relative z-10 h-7 w-52 sm:w-60 rounded-[50%] border border-[#ff6200]/45"
                    />
                    <div
                      style={{
                        background:
                          "linear-gradient(90deg, #0d0c0f 0%, #242126 38%, #2e2a30 52%, #19171c 78%, #09080a 100%)",
                        boxShadow: "0 24px 36px -8px rgba(0, 0, 0, 0.75)",
                      }}
                      className="-mt-3.5 h-8 w-52 sm:w-60 rounded-b-[110px_22px] border-x border-b border-white/15"
                    />
                  </div>
                  <span className="mt-2 font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[#767676]">
                    HOVER UNTUK PUTAR · KLIK OBJEK
                  </span>
                </div>

                {/* RIGHT COLUMN: Pill Variant Switcher (Jiro Coffee-Varient `layoutId` Spring Selector) */}
                <div className="lg:col-span-4 space-y-3">
                  <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#a3a3a3]">
                    <span>PILIH VARIAN PRODUK</span>
                    <span className="text-[#ff6200]">{products.length} ITEM</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-2">
                    {products.slice(0, 6).map((prod, idx) => {
                      const isActive = activeStageProduct.id === prod.id;
                      return (
                        <motion.button
                          key={prod.id}
                          type="button"
                          onClick={() => setSelectedProductId(prod.id)}
                          whileHover={shouldReduce ? undefined : { scale: 1.03, y: -2 }}
                          whileTap={shouldReduce ? undefined : { scale: 0.96 }}
                          data-cursor="cta"
                          data-cursor-label="LIHAT PRODUK"
                          className={`group/pill relative flex min-h-[78px] flex-col justify-between overflow-hidden border p-3 text-left transition-colors duration-200 ${
                            isActive
                              ? "border-[#ff6200] bg-[#1e1713] shadow-[0_12px_28px_-14px_rgba(255,98,0,0.45)]"
                              : "border-white/12 bg-[#111014]/90 hover:border-white/35"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono-tech text-[10px] text-[#767676]">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            {isActive && (
                              <motion.span
                                layoutId="product-stage-active-dot"
                                transition={{ type: "spring", stiffness: 320, damping: 28 }}
                                className="h-2 w-2 rounded-full bg-[#ff6200] shadow-[0_0_8px_#ff6200]"
                              />
                            )}
                          </div>

                          <div className="mt-1 flex items-center gap-2">
                            <Interactive3DProductObject product={prod} size="sm" interactive={false} />
                            <div className="min-w-0">
                              <p className="truncate font-display text-xs font-bold uppercase text-[#ffffe3]">
                                {prod.name}
                              </p>
                              <p className="font-mono-tech text-[10px] text-[#ff6200]">
                                {formatRupiah(prod.price)}
                              </p>
                            </div>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
            </div>
          </ScrollDepthStage>
        )}

        {/* Animated Neon Circuit Divider (Caprix Style) */}
        <div className="relative mb-8 h-4 w-full overflow-hidden">
          <svg
            viewBox="0 0 1200 16"
            preserveAspectRatio="none"
            className="h-full w-full"
            fill="none"
            aria-hidden="true"
          >
            <path d="M0 8 H420 L440 2 H760 L780 8 H1200" stroke="rgba(255,255,227,0.12)" strokeWidth="1" />
            {!shouldReduce && (
              <motion.path
                d="M0 8 H420 L440 2 H760 L780 8 H1200"
                stroke="#ea301f"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="110 1100"
                animate={{ strokeDashoffset: [1200, -150] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: [0.4, 0, 0.2, 1] }}
              />
            )}
          </svg>
        </div>

        {/* FILTER & VIEW MODE BAR (Category Spring Pills + GRID/LIST Switcher) */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          {/* Category Filter Pills */}
          <div
            role="tablist"
            aria-label="Filter kategori produk"
            className="flex flex-wrap items-center gap-1.5 border border-white/10 bg-[#111014] p-1"
          >
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`relative min-h-[44px] px-3.5 font-mono-tech text-[11px] uppercase tracking-[0.12em] transition-colors ${
                    active ? "font-bold text-[#09080a]" : "text-[#a3a3a3] hover:text-[#ffffe3]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="product-category-pill"
                      transition={{ type: "spring", stiffness: 320, damping: 28 }}
                      className="pointer-events-none absolute inset-0 z-0 bg-[#ffffe3]"
                    />
                  )}
                  <span className="relative z-20">{cat}</span>
                </button>
              );
            })}
          </div>

          {/* View Mode Toggle: 3D Grid vs Fast List (Utopia Tokyo Inspired) */}
          <div className="inline-flex items-center gap-1.5 self-start border border-white/10 bg-[#111014] p-1 sm:self-auto">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              data-cursor="cta"
              data-cursor-label="GRID"
              className={`relative flex min-h-[44px] items-center gap-2 px-3.5 font-mono-tech text-[11px] uppercase tracking-[0.12em] transition-colors ${
                viewMode === "grid" ? "font-bold text-[#09080a]" : "text-[#a3a3a3] hover:text-[#ffffe3]"
              }`}
            >
              {viewMode === "grid" && (
                <motion.span
                  layoutId="product-view-pill"
                  transition={{ type: "spring", stiffness: 320, damping: 28 }}
                  className="pointer-events-none absolute inset-0 z-0 bg-[#ff6200]"
                />
              )}
              <LayoutGrid className="relative z-20 h-3.5 w-3.5" />
              <span className="relative z-20">GRID</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode("list")}
              data-cursor="cta"
              data-cursor-label="LIST CEPAT"
              className={`relative flex min-h-[44px] items-center gap-2 px-3.5 font-mono-tech text-[11px] uppercase tracking-[0.12em] transition-colors ${
                viewMode === "list" ? "font-bold text-[#09080a]" : "text-[#a3a3a3] hover:text-[#ffffe3]"
              }`}
            >
              {viewMode === "list" && (
                <motion.span
                  layoutId="product-view-pill"
                  transition={{ type: "spring", stiffness: 320, damping: 28 }}
                  className="pointer-events-none absolute inset-0 z-0 bg-[#ff6200]"
                />
              )}
              <List className="relative z-20 h-3.5 w-3.5" />
              <span className="relative z-20">LIST CEPAT</span>
            </button>
          </div>
        </div>

        {/* CATALOG VIEWPORT (Animated Morph Between GRID 3D and LIST CEPAT) */}
        <AnimatePresence mode="wait">
          {filteredProducts.length === 0 ? (
            <motion.div
              key="empty-products"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="border border-dashed border-[#767676]/55 bg-[#111111] p-10 text-center"
            >
              <ShoppingBag className="mx-auto h-8 w-8 text-[#767676]" />
              <p className="mt-3 font-display text-lg font-bold uppercase text-[#ffffe3]">
                Belum Ada Produk pada Kategori Ini
              </p>
            </motion.div>
          ) : viewMode === "grid" ? (
            <motion.div
              key="grid-mode"
              initial={shouldReduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filteredProducts.map((prod, idx) => (
                <WaterfallColumn key={prod.id} columnIndex={idx}>
                  <ProductGridFlipCard
                    product={prod}
                    index={idx}
                    isSelectedInStage={activeStageProduct?.id === prod.id}
                    onSelectForStage={(item) => setSelectedProductId(item.id)}
                  />
                </WaterfallColumn>
              ))}
            </motion.div>
          ) : (
            /* LIST MODE (Utopia Tokyo List + ThisIsFC88 Sibling Dimming + Petalle Arrow Turn) */
            <motion.div
              key="list-mode"
              initial={shouldReduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="divide-y divide-dashed divide-[#767676]/45 border-y border-dashed border-[#767676]/45"
            >
              {filteredProducts.map((prod, idx) => {
                const isRowHovered = hoveredRowId === prod.id;
                const isDimmed = hoveredRowId !== null && !isRowHovered;
                const outOfStock = prod.stock <= 0;

                return (
                  <div
                    key={prod.id}
                    onMouseEnter={() => {
                      setHoveredRowId(prod.id);
                      setSelectedProductId(prod.id);
                    }}
                    onMouseLeave={() => setHoveredRowId(null)}
                    className={`bh-diag-hover group/row relative flex flex-col justify-between gap-4 px-4 py-5 transition-opacity duration-200 sm:flex-row sm:items-center ${
                      isDimmed ? "md:opacity-50" : "opacity-100"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span className="font-mono-tech text-xs text-[#ff6200]">
                        [{String(idx + 1).padStart(2, "0")}]
                      </span>
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center border border-white/15 bg-[#121115] p-1">
                        <Interactive3DProductObject product={prod} size="sm" interactive={false} />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-lg sm:text-xl font-bold uppercase text-[#ffffe3] transition-colors group-hover/row:text-[#ff6200]">
                            {prod.name}
                          </h3>
                          <span className="border border-white/15 px-2 py-0.5 font-mono-tech text-[10px] uppercase text-[#a3a3a3]">
                            {prod.category}
                          </span>
                        </div>
                        {prod.description && (
                          <p className="mt-1 max-w-xl text-xs text-[#a3a3a3] line-clamp-1">
                            {prod.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="text-left sm:text-right font-mono-tech">
                        <p className="text-base font-bold text-[#ffffe3]">
                          {formatRupiah(prod.price)}
                        </p>
                        <p
                          className={`text-[10px] uppercase ${
                            outOfStock ? "text-[#ea301f]" : "text-[#00cf78]"
                          }`}
                        >
                          {outOfStock ? "Stok Habis" : `Stok: ${prod.stock}`}
                        </p>
                      </div>

                      <Link
                        href="/booking"
                        data-cursor="cta"
                        data-cursor-label="AMBIL ↗"
                        className="inline-flex min-h-[44px] items-center gap-2 border border-white/25 bg-[#141416] px-4 font-mono-tech text-[11px] font-bold uppercase tracking-[0.12em] text-[#ffffe3] transition-colors hover:border-[#ea301f] hover:bg-[#ea301f]"
                      >
                        <span>BOOKING</span>
                        <ArrowUpRight
                          className={`h-4 w-4 transition-transform duration-300 ${
                            isRowHovered ? "rotate-0 text-[#ffffe3]" : "rotate-45 text-[#ff6200]"
                          }`}
                        />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        <ScrollHairline className="mt-12" color="bg-[#ffffe3]/12" />
      </div>
    </section>
  );
}
