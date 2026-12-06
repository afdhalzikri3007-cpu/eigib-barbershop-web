"use client";

import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

const SESSION_KEY = "eigib_preloader_v2_seen";

const TELEMETRY_PHASES = [
  { threshold: 30, text: "CALIBRATING BLADE & TELEMETRY..." },
  { threshold: 68, text: "SYNCING PADANG SLOT AVAILABILITY..." },
  { threshold: 99, text: "PREPARING KHIBRAN SOLO STUDIO..." },
  { threshold: 100, text: "SYSTEM READY // ENTERING STUDIO" },
];

/**
 * Preloader Interaktif "Precision CAD + Blade Shutter"
 * - Melacak posisi kursor/sentuhan secara real-time dengan garis sumbu X/Y dan pembacaan koordinat
 * - Menggambar emblem "E" SVG secara progresif seiring persentase (00% -> 100%)
 * - Responsif terhadap interaksi: gerakkan pointer / tahan tekan untuk mempercepat pengisian,
 *   atau klik tombol SKIP / tekan Spasi untuk langsung membuka shutter layar.
 */
export function Preloader() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isBoosting, setIsBoosting] = useState(false);
  const [coords, setCoords] = useState({ x: 50, y: 50 });

  const progressRef = useRef(0);
  const finishedRef = useRef(false);

  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(50);
  const smoothX = useSpring(mouseX, { stiffness: 180, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 180, damping: 24 });

  const tiltX = useTransform(smoothY, [0, 100], [6, -6]);
  const tiltY = useTransform(smoothX, [0, 100], [-6, 6]);
  const axisLeft = useTransform(smoothX, (v) => `${v}%`);
  const axisTop = useTransform(smoothY, (v) => `${v}%`);

  const completeLoader = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    progressRef.current = 100;
    setProgress(100);
    setTimeout(() => {
      setVisible(false);
    }, 260);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
    } catch {
      return;
    }

    const showTimer = setTimeout(() => {
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // ignore storage errors
      }
      progressRef.current = 0;
      finishedRef.current = false;
      setVisible(true);
    }, 0);

    return () => clearTimeout(showTimer);
  }, []);

  // Progres loading dinamis dengan dukungan akselerasi saat kursor bergerak / menekan layar
  useEffect(() => {
    if (!visible) return;

    const interval = setInterval(() => {
      if (finishedRef.current) return;
      const step = isBoosting ? 7.5 : 3.2;
      const next = Math.min(100, progressRef.current + step);
      progressRef.current = next;
      setProgress(Math.round(next));

      if (next >= 100) {
        completeLoader();
      }
    }, 36);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter" || e.key === "Escape") {
        completeLoader();
      }
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      clearInterval(interval);
      window.removeEventListener("keydown", handleKey);
    };
  }, [visible, isBoosting, completeLoader]);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const py = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    mouseX.set(px);
    mouseY.set(py);
    setCoords({ x: Math.round(e.clientX), y: Math.round(e.clientY) });
  }

  const currentPhase =
    TELEMETRY_PHASES.find((p) => progress <= p.threshold)?.text ||
    TELEMETRY_PHASES[TELEMETRY_PHASES.length - 1].text;

  const strokeFraction = Math.min(1, progress / 100);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="Memuat Eigib Barbershop"
          onPointerMove={handlePointerMove}
          onPointerDown={() => setIsBoosting(true)}
          onPointerUp={() => setIsBoosting(false)}
          onPointerLeave={() => setIsBoosting(false)}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.42, ease: [0.23, 1, 0.32, 1] } }}
          className="fixed inset-0 z-[9990] flex flex-col justify-between overflow-hidden bg-[#09080a] bh-carbon-bg select-none"
        >
          {/* 1. 5-Panel Vertical Blade Shutter Reveal on Exit */}
          <div className="pointer-events-none absolute inset-0 z-30 grid grid-cols-5">
            {[0, 1, 2, 3, 4].map((idx) => (
              <motion.div
                key={idx}
                initial={{ scaleY: 0 }}
                exit={{
                  scaleY: [0, 1, 0],
                  transition: {
                    duration: 0.55,
                    times: [0, 0.4, 1],
                    delay: idx * 0.035,
                    ease: [0.77, 0, 0.175, 1],
                  },
                }}
                style={{ transformOrigin: idx % 2 === 0 ? "top" : "bottom" }}
                className={idx % 2 === 0 ? "h-full w-full bg-[#ff6200]" : "h-full w-full bg-[#141416]"}
              />
            ))}
          </div>

          {/* 2. Interactive Crosshair Tracking Axes */}
          <motion.div
            aria-hidden="true"
            style={{ left: axisLeft }}
            className="pointer-events-none absolute inset-y-0 z-10 w-px bg-[#ff6200]/25"
          />
          <motion.div
            aria-hidden="true"
            style={{ top: axisTop }}
            className="pointer-events-none absolute inset-x-0 z-10 h-px bg-[#ff6200]/25"
          />

          {/* 3. Top Telemetry HUD Bar */}
          <div className="relative z-20 flex items-center justify-between border-b border-[#ffffe3]/10 px-5 py-4 sm:px-10">
            <div className="flex items-center gap-3 font-construct-mono text-xs tracking-[0.14em] text-[#c4c9cd] uppercase">
              <span className="inline-block h-2 w-2 animate-pulse bg-[#ff6200]" />
              <span>EIGIB STUDIO · PADANG</span>
            </div>

            <div className="hidden sm:flex items-center gap-4 font-construct-mono text-xs text-[#c4c9cd]/75">
              <span>
                PTR: {String(coords.x).padStart(4, "0")} / {String(coords.y).padStart(4, "0")}
              </span>
              <span>|</span>
              <span className={isBoosting ? "text-[#ff6200]" : "text-[#c4c9cd]"}>
                {isBoosting ? "TURBO CHARGE ACTIVE" : "TAHAN / GERAKKAN POINTER"}
              </span>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                completeLoader();
              }}
              className="flex min-h-[38px] items-center gap-1.5 border border-[#ff6200]/60 bg-[#ff6200]/15 px-3.5 py-1.5 font-construct-mono text-xs uppercase tracking-wider text-[#ff7235] transition-colors hover:bg-[#ff6200] hover:text-white press-tactile"
            >
              <span>SKIP</span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>

          {/* 4. Central Interactive 3D-Tilt Blueprint Emblem & Odometer */}
          <div className="relative z-20 flex flex-1 flex-col items-center justify-center px-6">
            <motion.div
              style={{ rotateX: tiltX, rotateY: tiltY, transformPerspective: 800 }}
              onClick={() => setIsBoosting(true)}
              className="relative flex flex-col items-center border border-[#ffffe3]/15 bg-[#121214]/90 p-8 sm:p-12 shadow-2xl"
            >
              {/* 4 Corner Orange Brackets */}
              <span className="pointer-events-none absolute -top-px -left-px h-3.5 w-3.5 border-t-2 border-l-2 border-[#ff6200]" />
              <span className="pointer-events-none absolute -top-px -right-px h-3.5 w-3.5 border-t-2 border-r-2 border-[#ff6200]" />
              <span className="pointer-events-none absolute -bottom-px -left-px h-3.5 w-3.5 border-b-2 border-l-2 border-[#ff6200]" />
              <span className="pointer-events-none absolute -bottom-px -right-px h-3.5 w-3.5 border-b-2 border-r-2 border-[#ff6200]" />

              {/* Animated SVG Drawing Emblem "E" */}
              <div className="relative flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center">
                <svg
                  viewBox="0 0 100 100"
                  className="h-full w-full"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {/* Background Grid Frame */}
                  <rect
                    x="4"
                    y="4"
                    width="92"
                    height="92"
                    stroke="rgba(255,255,227,0.16)"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                  {/* Progressive Stroke Draw of Stencil "E" */}
                  <motion.path
                    d="M22 18 H78 L72 34 H40 V42 H68 L64 56 H40 V64 H78 L72 82 H22 Z"
                    stroke="#ff6200"
                    strokeWidth="2.5"
                    strokeLinecap="square"
                    pathLength={strokeFraction}
                    fill={progress >= 96 ? "#ff6200" : "transparent"}
                    style={{ transition: "fill 180ms ease" }}
                  />
                </svg>

                {/* Rotating Radar Reticle Ring */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                  className="pointer-events-none absolute inset-[-10px] rounded-full border border-dashed border-[#ff6200]/35"
                />
              </div>

              {/* Counter + Telemetry Phase */}
              <div className="mt-6 flex flex-col items-center text-center">
                <div className="font-construct-mono text-5xl sm:text-7xl font-normal tracking-[-0.04em] text-[#ffffe3] tabular-nums">
                  {String(progress).padStart(2, "0")}
                  <span className="text-[#ff6200]">%</span>
                </div>
                <p className="mt-3 font-construct-mono text-[11px] sm:text-xs tracking-[0.16em] text-[#c4c9cd] uppercase">
                  {currentPhase}
                </p>
              </div>
            </motion.div>
          </div>

          {/* 5. Bottom Diagonal-Striped Progress Bar */}
          <div className="relative z-20 border-t border-[#ffffe3]/10 px-5 py-4 sm:px-10">
            <div className="flex items-center justify-between font-construct-mono text-[11px] text-[#c4c9cd]/70 uppercase mb-2">
              <span>PRECISION BARBERSHOP SYSTEM</span>
              <span>SOLO OPERATOR · KHIBRAN HAWARI</span>
            </div>
            <div className="relative h-2.5 w-full overflow-hidden border border-[#ff6200]/40 bg-[#141416]">
              <div
                style={{ width: `${progress}%` }}
                className="relative h-full bg-[#ff6200] transition-[width] duration-75 ease-out"
              >
                <span className="bh-cta-stripes absolute inset-0 opacity-30" />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
