"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

interface AdminCrudCardProps {
  children: ReactNode;
  className?: string;
}

const PERIMETER_CYCLE_SECONDS = 4.8;

/**
 * Wrapper kartu CRUD/Pengaturan Admin dengan animasi garis tepi otomatis (4-edge perimeter beam)
 * yang mengalir searah jarum jam secara sinkron, corner brackets presisi di 4 sudut luar,
 * dan hover laser sheen dengan color grading studio gelap-emerald.
 */
export function AdminCrudCard({ children, className = "" }: AdminCrudCardProps) {
  const shouldReduce = useReducedMotion();

  return (
    <div className="group/crud relative h-full overflow-hidden border border-[#00cf78]/30 bg-[#0d1210]/90 backdrop-blur-sm transition-all duration-300 hover:border-[#00cf78]/75 hover:shadow-[0_14px_38px_-14px_rgba(0,207,120,0.28)]">
      {/* Lapisan dekorasi tepi terisolasi penuh dari padding & space-y konten */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
      >
        {!shouldReduce && (
          <>
            {/* Kuadran 1 (0.00 - 0.25): Tepi Atas (Kiri -> Kanan) */}
            <motion.span
              animate={{
                x: ["-100%", "250%", "250%", "-100%"],
                opacity: [1, 1, 0, 0],
              }}
              transition={{
                duration: PERIMETER_CYCLE_SECONDS,
                repeat: Infinity,
                ease: "linear",
                times: [0, 0.25, 0.2501, 1],
              }}
              className="absolute top-0 left-0 h-[1.5px] w-2/5 bg-gradient-to-r from-transparent via-[#00cf78] to-[#c9f2d8]"
            />
            {/* Kuadran 2 (0.25 - 0.50): Tepi Kanan (Atas -> Bawah) */}
            <motion.span
              animate={{
                y: ["-100%", "-100%", "-100%", "250%", "250%", "-100%"],
                opacity: [0, 0, 1, 1, 0, 0],
              }}
              transition={{
                duration: PERIMETER_CYCLE_SECONDS,
                repeat: Infinity,
                ease: "linear",
                times: [0, 0.2499, 0.25, 0.5, 0.5001, 1],
              }}
              className="absolute top-0 right-0 h-2/5 w-[1.5px] bg-gradient-to-b from-transparent via-[#00cf78] to-[#c9f2d8]"
            />
            {/* Kuadran 3 (0.50 - 0.75): Tepi Bawah (Kanan -> Kiri) */}
            <motion.span
              animate={{
                x: ["250%", "250%", "250%", "-100%", "-100%", "250%"],
                opacity: [0, 0, 1, 1, 0, 0],
              }}
              transition={{
                duration: PERIMETER_CYCLE_SECONDS,
                repeat: Infinity,
                ease: "linear",
                times: [0, 0.4999, 0.5, 0.75, 0.7501, 1],
              }}
              className="absolute bottom-0 left-0 h-[1.5px] w-2/5 bg-gradient-to-r from-[#c9f2d8] via-[#00cf78] to-transparent"
            />
            {/* Kuadran 4 (0.75 - 1.00): Tepi Kiri (Bawah -> Atas) */}
            <motion.span
              animate={{
                y: ["250%", "250%", "250%", "-100%"],
                opacity: [0, 0, 1, 1],
              }}
              transition={{
                duration: PERIMETER_CYCLE_SECONDS,
                repeat: Infinity,
                ease: "linear",
                times: [0, 0.7499, 0.75, 1],
              }}
              className="absolute top-0 left-0 h-2/5 w-[1.5px] bg-gradient-to-b from-[#c9f2d8] via-[#00cf78] to-transparent"
            />
          </>
        )}

        {/* Hover laser sheen accent */}
        <span className="absolute inset-x-0 top-0 h-[2px] -translate-x-full bg-gradient-to-r from-transparent via-[#c9f2d8] to-transparent opacity-0 transition-all duration-700 ease-out group-hover/crud:translate-x-full group-hover/crud:opacity-100" />

        {/* 4 Animated Corner Brackets — menempel presisi di 4 sudut luar */}
        <span className="absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[#00cf78]/70 transition-all duration-300 group-hover/crud:h-4 group-hover/crud:w-4 group-hover/crud:border-[#c9f2d8]" />
        <span className="absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-[#00cf78]/70 transition-all duration-300 group-hover/crud:h-4 group-hover/crud:w-4 group-hover/crud:border-[#c9f2d8]" />
        <span className="absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-[#00cf78]/70 transition-all duration-300 group-hover/crud:h-4 group-hover/crud:w-4 group-hover/crud:border-[#c9f2d8]" />
        <span className="absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-[#00cf78]/70 transition-all duration-300 group-hover/crud:h-4 group-hover/crud:w-4 group-hover/crud:border-[#c9f2d8]" />
      </div>

      {/* Wadah konten terisolasi */}
      <div className={`relative z-10 h-full ${className}`}>{children}</div>
    </div>
  );
}
