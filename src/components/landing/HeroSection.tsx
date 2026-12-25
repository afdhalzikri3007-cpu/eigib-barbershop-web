"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PublicShopOverview } from "./LandingExperience";

/** Corner registration dots matching Elias Ward's precision print-proof CTA buttons */
function CornerRegistrationDots({ colorClass }: { colorClass: string }) {
  return (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-[4px] left-[4px] h-[3px] w-[3px] ${colorClass}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-[4px] right-[4px] h-[3px] w-[3px] ${colorClass}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-[4px] left-[4px] h-[3px] w-[3px] ${colorClass}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-[4px] right-[4px] h-[3px] w-[3px] ${colorClass}`}
      />
    </>
  );
}

/** 3D Perspective Cube-Flip Button (100% Elias Ward mechanic) */
function EliasCubeButton({
  href,
  primaryLabel,
  hoverLabel,
  variant = "cream",
  cursorLabel,
  onClick,
}: {
  href: string;
  primaryLabel: string;
  hoverLabel: string;
  variant?: "cream" | "dark";
  cursorLabel: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  const isCream = variant === "cream";
  const dotColor = isCream ? "bg-[#E5383B]" : "bg-[#F3EEE5]/70";

  return (
    <Link
      href={href}
      onClick={onClick}
      data-cursor="cta"
      data-cursor-label={cursorLabel}
      className="ew-cube-btn group relative inline-block min-w-[216px] sm:min-w-[236px]"
    >
      <div className="ew-cube-inner">
        {/* Front Face */}
        <span
          className={`ew-cube-face ew-cube-front absolute inset-0 flex items-center justify-center gap-3 px-7 font-jetbrains-mono text-[13px] font-medium uppercase tracking-[0.08em] ${
            isCream
              ? "bg-[#F3EEE5] text-[#0F0E0C]"
              : "border border-[#F3EEE5]/25 bg-[#0F0E0C] text-[#F3EEE5]"
          }`}
        >
          <CornerRegistrationDots colorClass={dotColor} />
          <span>{primaryLabel}</span>
          <span className={isCream ? "text-[#E5383B]" : "text-[#F3EEE5]/80"}>→</span>
        </span>

        {/* Top Face (flips down into view on hover) */}
        <span
          aria-hidden="true"
          className={`ew-cube-face ew-cube-top absolute inset-0 flex items-center justify-center gap-3 px-7 font-jetbrains-mono text-[13px] font-medium uppercase tracking-[0.08em] ${
            isCream
              ? "bg-[#E5383B] text-[#FFF8F0]"
              : "bg-[#F3EEE5] text-[#0F0E0C]"
          }`}
        >
          <CornerRegistrationDots
            colorClass={isCream ? "bg-[#FFF8F0]" : "bg-[#E5383B]"}
          />
          <span>{hoverLabel}</span>
          <span>↗</span>
        </span>
      </div>
    </Link>
  );
}

/** Interactive Giant Letter Row with line-clip entrance + hover lift & crimson snap */
function InteractiveLetterLine({
  text,
  delay = 0,
  onLetterEnter,
  onLetterLeave,
  onLetterClick,
}: {
  text: string;
  delay?: number;
  onLetterEnter: () => void;
  onLetterLeave: () => void;
  onLetterClick: () => void;
}) {
  const shouldReduce = useReducedMotion();

  return (
    <span className="block overflow-hidden py-[0.02em]">
      <motion.span
        initial={shouldReduce ? false : { y: "105%" }}
        animate={{ y: "0%" }}
        transition={{
          duration: 0.72,
          delay,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="inline-flex flex-wrap"
      >
        {text.split("").map((char, idx) =>
          char === " " ? (
            <span key={idx} className="inline-block w-[0.26em]" aria-hidden="true">
              &nbsp;
            </span>
          ) : (
            <motion.span
              key={idx}
              onMouseEnter={onLetterEnter}
              onMouseLeave={onLetterLeave}
              onClick={onLetterClick}
              whileHover={shouldReduce ? undefined : { y: -6, color: "#E5383B" }}
              whileTap={shouldReduce ? undefined : { scale: 0.94, y: 0 }}
              transition={{ type: "spring", stiffness: 460, damping: 24 }}
              className="inline-block cursor-pointer select-none will-change-transform transition-colors duration-150"
            >
              {char}
            </motion.span>
          )
        )}
      </motion.span>
    </span>
  );
}

/** 5x5 Dither SVG masks matching Elias Ward's pixel-dissolve transition */
const DITHER_MASK_DATA_URIS = [
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10'%3E%3Crect width='5' height='5' fill='%23fff'/%3E%3Crect x='5' y='5' width='5' height='5' fill='%23fff'/%3E%3C/svg%3E\")",
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'%3E%3Crect width='6' height='6' fill='%23fff'/%3E%3C/svg%3E\")",
];

export function EliasHeroSection({
  shop,
  lowestPrice = 20000,
}: {
  shop: PublicShopOverview;
  lowestPrice?: number;
}) {
  const heroRef = useRef<HTMLElement>(null);
  const ditherTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shouldReduce = useReducedMotion();

  const [hoverLetters, setHoverLetters] = useState(false);
  const [lockedAlternate, setLockedAlternate] = useState(false);
  const [ditherStep, setDitherStep] = useState(0);

  const showAlternateFrame = hoverLetters || lockedAlternate;

  const scheduleDither = useCallback(
    (active: boolean) => {
      if (ditherTimerRef.current) {
        clearTimeout(ditherTimerRef.current);
        ditherTimerRef.current = null;
      }
      if (!active || shouldReduce) {
        setDitherStep(0);
        return;
      }
      setDitherStep(1);
      ditherTimerRef.current = setTimeout(() => {
        setDitherStep(2);
        ditherTimerRef.current = null;
      }, 140);
    },
    [shouldReduce]
  );

  useEffect(() => {
    return () => {
      if (ditherTimerRef.current) clearTimeout(ditherTimerRef.current);
    };
  }, []);

  const handleLetterEnter = useCallback(() => {
    setHoverLetters(true);
    scheduleDither(true);
  }, [scheduleDither]);

  const handleLetterLeave = useCallback(() => {
    setHoverLetters(false);
    if (!lockedAlternate) scheduleDither(false);
  }, [lockedAlternate, scheduleDither]);

  const handleToggleLock = useCallback(() => {
    setLockedAlternate((prev) => {
      const next = !prev;
      scheduleDither(next || hoverLetters);
      return next;
    });
  }, [hoverLetters, scheduleDither]);

  // Subtle mouse-driven portrait parallax inside Hero
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 22 });

  const handleHeroMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (shouldReduce) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      mouseX.set(nx * -18);
      mouseY.set(ny * -12);
    },
    [mouseX, mouseY, shouldReduce]
  );

  // Scroll-driven depth transforms
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const contentScale = useTransform(scrollYProgress, [0, 1], [1, 0.96]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.3]);
  const headlineY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const portraitScrollY = useTransform(scrollYProgress, [0, 1], [0, 72]);
  const scriptX = useTransform(scrollYProgress, [0, 1], [0, 28]);

  const scrollToCatalog = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.getElementById("layanan");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      ref={heroRef}
      onMouseMove={handleHeroMouseMove}
      className="relative flex min-h-[calc(100dvh-104px)] md:min-h-[calc(100dvh-156px)] 2xl:min-h-[calc(100dvh-188px)] w-full flex-col justify-between overflow-hidden border-b border-[#F3EEE5]/15 bg-[#0F0E0C] text-[#F3EEE5]"
    >
      {/* Background Right-Aligned High-Contrast Monochrome Portraits */}
      <motion.div
        style={
          shouldReduce
            ? undefined
            : { x: smoothX, y: portraitScrollY }
        }
        className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[76%] will-change-transform"
      >
        <motion.div
          style={shouldReduce ? undefined : { y: smoothY }}
          className="relative h-full w-full"
        >
          {/* Default Monochrome Portrait */}
          <Image
            src="/images/hero-barber-default.jpg"
            alt="Eigib Barbershop Studio Monochrome Portrait"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 76vw"
            className={`object-cover object-right transition-[opacity,transform,filter] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              showAlternateFrame ? "opacity-20 scale-[1.03] blur-[1px]" : "opacity-95 scale-100"
            }`}
          />

          {/* Alternate Hover Portrait revealed via dither raster -> full solid sweep */}
          <div
            style={
              ditherStep === 1
                ? {
                    maskImage: DITHER_MASK_DATA_URIS[0],
                    maskSize: "10px 10px",
                  }
                : undefined
            }
            className={`absolute inset-0 transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              showAlternateFrame ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src="/images/hero-barber-hover.jpg"
              alt="Eigib Barbershop Precision Tools Alternate Portrait"
              fill
              sizes="(max-width: 1024px) 100vw, 76vw"
              className={`object-cover object-right transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                showAlternateFrame ? "scale-[1.02]" : "scale-105"
              }`}
            />
          </div>
        </motion.div>

        {/* Smooth editorial ink scrim fading portrait cleanly into #0F0E0C left space */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0F0E0C] via-[#0F0E0C]/70 lg:via-[#0F0E0C]/45 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0F0E0C] via-[#0F0E0C]/60 to-transparent"
        />
      </motion.div>

      {/* Subtle 35mm SVG Fractal Noise Grain (Elias Ward Hero Texture) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full opacity-[0.045] mix-blend-overlay"
      >
        <filter id="ew-hero-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#ew-hero-grain)" />
      </svg>

      {/* Main Content Container (px-[40px] rhythm matching Elias Ward) */}
      <motion.div
        style={
          shouldReduce
            ? undefined
            : { scale: contentScale, opacity: contentOpacity }
        }
        className="relative z-20 mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-end px-5 pt-10 pb-8 sm:px-10 sm:pt-14 sm:pb-10 lg:px-[40px]"
      >
        <div className="my-auto pt-4 pb-6 lg:pt-8 lg:pb-10">
          {/* Discipline Line with Crimson Dot */}
          <motion.div
            initial={shouldReduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mb-4 sm:mb-6 flex items-center gap-3 font-jetbrains-mono text-[12px] sm:text-[14px] uppercase tracking-[0.08em] text-[#F3EEE5]/70"
          >
            <span
              className={`inline-block h-1.5 w-1.5 rounded-full transition-transform duration-300 ${
                showAlternateFrame ? "bg-[#F3EEE5] scale-150" : "bg-[#E5383B]"
              }`}
            />
            <span>MASTER BARBER · HAIR CARE · BELIMBING PADANG</span>
          </motion.div>

          {/* Stacked Anton Display Headline + Overlapping Crimson Instrument Serif Signature */}
          <motion.div
            style={shouldReduce ? undefined : { y: headlineY }}
            className="relative"
          >
            <h1 className="font-anton text-[clamp(4.25rem,13vw,11.2rem)] leading-[0.87] tracking-[-0.01em] text-[#F3EEE5] uppercase">
              <span className="relative inline-flex items-center">
                <InteractiveLetterLine
                  text="CUTS"
                  delay={0.05}
                  onLetterEnter={handleLetterEnter}
                  onLetterLeave={handleLetterLeave}
                  onLetterClick={handleToggleLock}
                />

                {/* Overlapping Crimson Cursive Signature (Instrument Serif Italic + Autoplay Neon Glitch) */}
                <motion.span
                  style={shouldReduce ? undefined : { x: scriptX }}
                  initial={
                    shouldReduce
                      ? false
                      : { opacity: 0, y: 20, rotate: -3, filter: "blur(6px)" }
                  }
                  animate={{
                    opacity: 1,
                    y: 0,
                    rotate: showAlternateFrame ? -2.5 : 0,
                    scale: showAlternateFrame ? 1.04 : 1,
                    filter: "blur(0px)",
                  }}
                  transition={{
                    duration: 0.7,
                    delay: 0.22,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onMouseEnter={handleLetterEnter}
                  onMouseLeave={handleLetterLeave}
                  onClick={handleToggleLock}
                  className="font-instrument-italic relative inline-block pointer-events-auto ml-4 sm:ml-10 md:ml-14 cursor-pointer select-none font-normal lowercase tracking-[-0.015em] text-[#E5383B] text-[clamp(2.4rem,6.8vw,7.25rem)] leading-[1] whitespace-nowrap origin-[40%_70%]"
                >
                  <span className="eigib-neon-autoplay relative z-10 inline-block">
                    Eigib Barber
                  </span>
                  {!shouldReduce && (
                    <>
                      <span
                        aria-hidden="true"
                        className="eigib-glitch-layer-1 pointer-events-none absolute inset-0 z-20 inline-block"
                      >
                        Eigib Barber
                      </span>
                      <span
                        aria-hidden="true"
                        className="eigib-glitch-layer-2 pointer-events-none absolute inset-0 z-20 inline-block"
                      >
                        Eigib Barber
                      </span>
                    </>
                  )}
                </motion.span>
              </span>

              <InteractiveLetterLine
                text="THAT STAY"
                delay={0.14}
                onLetterEnter={handleLetterEnter}
                onLetterLeave={handleLetterLeave}
                onLetterClick={handleToggleLock}
              />
            </h1>
          </motion.div>

          {/* Editorial Lead Copy (Inter Tight + Viewfinder Precision Hover) */}
          <motion.div
            initial={
              shouldReduce
                ? false
                : { opacity: 0, y: 14, filter: "blur(4px)" }
            }
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.6, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
            data-cursor="cta"
            data-cursor-label="EIGIB STUDIO"
            className="group/lead relative mt-6 sm:mt-8 max-w-[680px] overflow-hidden border border-transparent py-3 pl-4 pr-4 transition-all duration-300 hover:border-[#F3EEE5]/15 hover:bg-[#F3EEE5]/[0.03] sm:pl-5"
          >
            {/* Left Crimson Precision Rail */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 h-0 w-[2px] bg-[#E5383B] transition-all duration-300 ease-out group-hover/lead:h-full"
            />
            {/* Corner Viewfinder Marks */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1 right-1.5 font-jetbrains-mono text-[10px] text-[#E5383B] opacity-0 transition-opacity duration-200 group-hover/lead:opacity-100"
            >
              +
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1 right-1.5 font-jetbrains-mono text-[10px] text-[#E5383B] opacity-0 transition-opacity duration-200 group-hover/lead:opacity-100"
            >
              +
            </span>
            {/* Optical Sweep Beam on Hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-full w-1/2 bg-gradient-to-r from-transparent via-[#F3EEE5]/[0.06] to-transparent transition-transform duration-700 ease-out group-hover/lead:translate-x-[320%]"
            />

            <p className="relative z-10 text-[17px] sm:text-[19px] xl:text-[22px] font-normal leading-[1.55] text-[#F3EEE5]/75 transition-colors duration-300 group-hover/lead:text-[#F3EEE5]/95">
              <span className="font-medium text-[#F3EEE5] transition-colors duration-300 group-hover/lead:text-[#E5383B]">
                Eigib Barbershop
              </span>{" "}
              —{" "}
              <span className="transition-colors duration-300 group-hover/lead:text-[#FFF8F0]">
                kursi pangkas tunggal di Belimbing, Padang.
              </span>{" "}
              Kunci jadwal cukur, perawatan rambut, hingga katalog hair care secara{" "}
              <span className="underline decoration-[#E5383B]/0 decoration-1 underline-offset-4 transition-all duration-300 group-hover/lead:text-[#FFF8F0] group-hover/lead:decoration-[#E5383B]">
                presisi tanpa antre panjang
              </span>
              .
            </p>
          </motion.div>

          {/* Dual 3D Cube-Flip CTA Buttons with Corner Registration Dots */}
          <motion.div
            initial={shouldReduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 sm:mt-9 flex flex-wrap items-center gap-4"
          >
            <EliasCubeButton
              href="/booking"
              primaryLabel="MULAI BOOKING"
              hoverLabel="PILIH JADWAL"
              variant="cream"
              cursorLabel="BOOK ↗"
            />
            <EliasCubeButton
              href="#layanan"
              primaryLabel="LIHAT LAYANAN"
              hoverLabel={`MULAI RP ${Math.round(lowestPrice / 1000)}K`}
              variant="dark"
              cursorLabel="TARIF ↓"
              onClick={scrollToCatalog}
            />
          </motion.div>
        </div>

        {/* Hairline-Separated Bottom Status Bar (Elias Ward Colophon Footer Bar) */}
        <motion.div
          initial={shouldReduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.55, delay: 0.45 }}
          className="mt-4 flex flex-col gap-3 border-t border-[#F3EEE5]/15 pt-5 font-jetbrains-mono text-[11px] sm:text-[13px] uppercase tracking-[0.08em] text-[#F3EEE5]/60 sm:flex-row sm:items-center sm:justify-between"
        >
          <a
            href="#layanan"
            onClick={scrollToCatalog}
            className="inline-flex items-center gap-2 transition-colors hover:text-[#F3EEE5] press-tactile"
          >
            <span>( SCROLL TO EXPLORE ↓ )</span>
          </a>

          <button
            type="button"
            onClick={handleToggleLock}
            onMouseEnter={handleLetterEnter}
            onMouseLeave={handleLetterLeave}
            className="inline-flex items-center gap-2 text-left transition-colors hover:text-[#F3EEE5] press-tactile"
          >
            <span className={showAlternateFrame ? "text-[#E5383B]" : "text-[#F3EEE5]/80"}>
              {lockedAlternate ? "ALT FRAME LOCKED" : "HOVER THE LETTERS"}
            </span>
            <span className="text-[#E5383B]">✦</span>
            <span>0.92° S — 100.39° E</span>
          </button>

          <Link
            href="/booking"
            className="inline-flex items-center gap-2.5 text-[#F3EEE5] transition-colors hover:text-[#E5383B] press-tactile"
          >
            <span
              className={`ew-live-dot inline-block h-2 w-2 rounded-full ${
                shop.is_open ? "bg-emerald-400" : "bg-[#E5383B]"
              }`}
            />
            <span>
              {shop.is_open
                ? `OPEN FOR BOOKING — ${shop.availableSlotsTodayCount} SLOT HARI INI`
                : "BOOKING DIJEDA SEMENTARA"}
            </span>
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
}
