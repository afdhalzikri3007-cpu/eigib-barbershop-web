"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";

const TICKER_ITEMS = [
  "CUKUR DEWASA RP 35K",
  "ANAK -12 TH RP 20K",
  "CUKUR + CUCI + VITAMIN",
  "SHAVING / KUMIS & JENGGOT",
  "HIGHLIGHT / CAT WARNA",
  "KERATIN SMOOTHING",
  "PERMING",
  "POMADE & HAIR CARE",
  "SIMPANG PISANG · PADANG",
  "1 KURSI EKSKLUSIF KHIBRAN",
] as const;

/**
 * 64x64px Emblem Kotak Oranye #ff6200 dengan Cutout Huruf "E" Tajam.
 */
export function NavbarEmblem({ size = 64 }: { size?: number }) {
  const shouldReduce = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [clickPulses, setClickPulses] = useState<number[]>([]);

  function triggerClickPulse() {
    if (shouldReduce) return;
    const id = Date.now() + Math.random();
    setClickPulses((prev) => [...prev.slice(-2), id]);
    setTimeout(() => {
      setClickPulses((prev) => prev.filter((item) => item !== id));
    }, 520);
  }

  return (
    <motion.div
      style={{ width: size, height: size, perspective: 600 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onPointerDown={triggerClickPulse}
      whileTap={shouldReduce ? undefined : { scale: 0.9, rotate: -3 }}
      transition={{ type: "spring", stiffness: 460, damping: 24 }}
      className="group/emblem relative flex shrink-0 items-center justify-center select-none"
    >
      {/* Shockwave Expanding Square Frame on Click */}
      <AnimatePresence>
        {clickPulses.map((id) => (
          <motion.span
            key={id}
            aria-hidden="true"
            initial={{ opacity: 0.9, scale: 1 }}
            animate={{ opacity: 0, scale: 1.48 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0 z-30 border-2 border-[#ff6200] shadow-[0_0_16px_rgba(255,98,0,0.55)]"
          />
        ))}
      </AnimatePresence>

      {/* 4 Viewfinder '+' Crosshairs */}
      <motion.span
        aria-hidden="true"
        animate={
          shouldReduce
            ? { opacity: hovered ? 1 : 0 }
            : hovered
            ? { opacity: 1, scale: 1.25, rotate: 90 }
            : { opacity: [0.2, 0.85, 0.2], scale: [0.85, 1.1, 0.85], rotate: [0, 45, 0] }
        }
        transition={
          hovered
            ? { duration: 0.2 }
            : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
        }
        className={`pointer-events-none absolute -top-1.5 -left-1.5 z-30 font-mono-tech text-[10px] leading-none ${
          hovered ? "text-[#ffffe3]" : "text-[#ff6200]"
        }`}
      >
        +
      </motion.span>
      <motion.span
        aria-hidden="true"
        animate={
          shouldReduce
            ? { opacity: hovered ? 1 : 0 }
            : hovered
            ? { opacity: 1, scale: 1.25, rotate: 90 }
            : { opacity: [0.2, 0.85, 0.2], scale: [0.85, 1.1, 0.85], rotate: [0, -45, 0] }
        }
        transition={
          hovered
            ? { duration: 0.2 }
            : { duration: 3.4, delay: 0.4, repeat: Infinity, ease: "easeInOut" }
        }
        className={`pointer-events-none absolute -top-1.5 -right-1.5 z-30 font-mono-tech text-[10px] leading-none ${
          hovered ? "text-[#ffffe3]" : "text-[#ff6200]"
        }`}
      >
        +
      </motion.span>
      <motion.span
        aria-hidden="true"
        animate={
          shouldReduce
            ? { opacity: hovered ? 1 : 0 }
            : hovered
            ? { opacity: 1, scale: 1.25, rotate: 90 }
            : { opacity: [0.2, 0.85, 0.2], scale: [0.85, 1.1, 0.85], rotate: [0, -45, 0] }
        }
        transition={
          hovered
            ? { duration: 0.2 }
            : { duration: 3.4, delay: 0.8, repeat: Infinity, ease: "easeInOut" }
        }
        className={`pointer-events-none absolute -bottom-1.5 -left-1.5 z-30 font-mono-tech text-[10px] leading-none ${
          hovered ? "text-[#ffffe3]" : "text-[#ff6200]"
        }`}
      >
        +
      </motion.span>
      <motion.span
        aria-hidden="true"
        animate={
          shouldReduce
            ? { opacity: hovered ? 1 : 0 }
            : hovered
            ? { opacity: 1, scale: 1.25, rotate: 90 }
            : { opacity: [0.2, 0.85, 0.2], scale: [0.85, 1.1, 0.85], rotate: [0, 45, 0] }
        }
        transition={
          hovered
            ? { duration: 0.2 }
            : { duration: 3.4, delay: 1.2, repeat: Infinity, ease: "easeInOut" }
        }
        className={`pointer-events-none absolute -bottom-1.5 -right-1.5 z-30 font-mono-tech text-[10px] leading-none ${
          hovered ? "text-[#ffffe3]" : "text-[#ff6200]"
        }`}
      >
        +
      </motion.span>

      {/* Auto-Play Gentle 3D Orbital Tilt + Periodic Peek & Hover Cube-Flip */}
      <motion.div
        animate={
          shouldReduce
            ? undefined
            : hovered
            ? { rotateX: -90, rotateY: 0 }
            : {
                rotateX: [0, 6, 0, -90, -90, 0],
                rotateY: [0, -9, 9, 0, 0, 0],
              }
        }
        transition={
          hovered
            ? { duration: 0.36, ease: [0.22, 1, 0.36, 1] }
            : {
                duration: 6.4,
                times: [0, 0.22, 0.45, 0.62, 0.82, 1],
                repeat: Infinity,
                ease: [0.22, 1, 0.36, 1],
              }
        }
        style={{ transformStyle: "preserve-3d" }}
        className="relative h-full w-full"
      >
        {/* Front Face */}
        <div
          style={{
            transform: `rotateX(0deg) translateZ(${size / 2}px)`,
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
          }}
          className="absolute inset-0 flex items-center justify-center overflow-hidden bg-[#ff6200]"
        >
          {!shouldReduce && (
            <motion.span
              aria-hidden="true"
              animate={{ x: ["-140%", "180%"] }}
              transition={{
                duration: 2.8,
                repeat: Infinity,
                repeatDelay: 1.6,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="pointer-events-none absolute inset-y-0 w-5 -skew-x-12 bg-gradient-to-r from-transparent via-[#ffffe3]/45 to-transparent"
            />
          )}
          <svg
            viewBox="0 0 64 64"
            className="relative z-10 h-full w-full"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M16 14H48L44.5 23.5H27.5V28H42.5L40 36H27.5V40.5H48L44.5 50H16V14Z"
              fill="#141416"
            />
          </svg>
        </div>

        {/* Top / Hover Reveal Face */}
        <div
          style={{
            transform: `rotateX(90deg) translateZ(${size / 2}px)`,
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            backgroundImage:
              "repeating-linear-gradient(135deg, rgba(255,98,0,0.18) 0px, rgba(255,98,0,0.18) 1.5px, transparent 1.5px, transparent 4px)",
          }}
          className="absolute inset-0 flex items-center justify-center overflow-hidden border border-[#ff6200] bg-[#141416]"
        >
          <motion.span
            aria-hidden="true"
            animate={
              hovered && !shouldReduce
                ? { x: ["-120%", "140%"] }
                : { x: "-120%" }
            }
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-y-0 w-4 -skew-x-12 bg-gradient-to-r from-transparent via-[#ffffe3]/45 to-transparent"
          />

          <svg
            viewBox="0 0 64 64"
            className="relative z-10 h-full w-full drop-shadow-[0_0_8px_rgba(255,98,0,0.45)]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M16 14H48L44.5 23.5H27.5V28H42.5L40 36H27.5V40.5H48L44.5 50H16V14Z"
              fill="#ff6200"
            />
          </svg>
        </div>
      </motion.div>
    </motion.div>
  );
}

/** Wordmark Bertumpuk 2 Baris ("EIGIB / BARBER") dengan Rolling Kinetic Hover & Optical Click Flash */
export function NavbarWordmark() {
  const shouldReduce = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [clickPulses, setClickPulses] = useState<number[]>([]);

  function triggerPulse() {
    if (shouldReduce) return;
    const id = Date.now() + Math.random();
    setClickPulses((prev) => [...prev.slice(-2), id]);
    setTimeout(() => {
      setClickPulses((prev) => prev.filter((item) => item !== id));
    }, 460);
  }

  return (
    <motion.div
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onPointerDown={triggerPulse}
      whileTap={shouldReduce ? undefined : { scale: 0.93, x: 2 }}
      transition={{ type: "spring", stiffness: 520, damping: 24 }}
      className="group/word relative flex h-[56px] xl:h-[64px] flex-col justify-center font-fc-condensed text-[28px] xl:text-[32px] leading-[0.84] tracking-[0.02em] text-[#d3d8dc] uppercase select-none"
      aria-label="Eigib Barbershop"
    >
      <AnimatePresence>
        {clickPulses.map((id) => (
          <motion.span
            key={id}
            aria-hidden="true"
            initial={{ opacity: 0.85, scale: 0.96 }}
            animate={{ opacity: 0, scale: 1.18 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none -inset-x-2 -inset-y-0.5 absolute border border-dashed border-[#ff6200]"
          />
        ))}
      </AnimatePresence>

      {/* Line 1: EIGIB */}
      <span className="relative block overflow-hidden">
        <span
          className={`block transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            hovered ? "-translate-y-full" : "translate-y-0"
          }`}
        >
          EIGIB
        </span>
        <span
          aria-hidden="true"
          className={`absolute inset-0 block text-[#ff6200] transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            hovered ? "translate-y-0" : "translate-y-full"
          }`}
        >
          EIGIB
        </span>
      </span>

      {/* Line 2: BARBER (staggered 45ms) */}
      <span className="relative block overflow-hidden">
        <span
          style={{ transitionDelay: "45ms" }}
          className={`block transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            hovered ? "-translate-y-full" : "translate-y-0"
          }`}
        >
          BARBER
        </span>
        <span
          aria-hidden="true"
          style={{ transitionDelay: "45ms" }}
          className={`absolute inset-0 block text-[#ffffe3] transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            hovered ? "translate-y-0" : "translate-y-full"
          }`}
        >
          BARBER
        </span>
      </span>

      <span
        aria-hidden="true"
        className={`pointer-events-none mt-1 block h-[1.5px] w-full origin-left bg-[#ff6200] transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          hovered ? "scale-x-100" : "scale-x-0"
        }`}
      />
    </motion.div>
  );
}

/** 4 Corner L-Brackets + Animated Diagonal Stripe Hatch CTA Button + Mechanical Click Shockwave */
export function NavbarTacticalCta({
  href = "/booking",
  label = "PESAN JADWAL",
  fullWidth = false,
  onClick,
}: {
  href?: string;
  label?: string;
  fullWidth?: boolean;
  onClick?: () => void;
}) {
  const shouldReduce = useReducedMotion();
  const [clickPulses, setClickPulses] = useState<number[]>([]);

  function triggerPulse() {
    if (shouldReduce) return;
    const id = Date.now() + Math.random();
    setClickPulses((prev) => [...prev.slice(-2), id]);
    setTimeout(() => {
      setClickPulses((prev) => prev.filter((item) => item !== id));
    }, 520);
  }

  return (
    <motion.div
      whileTap={shouldReduce ? undefined : { scale: 0.94 }}
      transition={{ type: "spring", stiffness: 520, damping: 26 }}
      className={`relative ${fullWidth ? "w-full" : "inline-block"}`}
    >
      <AnimatePresence>
        {clickPulses.map((id) => (
          <motion.span
            key={id}
            aria-hidden="true"
            initial={{ opacity: 0.95, scale: 1 }}
            animate={{ opacity: 0, scale: 1.18 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0 z-30 border-2 border-[#ff6200] shadow-[0_0_20px_rgba(255,98,0,0.6)]"
          />
        ))}
      </AnimatePresence>

      <Link
        href={href}
        onPointerDown={triggerPulse}
        onClick={onClick}
        data-cursor="cta"
        data-cursor-label="BOOK ↗"
        className={`bh-cta-btn relative flex items-center justify-center overflow-hidden bg-[#ff781e]/24 transition-colors duration-300 ${
          fullWidth ? "w-full h-[72px]" : "w-[193px] h-[64px] xl:h-[72px] px-[22px]"
        }`}
      >
        <AnimatePresence>
          {clickPulses.map((id) => (
            <motion.span
              key={`flash-${id}`}
              aria-hidden="true"
              initial={{ opacity: 0.65 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.38, ease: "easeOut" }}
              className="pointer-events-none absolute inset-0 z-10 bg-[#ff6200]"
            />
          ))}
        </AnimatePresence>

        <span
          aria-hidden="true"
          className="bh-cta-stripes pointer-events-none absolute inset-0 z-0 transition-opacity duration-200"
        />

        <svg
          viewBox="0 0 10 10"
          className="pointer-events-none absolute top-0 left-0 z-10 h-2.5 w-2.5 text-[#ff781e] transition-transform duration-150 group-active:translate-x-0.5 group-active:translate-y-0.5"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M0 0H10V1.5H1.5V10H0V0Z" />
        </svg>
        <svg
          viewBox="0 0 10 10"
          className="pointer-events-none absolute top-0 right-0 z-10 h-2.5 w-2.5 text-[#ff781e] transition-transform duration-150 group-active:-translate-x-0.5 group-active:translate-y-0.5"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M10 0V10H8.5V1.5H0V0H10Z" />
        </svg>
        <svg
          viewBox="0 0 10 10"
          className="pointer-events-none absolute bottom-0 left-0 z-10 h-2.5 w-2.5 text-[#ff781e] transition-transform duration-150 group-active:translate-x-0.5 group-active:-translate-y-0.5"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M0 10V0H1.5V8.5H10V10H0Z" />
        </svg>
        <svg
          viewBox="0 0 10 10"
          className="pointer-events-none absolute bottom-0 right-0 z-10 h-2.5 w-2.5 text-[#ff781e] transition-transform duration-150 group-active:-translate-x-0.5 group-active:-translate-y-0.5"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M10 10H0V8.5H8.5V0H10V10Z" />
        </svg>

        <span className="bh-cta-label relative z-20 font-construct-mono text-[15px] tracking-[-0.02em] text-[#ff7235] uppercase whitespace-nowrap transition-colors duration-200">
          {label}
        </span>
      </Link>
    </motion.div>
  );
}

/** Dual Orange Dashed Alternating Glitch HUD Strip */
export function NavbarTickerStrip() {
  const shouldReduce = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % TICKER_ITEMS.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [paused]);

  const currentLabel = TICKER_ITEMS[activeIndex];
  const indexCode = String(activeIndex + 1).padStart(2, "0");
  const totalCode = String(TICKER_ITEMS.length).padStart(2, "0");

  return (
    <section
      aria-label="Layanan & Informasi Studio"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onClick={() => setActiveIndex((prev) => (prev + 1) % TICKER_ITEMS.length)}
      data-cursor="cta"
      data-cursor-label="NEXT INFO"
      className="group/strip relative z-10 flex h-[44px] md:h-[52px] w-full cursor-pointer items-center justify-between overflow-hidden border-y border-dashed border-[#ff6200]/75 px-4 md:px-8 bh-carbon-bg select-none"
    >
      {!shouldReduce && (
        <motion.div
          aria-hidden="true"
          animate={{ x: ["-100%", "200%"] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
          className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#ff6200]/[0.06] to-transparent"
        />
      )}

      <div className="relative z-10 flex items-center gap-2.5 font-construct-mono text-[11px] md:text-[12px] tracking-[0.08em] text-[#ff6200]">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#ff6200] animate-pulse" />
        <span className="tabular-nums">
          [{indexCode}/{totalCode}]
        </span>
      </div>

      <div className="relative z-10 flex flex-1 items-center justify-center px-3 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            initial={
              shouldReduce
                ? { opacity: 0 }
                : { opacity: 0, y: 10, skewX: -10, filter: "blur(3px)" }
            }
            animate={
              shouldReduce
                ? { opacity: 1 }
                : { opacity: 1, y: 0, skewX: 0, filter: "blur(0px)" }
            }
            exit={
              shouldReduce
                ? { opacity: 0 }
                : { opacity: 0, y: -10, skewX: 10, filter: "blur(3px)" }
            }
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative inline-flex items-center gap-2.5 font-construct-mono text-[12px] md:text-[13.5px] tracking-[0.08em] text-[#c4c9cd] uppercase transition-colors group-hover/strip:text-[#ffffe3]"
          >
            <span className="text-[#ff6200]/80" aria-hidden="true">
              {"///"}
            </span>
            <span className="relative inline-block">
              <span className="relative z-10">{currentLabel}</span>
              {!shouldReduce && (
                <>
                  <span
                    aria-hidden="true"
                    className="eigib-glitch-layer-1 pointer-events-none absolute inset-0 z-20 opacity-60"
                  >
                    {currentLabel}
                  </span>
                  <span
                    aria-hidden="true"
                    className="eigib-glitch-layer-2 pointer-events-none absolute inset-0 z-20 opacity-60"
                  >
                    {currentLabel}
                  </span>
                </>
              )}
            </span>
            <span className="text-[#ff6200]/80" aria-hidden="true">
              {"///"}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="relative z-10 hidden sm:flex items-center gap-1">
        {TICKER_ITEMS.map((_, idx) => (
          <span
            key={idx}
            className={`h-1 transition-all duration-300 ${
              idx === activeIndex
                ? "w-3.5 bg-[#ff6200]"
                : "w-1 bg-[#c4c9cd]/25 group-hover/strip:bg-[#c4c9cd]/45"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
