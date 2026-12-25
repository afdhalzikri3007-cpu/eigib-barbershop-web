"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { KineticInput } from "@/components/ui/KineticTypingField";

/**
 * Heroic 3D Isometric Block Letter "E"
 * Direkayasa dengan proyeksi aksonometrik 30° presisi (tanpa engine 3D eksternal):
 * - Autoplay CAD Blueprint Scanner & Isometric Floating Prism:
 *   Prisma melayang halus di atas bayangan CAD, sementara garis pemindai drafting vermilion #fa3600
 *   menyapu naik-turun menyingkap warna bidang isometrik secara otomatis (berbeda dari rotasi 3D Navbar).
 * - Hover penuh menyingkap seluruh prisma #fa3600 secara langsung.
 */
export function IsometricLetterE() {
  const shouldReduce = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  // Koordinat matematis proyeksi 30° isometrik untuk blok huruf E solid (occlusion-sorted):
  const botShelf = "179.6,203.1 242.4,166.8 174.6,127.7 111.8,163.9";
  const midShelf = "179.6,148 227.3,120.4 159.5,81.3 111.8,108.8";
  const topRoof = "152,108.8 242.4,56.6 174.6,17.5 84.2,69.7";
  const spineLeft = "84.2,208.9 152,248 152,108.8 84.2,69.7";
  const frontE =
    "152,248 242.4,195.8 242.4,166.8 179.6,203.1 179.6,177 227.3,149.4 227.3,120.4 179.6,148 179.6,121.9 242.4,85.6 242.4,56.6 152,108.8";

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group/logo relative flex h-full min-h-[260px] w-full items-center justify-center p-6 sm:p-10 select-none"
    >
      {/* CAD Radial Axis Orbit Marker (Autoplay slow architectural spin) */}
      {!shouldReduce && (
        <motion.div
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
          className="pointer-events-none absolute h-[230px] w-[230px] rounded-full border border-dashed border-[#282828]/20"
        >
          <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#fa3600]" />
          <span className="absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full border border-[#282828]/50 bg-[#f3f2ef]" />
        </motion.div>
      )}

      <div className="relative flex aspect-square w-full max-w-[260px] flex-col items-center justify-center">
        {/* Autoplay Levitating Isometric Prism Container */}
        <motion.div
          animate={
            shouldReduce
              ? undefined
              : hovered
              ? { y: -6, scale: 1.04 }
              : { y: [0, -7, 0] }
          }
          transition={
            hovered
              ? { type: "spring", stiffness: 320, damping: 22 }
              : { duration: 4.2, repeat: Infinity, ease: "easeInOut" }
          }
          className="relative h-full w-full"
        >
          {/* Layer 1: Monochrome Architectural Wireframe Sketch */}
          <svg
            viewBox="0 0 320 270"
            className="h-full w-full"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Isometric 3D Letter E Eigib"
          >
            <g stroke="#282828" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round">
              <polygon points={botShelf} fill="#f3f2ef" />
              <polygon points={midShelf} fill="#f3f2ef" />
              <polygon points={topRoof} fill="#f3f2ef" />
              <polygon points={spineLeft} fill="#f3f2ef" />
              <polygon points={frontE} fill="#f3f2ef" />
            </g>
          </svg>

          {/* Layer 2A: Autoplay Vermilion #fa3600 Scanner Band Reveal (sweeps vertically continuously) */}
          {!shouldReduce && (
            <motion.div
              aria-hidden="true"
              animate={{
                clipPath: hovered
                  ? "inset(0% 0% 0% 0%)"
                  : [
                      "inset(0% 0% 82% 0%)",
                      "inset(76% 0% 4% 0%)",
                      "inset(0% 0% 82% 0%)",
                    ],
              }}
              transition={
                hovered
                  ? { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                  : { duration: 4.6, repeat: Infinity, ease: "easeInOut" }
              }
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <svg
                viewBox="0 0 320 270"
                className="h-full w-full"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g stroke="#282828" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
                  <polygon points={botShelf} fill="#ff6b3d" />
                  <polygon points={midShelf} fill="#ff6b3d" />
                  <polygon points={topRoof} fill="#ff5424" />
                  <polygon points={spineLeft} fill="#cf2900" />
                  <polygon points={frontE} fill="#fa3600" />
                </g>
              </svg>
            </motion.div>
          )}

          {/* CAD Horizontal Drafting Scanner Beam */}
          {!shouldReduce && !hovered && (
            <motion.div
              aria-hidden="true"
              animate={{ top: ["10%", "86%", "10%"] }}
              transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-x-4 flex items-center gap-1"
            >
              <span className="h-1 w-1 bg-[#fa3600]" />
              <span className="h-[1.5px] flex-1 bg-gradient-to-r from-[#fa3600] via-[#fa3600]/80 to-[#fa3600]" />
              <span className="h-1 w-1 bg-[#fa3600]" />
            </motion.div>
          )}
        </motion.div>

        {/* Ground CAD Isometric Ellipse Shadow breathing in sync with prism levitation */}
        {!shouldReduce && (
          <motion.div
            aria-hidden="true"
            animate={
              hovered
                ? { scaleX: 1.05, opacity: 0.28 }
                : { scaleX: [0.92, 0.78, 0.92], opacity: [0.22, 0.12, 0.22] }
            }
            transition={
              hovered
                ? { duration: 0.25 }
                : { duration: 4.2, repeat: Infinity, ease: "easeInOut" }
            }
            className="pointer-events-none -mt-3 h-3 w-28 rounded-full bg-[#282828]/25 blur-[3px]"
          />
        )}
      </div>
    </div>
  );
}

