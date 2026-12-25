"use client";

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

/**
 * Global Scroll-Driven Moving Background Overlay (`pointer-events-none`):
 * Bergerak nyata di seluruh halaman saat pengguna menggulir naik/turun:
 * - Kisi crosshair bergeser vertikal & horizontal dengan parallax berbeda
 * - Orb pencahayaan merah & oranye mengorbit melintasi viewport sesuai progres scroll
 * - Cincin giroskop 3D berputar halus & penanda koordinat meluncur sejajar rel scroll
 */
export function GlobalScrollBackdrop() {
  const pathname = usePathname();
  const shouldReduce = useReducedMotion();
  const mounted = useSyncExternalStore(emptySubscribe, getClientMounted, getServerMounted);
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    restDelta: 0.001,
  });

  // Parallax & Orbit transforms bound directly to page scroll progress
  const gridShiftY = useTransform(smooth, [0, 1], [0, -180]);
  const gridShiftX = useTransform(smooth, [0, 1], [0, 64]);
  const orbOneY = useTransform(smooth, [0, 1], ["-10vh", "78vh"]);
  const orbOneX = useTransform(smooth, [0, 1], ["-12vw", "26vw"]);
  const orbTwoY = useTransform(smooth, [0, 1], ["72vh", "-8vh"]);
  const orbTwoX = useTransform(smooth, [0, 1], ["18vw", "-16vw"]);
  const gyroRotateZ = useTransform(smooth, [0, 1], [0, 260]);
  const gyroRotateX = useTransform(smooth, [0, 1], [58, 28]);
  const crosshairY = useTransform(smooth, [0, 1], ["8vh", "84vh"]);

  if (pathname?.startsWith("/admin") || (mounted && shouldReduce)) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] overflow-hidden select-none mix-blend-screen"
    >
      {/* 1. Moving Architectural Crosshair & Grid Layer */}
      <motion.div
        style={{
          y: gridShiftY,
          x: gridShiftX,
          backgroundImage:
            "radial-gradient(rgba(255, 255, 227, 0.07) 1px, transparent 0), linear-gradient(to right, rgba(255, 119, 35, 0.025) 1px, transparent 1px)",
          backgroundSize: "52px 52px, 156px 156px",
        }}
        className="absolute -inset-48 will-change-transform"
      />

      {/* 2. Scroll-Orbiting Crimson & Burnt-Orange Ambient Light Orbs */}
      <motion.div
        style={{ y: orbOneY, x: orbOneX }}
        className="absolute top-0 left-0 h-[360px] w-[360px] rounded-full bg-[#ea301f]/[0.09] blur-[120px] will-change-transform"
      />
      <motion.div
        style={{ y: orbTwoY, x: orbTwoX }}
        className="absolute top-0 right-0 h-[380px] w-[380px] rounded-full bg-[#ff6200]/[0.08] blur-[130px] will-change-transform"
      />

      {/* 3. Scroll-Rotating 3D Concentric Gyro Ring */}
      <div
        style={{ perspective: 1000 }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      >
        <motion.div
          style={{ rotateZ: gyroRotateZ, rotateX: gyroRotateX }}
          className="relative h-[520px] w-[520px] sm:h-[700px] sm:w-[700px] will-change-transform"
        >
          <div className="absolute inset-0 rounded-full border border-dashed border-[#ea301f]/[0.11]" />
          <div className="absolute inset-16 rounded-full border border-[#ffffe3]/[0.05]" />
          <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 font-mono-tech text-[10px] text-[#ff6200]/45">
            +
          </span>
          <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 font-mono-tech text-[10px] text-[#ea301f]/45">
            +
          </span>
        </motion.div>
      </div>

      {/* 4. Traveling Side Scroll Coordinate Markers */}
      <motion.div
        style={{ y: crosshairY }}
        className="hidden xl:flex absolute left-4 top-0 items-center gap-1.5 font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#ffffe3]/20 will-change-transform"
      >
        <span className="text-[#ea301f]/60">+</span>
        <span>0.92°S</span>
      </motion.div>
      <motion.div
        style={{ y: crosshairY }}
        className="hidden xl:flex absolute right-4 top-0 items-center gap-1.5 font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#ffffe3]/20 will-change-transform"
      >
        <span>100.39°E</span>
        <span className="text-[#ff6200]/60">+</span>
      </motion.div>
    </div>
  );
}
