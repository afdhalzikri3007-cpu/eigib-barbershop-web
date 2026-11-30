"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

const SESSION_KEY = "eigib_preloader_seen";

export function Preloader() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      return;
    }

    const showTimer = setTimeout(() => setVisible(true), 0);
    const hideTimer = setTimeout(() => setVisible(false), 650);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35, ease: [0.23, 1, 0.32, 1] } }}
          className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-[#09080a] overflow-hidden"
          aria-hidden="true"
        >
          {/* Shutter vertical stripes inspired by DG Cinema */}
          <div className="absolute inset-0 grid grid-cols-5">
            {[0, 1, 2, 3, 4].map((idx) => (
              <motion.div
                key={idx}
                initial={{ scaleY: 1 }}
                animate={{ scaleY: 0 }}
                transition={{
                  duration: 0.48,
                  delay: 0.14 + idx * 0.04,
                  ease: [0.77, 0, 0.175, 1],
                }}
                style={{ transformOrigin: idx % 2 === 0 ? "top" : "bottom" }}
                className={
                  idx % 2 === 0
                    ? "h-full w-full bg-[#ea301f]"
                    : "h-full w-full bg-[#09080a]"
                }
              />
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            className="relative z-10 flex flex-col items-center gap-2 px-6 py-4 border border-[#ffffe3]/30 bg-[#09080a]/90"
          >
            <span className="font-mono-tech text-[11px] tracking-[0.25em] text-[#ea301f] uppercase">
              [ EIGIB · BARBERSHOP ]
            </span>
            <span className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.04em] text-[#ffffe3] uppercase">
              PRECISION GROOMING
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