/** Crosshair "+" Sudut CAD heronaiapp.com */
function HeronCornerCrosshair({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      className={`pointer-events-none absolute z-20 h-3 w-3 text-[#282828] ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M5.995 0V12" stroke="currentColor" strokeWidth="1" />
      <path d="M12 5.995H0" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/**
 * Tipografi Monumental "E I G I B" gaya CAD Blueprint Heron AI
 * Dilengkapi dengan:
 * - Garis tepi penggaris milimeter di ke-4 sisi + 4 crosshair (+) sudut
 * - Konstruksi huruf geometris BT Grotesk bertepi rata & chamfered corner
 * - Garis ekstensi overshoot gambar teknik di sudut-sudut stroke
 * - Masker rembesan tinta organik (SVG feTurbulence + feDisplacementMap) yang bereaksi ke scroll & hover kursor
 */
export function MonumentalEigibCad() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  // Koordinat kursor pada persentase SVG (cx, cy)
  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(48);
  const smoothMouseX = useSpring(mouseX, { stiffness: 120, damping: 22 });
  const smoothMouseY = useSpring(mouseY, { stiffness: 120, damping: 22 });

  const hoverRadiusTarget = useMotionValue(20);
  const smoothHoverRadius = useSpring(hoverRadiusTarget, {
    stiffness: 65,
    damping: 18,
    mass: 0.7,
  });

  // Scroll trigger persis heronaiapp.com (data-start="85" data-end="75")
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 92%", "end 72%"],
  });
  const scrollBloom = useTransform(scrollYProgress, [0, 0.55, 1], [14, 34, 72]);

  useEffect(() => {
    hoverRadiusTarget.set(hovered ? 44 : 18);
  }, [hovered, hoverRadiusTarget]);

  const cxPct = useTransform(smoothMouseX, (v) => `${v}%`);
  const cyPct = useTransform(smoothMouseY, (v) => `${v}%`);
  const cursorRadiusPct = useTransform(smoothHoverRadius, (v) => `${v}%`);
  const scrollRadiusPct = useTransform(scrollBloom, (v) => `${v}%`);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    mouseX.set(Math.max(0, Math.min(100, x)));
    mouseY.set(Math.max(0, Math.min(100, y)));
  }

  // Definisi path huruf geometris "E I G I B" dalam viewBox="0 0 1600 360"
  // Area vertikal huruf: y=58 hingga y=302 (tinggi 244), seimbang kiri-kanan (135..1465)
  const glyphPaths = [
    // Huruf E (135..385)
    "M 135 58 L 385 58 L 385 104 L 188 104 L 188 156 L 352 156 L 352 202 L 188 202 L 188 256 L 385 256 L 385 302 L 135 302 Z",
    // Huruf I pertama (472..528 - lebar seragam 56px)
    "M 472 58 L 528 58 L 528 302 L 472 302 Z",
    // Huruf G chamfered geometric architectural (618..912)
    "M 664 58 L 866 58 L 912 104 L 912 132 L 856 132 L 856 112 L 844 104 L 682 104 L 672 114 L 672 246 L 682 256 L 844 256 L 858 242 L 858 202 L 774 202 L 774 162 L 912 162 L 912 256 L 866 302 L 664 302 L 618 256 L 618 104 Z",
    // Huruf I kedua (1000..1056 - lebar seragam 56px)
    "M 1000 58 L 1056 58 L 1056 302 L 1000 302 Z",
    // Huruf B outer contour + inner counters dengan chamfer sudut teknis (1146..1465)
    "M 1146 58 L 1396 58 L 1446 98 L 1446 154 L 1410 176 L 1465 204 L 1465 262 L 1412 302 L 1146 302 Z M 1200 102 L 1200 156 L 1378 156 L 1392 142 L 1392 116 L 1378 102 Z M 1200 198 L 1200 258 L 1396 258 L 1410 244 L 1410 212 L 1396 198 Z",
  ];

  // Garis overshoot teknik gambar kerja (memanjang melewati pertemuan sudut seperti Frame 484)
  const draftingOvershoots = [
    // Horizontal master alignment ticks
    [118, 58, 400, 58],
    [118, 302, 400, 302],
    [118, 156, 368, 156],
    [118, 202, 368, 202],
    // Vertical overshoots untuk E
    [135, 44, 135, 316],
    [188, 92, 188, 268],
    [385, 44, 385, 118],
    [385, 242, 385, 316],
    // Vertical & horizontal overshoots untuk I1
    [458, 58, 542, 58],
    [458, 302, 542, 302],
    [472, 44, 472, 316],
    [528, 44, 528, 316],
    // Vertical & horizontal overshoots untuk G
    [604, 104, 926, 104],
    [604, 256, 926, 256],
    [648, 58, 882, 58],
    [648, 302, 882, 302],
    [618, 88, 618, 272],
    [672, 92, 672, 268],
    [912, 88, 912, 272],
    [762, 162, 924, 162],
    [762, 202, 872, 202],
    // Vertical & horizontal overshoots untuk I2
    [986, 58, 1070, 58],
    [986, 302, 1070, 302],
    [1000, 44, 1000, 316],
    [1056, 44, 1056, 316],
    // Vertical & horizontal overshoots untuk B
    [1130, 58, 1412, 58],
    [1130, 302, 1428, 302],
    [1146, 44, 1146, 316],
    [1200, 90, 1200, 270],
    [1446, 84, 1446, 166],
    [1465, 190, 1465, 276],
    [1186, 156, 1422, 156],
    [1186, 198, 1422, 198],
  ];

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={handleMouseMove}
      className="relative w-full overflow-hidden border-b border-[#c7c7c3] heron-paper-bg py-5 sm:py-6"
    >
      {/* Millimeter Ruler Tick Marks di semua 4 tepi dalam (Top, Bottom, Left, Right) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 inset-x-7 h-1.5"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(40,40,40,0.28) 0 1px, transparent 1px 10px)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 inset-x-7 h-1.5"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(40,40,40,0.28) 0 1px, transparent 1px 10px)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1.5 inset-y-7 w-1.5"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(40,40,40,0.28) 0 1px, transparent 1px 10px)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-1.5 inset-y-7 w-1.5"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(40,40,40,0.28) 0 1px, transparent 1px 10px)",
        }}
      />

      {/* 4 Sudut Crosshairs '+' presisi Heron AI */}
      <HeronCornerCrosshair className="left-3 top-3" />
      <HeronCornerCrosshair className="right-3 top-3" />
      <HeronCornerCrosshair className="left-3 bottom-3" />
      <HeronCornerCrosshair className="right-3 bottom-3" />

      {/* Desktop: Wireframe Blueprint + Interactive SVG Turbulence Liquid Ink Bleed */}
      <div className="hidden lg:block px-8">
        <svg
          viewBox="0 0 1600 360"
          preserveAspectRatio="xMidYMid meet"
          className="block h-auto w-full select-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Exact Heron AI Turbulence Displacement Filter Parameters */}
            <filter id="heronSharedDisplacement" x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.045 0.055"
                numOctaves="4"
                seed="5"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="100"
                xChannelSelector="R"
                yChannelSelector="G"
                result="displaced"
              />
              <feGaussianBlur in="displaced" stdDeviation="1.8" result="blurred" />
              <feComponentTransfer in="blurred" result="contrast">
                <feFuncA type="linear" slope="2.2" intercept="-0.6" />
              </feComponentTransfer>
            </filter>

            <mask id="eigibHeronInkMask">
              <rect width="100%" height="100%" fill="black" />
              {/* Scroll-driven center bloom */}
              <motion.circle
                cx="50%"
                cy="50%"
                r={scrollRadiusPct}
                fill="white"
                style={{ filter: "url(#heronSharedDisplacement)" }}
              />
              {/* Interactive cursor liquid ink splatter */}
              <motion.circle
                cx={cxPct}
                cy={cyPct}
                r={cursorRadiusPct}
                fill="white"
                style={{ filter: "url(#heronSharedDisplacement)" }}
              />
            </mask>
          </defs>

          {/* LAYER 1: Architectural Drafting Blueprint Outline & Overshoots */}
          <g>
            {/* Thin extension overshoot lines */}
            <g stroke="rgba(40, 40, 40, 0.35)" strokeWidth="1">
              {draftingOvershoots.map(([x1, y1, x2, y2], idx) => (
                <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} />
              ))}
            </g>

            {/* Center registration crosshairs inside G & B */}
            <g stroke="#282828" strokeWidth="1" strokeOpacity="0.65">
              {/* Center of G */}
              <line x1="760" y1="180" x2="770" y2="180" />
              <line x1="765" y1="175" x2="765" y2="185" />
              {/* Center of B upper & lower */}
              <line x1="1291" y1="129" x2="1301" y2="129" />
              <line x1="1296" y1="124" x2="1296" y2="134" />
              <line x1="1300" y1="228" x2="1310" y2="228" />
              <line x1="1305" y1="223" x2="1305" y2="233" />
            </g>

            {/* Main 1px Charcoal Glyph Wireframe Outline */}
            <g
              fill="none"
              stroke="#282828"
              strokeWidth="1.25"
              strokeOpacity="0.82"
              fillRule="evenodd"
            >
              {glyphPaths.map((d, idx) => (
                <path key={idx} d={d} />
              ))}
            </g>
          </g>

          {/* LAYER 2: Organic Solid Charcoal #282828 Ink Bleed Fill */}
          <g mask="url(#eigibHeronInkMask)" fill="#282828" fillRule="evenodd">
            {glyphPaths.map((d, idx) => (
              <path key={idx} d={d} />
            ))}
          </g>
        </svg>
      </div>

      {/* Tablet & Mobile Fallback (Lightweight High-Contrast Solid Glyphs ala .hidden-dsk heronaiapp.com) */}
      <div className="block lg:hidden px-6 sm:px-8">
        <svg
          viewBox="0 0 1600 360"
          preserveAspectRatio="xMidYMid meet"
          className="block h-auto w-full select-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g fill="#282828" fillRule="evenodd">
            {glyphPaths.map((d, idx) => (
              <path key={idx} d={d} />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}

/**
 * Heron AI Blueprint CAD Footer (100% Pixel-Architectural Match)
 * Mengikuti struktur asli heronaiapp.com:
 * - Upper Grid: Left [Headline / Subscribe] | Middle 3x2 [Menu / Info & Social] | Right Full-Height [3D Isometric E]
 * - Lower Display: Giant Blueprint Wireframe "E I G I B" + Perimeter Ruler Ticks + Liquid Ink Mask
 * - Bottom Row: Split Copyright + 3 Equal Boxed Policy Cells
 */
export function BlueprintCadFooter() {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const hasInput = email.trim().length > 0;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!isEmailValid) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 450));
    setLoading(false);
    setSubmitted(true);
    toast.success("Terima kasih! Anda akan menerima pembaruan dari Eigib Barbershop.");
  }

  return (
    <section
      data-cursor="cad"
      className="relative w-full border-t border-[#c7c7c3] heron-paper-bg text-[#282828]"
    >
      {/* UPPER SECTION: 3/4 LEFT MATRIX + 1/4 RIGHT FULL-HEIGHT ISOMETRIC 3D "E" */}
      <div className="grid grid-cols-1 lg:grid-cols-[3fr_1fr] border-b border-[#c7c7c3]">
        {/* LEFT 75% AREA: Row 1 (Headline + 3-Col Nav) & Row 2 (Subscribe + 3-Col Info) */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr]">
          {/* ROW 1, COL 1: BOLD DISPLAY HEADLINE */}
          <div className="border-b border-[#c7c7c3] p-6 sm:p-7 flex items-start">
            <h2 className="group/cadhead relative cursor-default font-display text-2xl sm:text-[26px] font-bold uppercase tracking-[-0.03em] leading-[1.08] text-[#282828] transition-colors duration-300 hover:text-[#fa3600]">
              <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/cadhead:translate-x-1">
                BARBERSHOP PRESISI YANG HADIR UNTUK GAYA RAMBUT ANDA
              </span>
              <span
                aria-hidden="true"
                className="mt-2 block h-[2px] w-12 origin-left scale-x-0 bg-[#fa3600] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/cadhead:scale-x-100"
              />
            </h2>
          </div>

          {/* ROW 1, COLS 2-4: 3-COLUMN NAVIGATION (TENTANG / LAYANAN / INFORMASI) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 border-b border-[#c7c7c3]">
            {/* Col 2: Tentang (COMPANY equivalent) */}
            <div className="border-b sm:border-b-0 sm:border-l border-[#c7c7c3] p-6 sm:p-7 pb-9">
              <div className="font-geist-mono text-[11px] font-medium uppercase tracking-[0.02em] text-[#72726f]">
                Tentang
              </div>
              <ul className="mt-5 space-y-2.5 text-[14.5px] font-medium tracking-[-0.02em]">
                <li>
                  <Link
                    href="/"
                    className={`transition-colors duration-200 hover:text-[#fa3600] ${
                      pathname === "/" ? "text-[#fa3600]" : "text-[#282828]"
                    }`}
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#layanan"
                    className="text-[#282828] transition-colors duration-200 hover:text-[#fa3600]"
                  >
                    Tentang Eigib
                  </Link>
                </li>
                <li>
                  <a
                    href="https://wa.me/6282175066596"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#282828] transition-colors duration-200 hover:text-[#fa3600]"
                  >
                    Hubungi Kami
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 3: Layanan (PRODUCT equivalent) */}
            <div className="border-b sm:border-b-0 sm:border-l border-[#c7c7c3] p-6 sm:p-7 pb-9">
              <div className="font-geist-mono text-[11px] font-medium uppercase tracking-[0.02em] text-[#72726f]">
                Layanan
              </div>
              <ul className="mt-5 space-y-2.5 text-[14.5px] font-medium tracking-[-0.02em]">
                <li>
                  <Link
                    href="/#layanan"
                    className="text-[#282828] transition-colors duration-200 hover:text-[#fa3600]"
                  >
                    Daftar Layanan Cukur
                  </Link>
                </li>
                <li>
                  <Link
                    href="/booking"
                    className={`transition-colors duration-200 hover:text-[#fa3600] ${
                      pathname.startsWith("/booking") ? "text-[#fa3600]" : "text-[#282828]"
                    }`}
                  >
                    Booking Kursi Online
                  </Link>
                </li>
                <li>
                  <Link
                    href="/gallery"
                    className={`transition-colors duration-200 hover:text-[#fa3600] ${
                      pathname.startsWith("/gallery") ? "text-[#fa3600]" : "text-[#282828]"
                    }`}
                  >
                    Cut Archive Gallery
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#produk"
                    className="text-[#282828] transition-colors duration-200 hover:text-[#fa3600]"
                  >
                    Katalog Hair Care
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 4: Informasi (RESOURCES equivalent) */}
            <div className="sm:border-l border-[#c7c7c3] p-6 sm:p-7 pb-9">
              <div className="font-geist-mono text-[11px] font-medium uppercase tracking-[0.02em] text-[#72726f]">
                Informasi
              </div>
              <ul className="mt-5 space-y-2.5 text-[14.5px] font-medium tracking-[-0.02em]">
                <li>
                  <Link
                    href="/reservations"
                    className={`transition-colors duration-200 hover:text-[#fa3600] ${
                      pathname.startsWith("/reservations") ? "text-[#fa3600]" : "text-[#282828]"
                    }`}
                  >
                    Cek Tiket Saya
                  </Link>
                </li>
                <li>
                  <Link
                    href="/profile"
                    className={`transition-colors duration-200 hover:text-[#fa3600] ${
                      pathname.startsWith("/profile") ? "text-[#fa3600]" : "text-[#282828]"
                    }`}
                  >
                    Profil Akun
                  </Link>
                </li>
                <li>
                  <Link
                    href="/login"
                    className={`transition-colors duration-200 hover:text-[#fa3600] ${
                      pathname.startsWith("/login") ? "text-[#fa3600]" : "text-[#282828]"
                    }`}
                  >
                    Masuk Akun
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin"
                    className="text-[#282828] transition-colors duration-200 hover:text-[#fa3600]"
                  >
                    Portal Owner
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* ROW 2, COL 1: SUBSCRIBE WITH FLUSH FULL-BLEED BOTTOM INPUT */}
          <div className="flex flex-col justify-between border-b lg:border-b-0 border-[#c7c7c3]">
            <div className="p-6 sm:p-7 pb-8">
              <div className="font-geist-mono text-[11px] font-medium uppercase tracking-[0.02em] text-[#72726f]">
                Subscribe
              </div>
              <p className="mt-4 text-[14px] leading-[1.35] tracking-[-0.015em] text-[#414140]">
                Ingin melihat jadwal terbaru kami?
                <br />
                Daftar untuk info slot libur &amp; restock Eigib.
              </p>
            </div>

            {submitted ? (
              <div className="border-t border-[#c7c7c3] bg-[#e9e8e3] px-6 py-3.5 text-[13px] font-medium text-[#282828]">
                <span className="font-geist-mono text-[11px] font-semibold uppercase text-[#fa3600]">
                  Terdaftar —{" "}
                </span>
                Info terbaru akan dikirim ke email Anda.
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className={`group flex h-[48px] w-full items-stretch border-t transition-colors duration-300 ${
                  hasInput
                    ? "border-t-[#fa3600]"
                    : "border-t-[#c7c7c3] focus-within:border-t-[#282828]"
                }`}
              >
                <KineticInput
                  variant="blueprint-ink"
                  accent="blueprint"
                  maxExpectedLength={35}
                  wrapperClassName="min-w-0 flex-1 flex"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="min-w-0 w-full flex-1 bg-transparent px-6 text-[16px] sm:text-[14px] font-medium tracking-[-0.02em] text-[#282828] placeholder:text-[#72726f] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!isEmailValid || loading}
                  aria-label="Kirim email subscribe"
                  className={`flex w-[48px] shrink-0 items-center justify-center border-l transition-colors duration-200 ${
                    isEmailValid
                      ? "border-l-[#fa3600] bg-[#fa3600] text-white cursor-pointer hover:bg-[#e03000]"
                      : hasInput
                      ? "border-l-[#c7c7c3] bg-[#fa3600]/90 text-white cursor-pointer"
                      : "border-l-[#c7c7c3] bg-transparent text-[#72726f] cursor-default"
                  }`}
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M18.002 10L12.4629 15.0234L11.2871 13.7266L14.4316 10.875H2V9.125H14.4316L11.2871 6.27344L12.4629 4.97656L18.002 10Z"
                      fill="currentColor"
                    />
                  </svg>
                </button>
              </form>
            )}
          </div>

          {/* ROW 2, COLS 2-4: ADDRESS | SPLIT EMAIL & WA | SOCIAL 2-COL GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-3 border-b lg:border-b-0 border-[#c7c7c3]">
            {/* Sub-col 1: ALAMAT (Direction di paling bawah cell, persis heronaiapp.com) */}
            <div className="flex flex-col justify-between border-b sm:border-b-0 sm:border-l border-[#c7c7c3] p-6 sm:p-7 min-h-[205px]">
              <div>
                <div className="font-geist-mono text-[11px] font-medium uppercase tracking-[0.02em] text-[#72726f]">
                  Address
                </div>
                <a
                  href="https://www.google.com/maps/place/Eigib+Barbershop/@-0.9020656,100.4127588,17z/data=!3m1!4b1!4m6!3m5!1s0x2fd4b86d1ba6bef9:0xa0ffca3202b03513!8m2!3d-0.9020656!4d100.4153337!16s%2Fg%2F11c61kmh1l?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 block text-[14px] font-medium leading-[1.35] tracking-[-0.02em] text-[#282828] transition-colors duration-300 hover:text-[#fa3600]"
                >
                  Jl. Mangga I, Kuranji, Kec. Kuranji,
                  <br />
                  Kota Padang, Sumatera Barat 25173
                </a>
              </div>
              <a
                href="https://www.google.com/maps/place/Eigib+Barbershop/@-0.9020656,100.4127588,17z/data=!3m1!4b1!4m6!3m5!1s0x2fd4b86d1ba6bef9:0xa0ffca3202b03513!8m2!3d-0.9020656!4d100.4153337!16s%2Fg%2F11c61kmh1l?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D"
                target="_blank"
                rel="noreferrer"
                className="mt-6 self-start text-[14px] font-medium tracking-[-0.02em] text-[#282828] transition-colors duration-300 hover:text-[#fa3600]"
              >
                Direction
              </a>
            </div>

            {/* Sub-col 2: SPLIT HORIZONTAL INTO NEW BUSINESS & GENERAL INQUIRIES */}
            <div className="flex flex-col border-b sm:border-b-0 sm:border-l border-[#c7c7c3]">
              <div className="flex-1 border-b border-[#c7c7c3] p-6 sm:p-7">
                <div className="font-geist-mono text-[11px] font-medium uppercase tracking-[0.02em] text-[#72726f]">
                  WhatsApp Booking
                </div>
                <a
                  href="https://wa.me/6282175066596"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 block text-[14px] font-medium tracking-[-0.02em] text-[#282828] transition-colors duration-300 hover:text-[#fa3600]"
                >
                  0821-7506-6596
                </a>
              </div>
              <div className="flex-1 p-6 sm:p-7">
                <div className="font-geist-mono text-[11px] font-medium uppercase tracking-[0.02em] text-[#72726f]">
                  General Inquiries
                </div>
                <a
                  href="mailto:owner@eigibbarbershop.com"
                  className="mt-3 block break-all text-[14px] font-medium tracking-[-0.02em] text-[#282828] transition-colors duration-300 hover:text-[#fa3600]"
                >
                  owner@eigibbarbershop.com
                </a>
              </div>
            </div>

            {/* Sub-col 3: SOCIAL 2-COL GRID */}
            <div className="flex flex-col justify-between sm:border-l border-[#c7c7c3] p-6 sm:p-7">
              <div className="font-geist-mono text-[11px] font-medium uppercase tracking-[0.02em] text-[#72726f]">
                Social
              </div>
              <div className="mt-8 flex flex-col gap-2.5 text-[14px] font-medium tracking-[-0.02em]">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#282828] transition-colors duration-300 hover:text-[#fa3600]"
                >
                  Instagram
                </a>
                <a
                  href="https://wa.me/6282175066596"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#282828] transition-colors duration-300 hover:text-[#fa3600]"
                >
                  WhatsApp
                </a>
                <a
                  href="https://www.google.com/maps/place/Eigib+Barbershop/@-0.9020656,100.4127588,17z/data=!3m1!4b1!4m6!3m5!1s0x2fd4b86d1ba6bef9:0xa0ffca3202b03513!8m2!3d-0.9020656!4d100.4153337!16s%2Fg%2F11c61kmh1l?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#282828] transition-colors duration-300 hover:text-[#fa3600]"
                >
                  Google Maps
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT 25% FULL-HEIGHT BOX: ISOMETRIC 3D LETTER "E" */}
        <div className="border-t lg:border-t-0 lg:border-l border-[#c7c7c3] flex items-center justify-center">
          <IsometricLetterE />
        </div>
      </div>

      {/* LOWER SECTION: GIANT MONUMENTAL "E I G I B" CAD WORDMARK + LIQUID INK MASK */}
      <MonumentalEigibCad />

      {/* BOTTOM COPYRIGHT & POLICY BOX GRID (Persis heronaiapp.com footer-copyright-wrap) */}
      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr_auto] border-b border-[#c7c7c3]">
        {/* Left: Copyright Notice with right vertical divider */}
        <div className="border-b lg:border-b-0 lg:border-r border-[#c7c7c3] px-6 py-4 text-center lg:text-left">
          <p className="font-geist-mono text-[11px] font-medium uppercase tracking-[-0.01em] text-[#282828]">
            ©2026 EIGIB BARBERSHOP. ALL RIGHTS RESERVED. CONCEPT CRAFTED BY{" "}
            <Link
              href="/"
              className="underline transition-colors duration-300 hover:text-[#fa3600]"
            >
              KHIBRAN HAWARI
            </Link>
          </p>
        </div>

        {/* Center: Clean Architectural Spacer */}
        <div className="hidden lg:block" />

        {/* Right: 3 Equal Boxed Policy Cells */}
        <div className="grid grid-cols-3 border-t-0">
          <Link
            href="/reservations"
            className="flex items-center justify-center border-r lg:border-r-0 lg:border-l border-[#c7c7c3] px-4 sm:px-6 py-4 text-center text-[12px] sm:text-[13.5px] font-medium tracking-[-0.02em] text-[#282828] transition-colors duration-300 hover:text-[#fa3600]"
          >
            Privacy Policy
          </Link>
          <Link
            href="/booking"
            className="flex items-center justify-center border-r lg:border-r-0 lg:border-l border-[#c7c7c3] px-4 sm:px-6 py-4 text-center text-[12px] sm:text-[13.5px] font-medium tracking-[-0.02em] text-[#282828] transition-colors duration-300 hover:text-[#fa3600]"
          >
            Terms &amp; Conditions
          </Link>
          <Link
            href="/login"
            className="flex items-center justify-center lg:border-l border-[#c7c7c3] px-4 sm:px-6 py-4 text-center text-[12px] sm:text-[13.5px] font-medium tracking-[-0.02em] text-[#282828] transition-colors duration-300 hover:text-[#fa3600]"
          >
            Owner Portal
          </Link>
        </div>
      </div>
    </section>
  );
}
