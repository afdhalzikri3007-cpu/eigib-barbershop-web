"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

interface AdminCrudCardProps {
  children: ReactNode;
  className?: string;
}

/**
 * Wrapper kartu CRUD/Pengaturan Admin dengan animasi garis tepi otomatis (4-edge perimeter beam),
 * corner brackets berdenyut, dan hover laser sheen dengan color grading studio gelap-emerald.
 */
export function AdminCrudCard({ children, className = "" }: AdminCrudCardProps) {
  return (
    <div
      className={`group/crud relative overflow-hidden border border-[#00cf78]/30 bg-[#0d1210]/90 backdrop-blur-sm transition-all duration-300 hover:border-[#00cf78]/75 hover:shadow-[0_14px_38px_-14px_rgba(0,207,120,0.28)] ${className}`}
    >
      {/* AUTO-RUNNING PERIMETER BORDER BEAMS (Bergerak sendiri tanpa hover) */}
      <motion.span
        aria-hidden="true"
        animate={{ x: ["-100%", "220%"] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: "linear" }}
        className="pointer-events-none absolute top-0 left-0 h-[1.5px] w-2/5 bg-gradient-to-r from-transparent via-[#00cf78] to-[#c9f2d8]"
      />
      <motion.span
        aria-hidden="true"
        animate={{ y: ["-100%", "220%"] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: "linear", delay: 0.85 }}
        className="pointer-events-none absolute top-0 right-0 h-2/5 w-[1.5px] bg-gradient-to-b from-transparent via-[#00cf78] to-[#c9f2d8]"
      />
      <motion.span
        aria-hidden="true"
        animate={{ x: ["220%", "-100%"] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: "linear", delay: 1.7 }}
        className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-2/5 bg-gradient-to-r from-[#c9f2d8] via-[#00cf78] to-transparent"
      />
      <motion.span
        aria-hidden="true"
        animate={{ y: ["220%", "-100%"] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: "linear", delay: 2.55 }}
        className="pointer-events-none absolute top-0 left-0 h-2/5 w-[1.5px] bg-gradient-to-b from-[#c9f2d8] via-[#00cf78] to-transparent"
      />

      {/* Hover laser sheen accent */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] -translate-x-full bg-gradient-to-r from-transparent via-[#c9f2d8] to-transparent opacity-0 transition-all duration-700 ease-out group-hover/crud:translate-x-full group-hover/crud:opacity-100"
      />

      {/* 4 Animated Corner Brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[#00cf78]/70 transition-all duration-300 group-hover/crud:h-4 group-hover/crud:w-4 group-hover/crud:border-[#c9f2d8]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-[#00cf78]/70 transition-all duration-300 group-hover/crud:h-4 group-hover/crud:w-4 group-hover/crud:border-[#c9f2d8]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-[#00cf78]/70 transition-all duration-300 group-hover/crud:h-4 group-hover/crud:w-4 group-hover/crud:border-[#c9f2d8]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-[#00cf78]/70 transition-all duration-300 group-hover/crud:h-4 group-hover/crud:w-4 group-hover/crud:border-[#c9f2d8]"
      />

      {children}
    </div>
  );
}
