"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Image from "next/image";
import { useRef, useState } from "react";

/**
 * Interactive 3D Articulated Barber Shears:
 * - Cursor-Driven 3D Flip: menggerakkan kursor kiri/kanan membalik & memiringkan gunting secara 3D (tanpa klik)
 * - Real Click Snip-Snip: setiap klik membuka-tutup kedua bilah gunting nyata di titik poros emas (46.93%, 44.45%)
 * - Scroll-linked spatial levitation + Kala/DG calibration viewfinder frame
 */
export function Interactive3DShears() {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();

  const [hovered, setHovered] = useState(false);
  const [pulses, setPulses] = useState<number[]>([]);

  // 1. Cursor-driven 3D flip (follows cursor X/Y smoothly without click)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothRotateY = useSpring(
    useTransform(mouseX, [-0.5, 0.5], [-180, 180]),
    { stiffness: 165, damping: 22, mass: 0.65 }
  );
  const smoothRotateX = useSpring(
    useTransform(mouseY, [-0.5, 0.5], [16, -16]),
    { stiffness: 200, damping: 22, mass: 0.55 }
  );
  const smoothGlowX = useSpring(
    useTransform(mouseX, [-0.5, 0.5], [-20, 20]),
    { stiffness: 180, damping: 24 }
  );
  const smoothGlowY = useSpring(
    useTransform(mouseY, [-0.5, 0.5], [-20, 20]),
    { stiffness: 180, damping: 24 }
  );

  // 2. Real Scissor Articulation Angle on Click (imperative zero-lag snip cycle)
  const bladeAngle = useMotionValue(0);
  const partARotateZ = useTransform(bladeAngle, (v) => -v);
  const partBRotateZ = bladeAngle;
  const pivotRotateZ = useTransform(bladeAngle, (v) => v * 0.65);

  // Scroll-linked subtle Z tilt
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  const scrollTiltZ = useTransform(scrollYProgress, [0, 1], [-6, 6]);
  const scrollFloatY = useTransform(scrollYProgress, [0, 1], [16, -20]);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (shouldReduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width - 0.5;
    const yRatio = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(Math.max(-0.5, Math.min(0.5, xRatio)));
    mouseY.set(Math.max(-0.5, Math.min(0.5, yRatio)));
  }

  function handlePointerLeave() {
    setHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  }

  function handleSnipClick() {
    if (shouldReduce) return;

    // Trigger real open -> snap shut scissor motion on pivot (46.93%, 44.45%)
    animate(bladeAngle, [0, 19, -1.2, 0], {
      duration: 0.44,
      times: [0, 0.42, 0.84, 1],
      ease: [0.22, 1, 0.36, 1],
    });

    const id = Date.now() + Math.random();
    setPulses((prev) => [...prev.slice(-3), id]);
    setTimeout(() => {
      setPulses((prev) => prev.filter((item) => item !== id));
    }, 560);
  }

  return (
    <motion.div
      ref={containerRef}
      initial={shouldReduce ? false : { opacity: 0, y: 140 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
      style={{ perspective: 950 }}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={handlePointerLeave}
      onClick={handleSnipClick}
      role="button"
      tabIndex={0}
      aria-label="Gunting Barber 3D Interaktif — arahkan kursor untuk membalik 3D, klik untuk menggunting"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleSnipClick();
        }
      }}
      data-cursor="cta"
      data-cursor-label="KLIK: SNIP ✂"
      className="group relative hidden h-[520px] w-[190px] shrink-0 cursor-pointer select-none items-center justify-center lg:flex 2xl:h-[560px] 2xl:w-[210px] focus:outline-none"
    >
      {/* Kala / DG Cinema Dashed Optical Calibration Frame on Hover */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-1 inset-y-7 border border-dashed transition-all duration-300 ${
          hovered
            ? "border-[#FF7723]/65 opacity-100 scale-100"
            : "border-[#767676]/25 opacity-40 scale-95"
        }`}
      >
        <span className="absolute -top-2 -left-1.5 font-mono-tech text-[10px] leading-none text-[#FF7723]">
          +
        </span>
        <span className="absolute -top-2 -right-1.5 font-mono-tech text-[10px] leading-none text-[#FF7723]">
          +
        </span>
        <span className="absolute -bottom-2 -left-1.5 font-mono-tech text-[10px] leading-none text-[#FF7723]">
          +
        </span>
        <span className="absolute -bottom-2 -right-1.5 font-mono-tech text-[10px] leading-none text-[#FF7723]">
          +
        </span>
      </div>

      {/* Kala Micro Telemetry Callout Tag */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono-tech text-[10px] uppercase tracking-[0.1em] transition-all duration-300 ${
          hovered ? "opacity-100 translate-y-0 text-[#FF7723]" : "opacity-0 -translate-y-1 text-[#767676]"
        }`}
      >
        <span>6.0&quot; COBALT · 3D HOVER ↘</span>
      </div>

      {/* Ambient Depth Aura following pointer */}
      <motion.div
        aria-hidden="true"
        style={shouldReduce ? undefined : { x: smoothGlowX, y: smoothGlowY }}
        animate={{
          scale: hovered ? 1.2 : [0.95, 1.06, 0.95],
          opacity: hovered ? 0.58 : [0.22, 0.34, 0.22],
        }}
        transition={
          hovered
            ? { duration: 0.28 }
            : { duration: 4.5, repeat: Infinity, ease: "easeInOut" }
        }
        className="pointer-events-none absolute h-[260px] w-[145px] rounded-full bg-[radial-gradient(circle,rgba(255,119,35,0.45)_0%,rgba(234,48,31,0.16)_48%,transparent_75%)] blur-2xl"
      />

      {/* Expanding Snip Pulse Rings centered near Pivot */}
      <AnimatePresence>
        {pulses.map((id) => (
          <motion.span
            key={id}
            aria-hidden="true"
            initial={{ opacity: 0.95, scale: 0.35 }}
            animate={{ opacity: 0, scale: 1.75 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
            style={{ top: "40%" }}
            className="pointer-events-none absolute h-24 w-24 rounded-full border border-dashed border-[#FF7723] shadow-[0_0_22px_rgba(255,119,35,0.48)]"
          />
        ))}
      </AnimatePresence>

      {/* Scroll-Driven Parallax -> Cursor-Driven 3D Flip -> Levitation -> Articulated Blades */}
      <motion.div
        style={
          shouldReduce
            ? undefined
            : {
                y: scrollFloatY,
                rotateZ: scrollTiltZ,
                transformStyle: "preserve-3d",
              }
        }
        className="relative flex h-full w-full items-center justify-center"
      >
        {/* Cursor-Driven 3D Flip Layer (rotates -180..+180 around Y on hover X) */}
        <motion.div
          style={
            shouldReduce
              ? undefined
              : {
                  rotateX: smoothRotateX,
                  rotateY: smoothRotateY,
                  transformStyle: "preserve-3d",
                }
          }
          animate={{ scale: hovered ? 1.06 : 1 }}
          transition={{ scale: { type: "spring", stiffness: 320, damping: 24 } }}
          className="relative h-full w-full"
        >
          {/* Continuous Idle Weightless Levitation */}
          <motion.div
            animate={
              shouldReduce
                ? undefined
                : {
                    y: [0, -10, 0],
                    rotateZ: hovered ? 0 : [0, 1.3, 0],
                  }
            }
            transition={{
              duration: 4.4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{ transform: "translateZ(30px)", transformStyle: "preserve-3d" }}
            className="relative flex h-full w-full items-center justify-center"
          >
            {/* Exact aspect-matched box (410:1242) so pivot (46.93%, 44.45%) stays pixel-locked at any screen size */}
            <div className="relative h-full aspect-[410/1242] max-w-full drop-shadow-[0_28px_32px_rgba(0,0,0,0.68)] transition-[filter] duration-300 group-hover:drop-shadow-[0_32px_40px_rgba(255,119,35,0.3)]">
              {/* Part B (Back): Right Steel Blade + Left Finger Loop */}
              <motion.div
                style={{
                  transformOrigin: "46.93% 44.45%",
                  rotateZ: shouldReduce ? 0 : partBRotateZ,
                }}
                className="absolute inset-0"
              >
                <Image
                  src="/images/astrox-shears-part-b.png"
                  alt="Bilah Baja Gunting Barber Eigib"
                  fill
                  priority
                  sizes="210px"
                  className="object-contain"
                />
              </motion.div>

              {/* Part A (Front): Left Serrated Blade + Right Finger Loop */}
              <motion.div
                style={{
                  transformOrigin: "46.93% 44.45%",
                  rotateZ: shouldReduce ? 0 : partARotateZ,
                }}
                className="absolute inset-0 z-10"
              >
                <Image
                  src="/images/astrox-shears-part-a.png"
                  alt="Bilah Sasak Gunting Barber Eigib"
                  fill
                  priority
                  sizes="210px"
                  className="object-contain"
                />
              </motion.div>

              {/* Gold Center Pivot Screw Overlay (holds articulated blades solidly together) */}
              <motion.div
                style={{
                  transformOrigin: "46.93% 44.45%",
                  rotateZ: shouldReduce ? 0 : pivotRotateZ,
                }}
                className="pointer-events-none absolute inset-0 z-20"
              >
                <Image
                  src="/images/astrox-shears-pivot.png"
                  alt=""
                  aria-hidden="true"
                  fill
                  priority
                  sizes="210px"
                  className="object-contain"
                />
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Bottom Interactive Hint */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono-tech text-[9px] uppercase tracking-[0.11em] transition-opacity duration-300 ${
          hovered ? "opacity-90 text-[#dfdfdf]" : "opacity-40 text-[#767676]"
        }`}
      >
        HOVER: 3D FLIP · KLIK: SNIP
      </span>
    </motion.div>
  );
}
