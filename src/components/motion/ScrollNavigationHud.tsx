"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useVelocity,
} from "motion/react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";

const HOME_SECTIONS = [
  { id: "layanan", label: "LAYANAN" },
  { id: "produk", label: "PRODUK" },
  { id: "philosophy", label: "FILOSOFI" },
  { id: "faq", label: "FAQ" },
];

/**
 * Interactive Floating Scroll Telemetry HUD (Kala Progress Bar + Utopia Coordinate HUD + Quick Jump):
 * - Tampil saat pengguna mulai men-scroll ke bawah di halaman publik
 * - Menampilkan persentase scroll live, arah gerak (↑/↓), tombol cepat lompat seksi di beranda, & Kembali ke Atas
 */
export function ScrollNavigationHud() {
  const pathname = usePathname();
  const shouldReduce = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const scrollVel = useVelocity(scrollY);

  const [visible, setVisible] = useState(false);
  const [percent, setPercent] = useState(0);
  const [dir, setDir] = useState<"down" | "up">("down");

  useMotionValueEvent(scrollY, "change", (latest) => {
    setVisible(latest > 220);
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setPercent(Math.min(100, Math.max(0, Math.round(latest * 100))));
  });

  useMotionValueEvent(scrollVel, "change", (v) => {
    if (v > 25) setDir("down");
    else if (v < -25) setDir("up");
  });

  if (pathname?.startsWith("/admin")) return null;

  const isHome = pathname === "/";

  function scrollToSection(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: shouldReduce ? "auto" : "smooth", block: "start" });
    }
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: shouldReduce ? "auto" : "smooth" });
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          aria-label="Navigasi dan Telemetri Scroll"
          initial={shouldReduce ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={shouldReduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.94 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="fixed right-3 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[60] flex items-center gap-1.5 border border-[#ffffe3]/20 bg-[#0d0c0f]/90 p-1.5 backdrop-blur-xl shadow-[0_14px_34px_rgba(0,0,0,0.65)] sm:right-6 sm:bottom-6"
        >
          {/* Live Direction + Scroll Percentage Telemetry */}
          <div className="flex items-center gap-1.5 border-r border-white/15 px-2.5 py-1.5 font-mono-tech text-[10px] tabular-nums text-[#ffffe3]">
            {dir === "down" ? (
              <ArrowDown className="h-3 w-3 text-[#ff6200]" />
            ) : (
              <ArrowUp className="h-3 w-3 text-[#00cf78]" />
            )}
            <span>{String(percent).padStart(2, "0")}%</span>
          </div>

          {/* Home Section Quick Jump Links (Desktop/Tablet) */}
          {isHome && (
            <div className="hidden md:flex items-center gap-1 border-r border-white/15 pr-1.5">
              {HOME_SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  data-cursor="cta"
                  data-cursor-label={sec.label}
                  className="min-h-[34px] px-2 font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#a3a3a3] transition-colors hover:bg-[#ea301f] hover:text-[#ffffe3]"
                >
                  {sec.label}
                </button>
              ))}
            </div>
          )}

          {/* Back to Top Button */}
          <motion.button
            type="button"
            onClick={scrollToTop}
            whileTap={shouldReduce ? undefined : { scale: 0.92 }}
            aria-label="Gulir kembali ke atas"
            data-cursor="cta"
            data-cursor-label="ATAS ↑"
            className="flex min-h-[36px] min-w-[44px] items-center justify-center gap-1 bg-[#ea301f] px-2.5 font-mono-tech text-[10px] font-bold uppercase tracking-[0.12em] text-[#ffffe3] transition-colors hover:bg-[#ff6200]"
          >
            <span>TOP</span>
            <ArrowUp className="h-3 w-3" />
          </motion.button>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
