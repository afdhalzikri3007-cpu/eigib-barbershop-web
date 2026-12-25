"use client";

import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import React, { useRef, useState } from "react";

interface RippleItem {
  id: number;
  x: number;
  y: number;
}

const TILE_INDICES = Array.from({ length: 24 }, (_, i) => i);

/**
 * Simple, Unik & 3D Scroll-Reactive Backdrop khusus untuk `/booking`:
 * - Berbeda total dari Auth Backdrop (tanpa sirkuit neon/matrix/watermark raksasa)
 * - Mengadaptasi:
 *   1. 3D Perspective Isometric Floor Plane (bergulir & miring halus mengikuti scroll)
 *   2. Concentric 3D Orbital Rings (Utopia Tokyo breaker portal + rotasi 3D saat scroll)
 *   3. Interactive 3D Tile Matrix (hover mengangkat ubin dengan pendar #FF7723)
 *   4. Click 3D Ripple Wave & Pointer Depth Spotlight
 */
export function Booking3DBackdrop({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLElement>(null);
  const shouldReduce = useReducedMotion();

  const [hoveredTile, setHoveredTile] = useState<number | null>(null);
  const [ripples, setRipples] = useState<RippleItem[]>([]);

  // Scroll-linked 3D depth transforms
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  const planeRotateX = useTransform(smoothScroll, [0, 1], [62, 46]);
  const planeY = useTransform(smoothScroll, [0, 1], [0, -70]);
  const ringRotateZ = useTransform(smoothScroll, [0, 1], [0, 145]);
  const ringScale = useTransform(smoothScroll, [0, 0.5, 1], [0.92, 1.08, 0.96]);

  // Pointer 3D parallax & warm barber spotlight
  const pointerX = useMotionValue(50);
  const pointerY = useMotionValue(32);
  const smoothX = useSpring(pointerX, { stiffness: 130, damping: 24 });
  const smoothY = useSpring(pointerY, { stiffness: 130, damping: 24 });

  const orbX = useTransform(smoothX, [0, 100], [-30, 30]);
  const orbY = useTransform(smoothY, [0, 100], [-22, 22]);
  const spotlightBg = useMotionTemplate`radial-gradient(540px circle at ${smoothX}% ${smoothY}%, rgba(255, 119, 35, 0.13), rgba(234, 48, 31, 0.04) 42%, transparent 74%)`;

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    if (shouldReduce || e.pointerType !== "mouse" || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    pointerX.set(((e.clientX - rect.left) / rect.width) * 100);
    pointerY.set(((e.clientY - rect.top) / rect.height) * 100);
  }

  function handleStageClick(e: React.MouseEvent<HTMLElement>) {
    if (shouldReduce || !containerRef.current) return;
    const target = e.target as HTMLElement;
    if (target.closest("button, a, input, textarea, select, label, [role='button']")) {
      return;
    }
    const rect = containerRef.current.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setRipples((prev) => [
      ...prev.slice(-4),
      { id, x: e.clientX - rect.left, y: e.clientY - rect.top },
    ]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 700);
  }

  return (
    <section
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onClick={handleStageClick}
      className="relative min-h-[calc(100dvh-6rem)] overflow-hidden bg-[#111111] py-14 sm:py-20 lg:py-24 text-[#ffffe3]"
    >
      {/* 1. Ambient Warm Barber Glow + Pointer Spotlight */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {!shouldReduce && (
          <>
            <motion.div
              style={{ x: orbX, y: orbY }}
              animate={{ opacity: [0.16, 0.28, 0.16], scale: [0.96, 1.06, 0.96] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-12 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-[#FF7723]/25 blur-[140px]"
            />
            <motion.div
              style={{ background: spotlightBg }}
              className="absolute inset-0"
            />
          </>
        )}
      </div>

      {/* 2. Scroll-Linked 3D Orbital Halo Rings (Simple & Clean Architectural Depth) */}
      {!shouldReduce && (
        <div
          aria-hidden="true"
          style={{ perspective: 900 }}
          className="pointer-events-none absolute top-28 left-1/2 -translate-x-1/2"
        >
          <motion.div
            style={{ rotateZ: ringRotateZ, scale: ringScale, rotateX: 66 }}
            className="relative h-[460px] w-[460px] sm:h-[620px] sm:w-[620px]"
          >
            <div className="absolute inset-0 rounded-full border border-dashed border-[#FF7723]/18" />
            <div className="absolute inset-10 rounded-full border border-[#ffffe3]/[0.07]" />
            <div className="absolute inset-24 rounded-full border border-[#ea301f]/15" />
          </motion.div>
        </div>
      )}

      {/* 3. Scroll-Linked 3D Perspective Grid Floor */}
      <div
        aria-hidden="true"
        style={{ perspective: 1000 }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] overflow-hidden"
      >
        <motion.div
          style={
            shouldReduce
              ? { transform: "rotateX(58deg)" }
              : { rotateX: planeRotateX, y: planeY, transformOrigin: "center bottom" }
          }
          className="h-full w-full"
        >
          <div
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255, 119, 35, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 227, 0.05) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
              maskImage: "linear-gradient(to top, rgba(0,0,0,0.9), transparent)",
              WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,0.9), transparent)",
            }}
            className="h-[150%] w-full"
          />
        </motion.div>
      </div>

      {/* 4. Interactive Subtle 3D Hover Tile Matrix (Desktop) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 hidden md:grid grid-cols-6 grid-rows-4"
      >
        {TILE_INDICES.map((idx) => {
          const isHovered = hoveredTile === idx;
          return (
            <div
              key={idx}
              onMouseEnter={() => setHoveredTile(idx)}
              onMouseLeave={() => setHoveredTile((prev) => (prev === idx ? null : prev))}
              style={{
                transform: isHovered ? "scale(0.985)" : "scale(1)",
              }}
              className={`border border-[#ffffe3]/[0.015] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isHovered
                  ? "border-[#FF7723]/30 bg-[#FF7723]/[0.035] shadow-[inset_0_0_24px_rgba(255,119,35,0.08)]"
                  : "bg-transparent"
              }`}
            />
          );
        })}
      </div>

      {/* 5. Click 3D Ripple Waves on Empty Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <AnimatePresence>
          {ripples.map((r) => (
            <motion.span
              key={r.id}
              initial={{ opacity: 0.85, scale: 0.2, rotateX: 55 }}
              animate={{ opacity: 0, scale: 3.2, rotateX: 55 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
              style={{ left: r.x - 28, top: r.y - 28 }}
              className="absolute h-14 w-14 rounded-full border-2 border-[#FF7723] shadow-[0_0_20px_rgba(255,119,35,0.45)]"
            />
          ))}
        </AnimatePresence>
      </div>

      {/* 6. Main Booking Content Foreground */}
      <div className="relative z-10">{children}</div>
    </section>
  );
}
