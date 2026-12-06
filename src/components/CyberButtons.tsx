"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

/**
 * 100% Clone of jiro.build "Left to Right Scan" button:
 * - Glassmorphism capsule (rgba(30,30,35,0.4), blur 12px, rounded-full)
 * - #00f2ff 3px vertical scanner beam sweeping -5% -> 105% over 2.5s (1s repeatDelay)
 * - Dual text layers: base dim #333338 + #00f2ff neon revealed via exact 5-step clipPath
 * - Responsive width (w-full max-w-full) inside Auth card with 72px height
 */
export function LeftToRightScanButton({
  idleLabel = "MASUK SEKARANG",
  loadingLabel = "MEMVERIFIKASI...",
  loading = false,
  disabled = false,
}: {
  idleLabel?: string;
  loadingLabel?: string;
  loading?: boolean;
  disabled?: boolean;
}) {
  const shouldReduce = useReducedMotion();
  const label = loading ? loadingLabel : idleLabel;

  return (
    <button
      type="submit"
      disabled={disabled || loading}
      data-cursor="cta"
      data-cursor-label="LOGIN →"
      className="glass-scanner-button relative flex h-[54px] w-full cursor-pointer items-center justify-center overflow-hidden p-0 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {/* Glowing Crimson Vertical Scanner Beam */}
      {!shouldReduce && (
        <motion.div
          aria-hidden="true"
          initial={{ left: "-5%" }}
          animate={{ left: ["-5%", "105%"] }}
          transition={{
            duration: 2.5,
            ease: "easeInOut",
            repeat: Infinity,
            repeatDelay: 1,
          }}
          className="scanner-beam pointer-events-none absolute top-0 bottom-0 z-10 w-[2.5px]"
        />
      )}

      {/* Dual Text Container */}
      <div className="pointer-events-none relative w-full text-center font-mono-tech text-[13px] sm:text-[14px] font-semibold uppercase leading-none tracking-[0.16em]">
        {/* Base Dim Text */}
        <span className="relative z-[1] text-[#8a8a80]">{label}</span>

        {/* Neon #00f2ff Clip-Path Reveal Layer */}
        <motion.div
          aria-hidden="true"
          animate={
            shouldReduce
              ? { clipPath: "inset(0 0% 0 0)" }
              : {
                  clipPath: [
                    "inset(0 100% 0 0)",
                    "inset(0 80% 0 0)",
                    "inset(0 0% 0 0)",
                    "inset(0 0% 0 80%)",
                    "inset(0 0% 0 100%)",
                  ],
                }
          }
          transition={
            shouldReduce
              ? undefined
              : {
                  duration: 2.5,
                  times: [0, 0.25, 0.5, 0.75, 1],
                  ease: "easeInOut",
                  repeat: Infinity,
                  repeatDelay: 1,
                }
          }
          className="scanner-text-neon absolute inset-0 z-[2] flex items-center justify-center whitespace-nowrap"
        >
          {label}
        </motion.div>
      </div>
    </button>
  );
}

/**
 * 100% Clone of jiro.build "Neon Typing Button" (Retro CRT):
 * - #000000 shell, border #222222, rounded-[28px]
 * - Vignette overlay (z-5) + 4px CRT Scanline overlay (z-10)
 * - Purple #9d5cff border + neon glow on hover
 * - AnimatePresence horizontal slide (x: -30 exit, x: 30 -> 0 enter, 0.4s ease [0.23,1,0.32,1])
 * - 45ms/char React typewriter + blinking 14px x 22px block cursor
 */
export function NeonTypingButton({
  idleLabel = "DAFTAR AKUN",
  hoverLabel = "PROSES REGISTRASI...",
  loadingLabel = "MENDAFTARKAN...",
  loading = false,
  disabled = false,
}: {
  idleLabel?: string;
  hoverLabel?: string;
  loadingLabel?: string;
  loading?: boolean;
  disabled?: boolean;
}) {
  const shouldReduce = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const isActive = hovered || loading;
  const targetText = loading ? loadingLabel : isActive ? hoverLabel : idleLabel;

  const [visibleChars, setVisibleChars] = useState(targetText.length);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const runTypewriter = (text: string) => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (shouldReduce) {
      setVisibleChars(text.length);
      return;
    }
    let count = 0;
    setVisibleChars(0);
    timerRef.current = setInterval(() => {
      count += 1;
      setVisibleChars(count);
      if (count >= text.length && timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }, 45);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const displayText = loading ? loadingLabel : targetText.slice(0, visibleChars);

  return (
    <button
      type="submit"
      disabled={disabled || loading}
      onMouseEnter={() => {
        setHovered(true);
        if (!loading) runTypewriter(hoverLabel);
      }}
      onMouseLeave={() => {
        setHovered(false);
        if (!loading) runTypewriter(idleLabel);
      }}
      onFocus={() => {
        setHovered(true);
        if (!loading) runTypewriter(hoverLabel);
      }}
      onBlur={() => {
        setHovered(false);
        if (!loading) runTypewriter(idleLabel);
      }}
      data-cursor="cta"
      data-cursor-label="DAFTAR →"
      className="crt-button relative flex min-h-[54px] w-full cursor-pointer items-center justify-center overflow-hidden px-4 py-3 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {/* Vignette Layer */}
      <div
        aria-hidden="true"
        className="crt-vignette pointer-events-none absolute inset-0 z-[5]"
      />

      {/* CRT Horizontal Scanlines Layer */}
      <div
        aria-hidden="true"
        className="crt-scanlines pointer-events-none absolute inset-0 z-[10]"
      />

      {/* Text + Animated Typewriter + Blinking Block Cursor */}
      <div className="relative z-[20] flex items-center justify-center overflow-hidden px-2">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={loading ? "loading" : isActive ? "active" : "idle"}
            initial={shouldReduce ? false : { x: 30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={shouldReduce ? undefined : { x: -30, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
            className="flex items-center justify-center"
          >
            <span
              className={`text-center text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.18em] sm:tracking-[0.22em] whitespace-nowrap ${
                isActive ? "crt-text-active" : "crt-text-idle"
              }`}
            >
              {displayText || "\u00A0"}
            </span>
            {isActive && (
              <span
                aria-hidden="true"
                className="crt-block-cursor ml-2 inline-block h-[15px] w-[9px] sm:h-[16px] sm:w-[10px] shrink-0"
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </button>
  );
}
