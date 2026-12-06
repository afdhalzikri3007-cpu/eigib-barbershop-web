"use client";

import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { AlertTriangle, ArrowUpRight, LogOut, ShieldAlert, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

interface LogoutConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  userName?: string | null;
  variant?: "brass" | "fc88";
}

const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/%@*<>";

/**
 * Pop-up Konfirmasi Logout Interaktif & Dinamis:
 * Memadukan referensi:
 * - Jiro `testimonial-sericamask` (frosted glassmorphism + pulsing beacon + ambient glow)
 * - Jiro `pricing-caprix` (animated SVG neon circuit trace + expanding icon-box CTA hover)
 * - Jiro `how-it-works-petalle` (slot-swap button label + diagonal arrow turn)
 * - Utopia Tokyo (chamfered corner brackets + scramble glyph reveal + scanline texture)
 * - Kala / Brass Hands / DG Cinema (1px dashed frame + viewfinder '+' crosshairs + 3D tilt spotlight)
 */
export function LogoutConfirmModal({
  open,
  onClose,
  onConfirm,
  userName,
  variant = "brass",
}: LogoutConfirmModalProps) {
  const shouldReduce = useReducedMotion();
  const mounted = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
  const [confirming, setConfirming] = useState(false);
  const [confirmHover, setConfirmHover] = useState(false);
  const [cancelHover, setCancelHover] = useState(false);
  const [shockwaveKey, setShockwaveKey] = useState(0);
  const [titleText, setTitleText] = useState("AKHIRI SESI?");
  const scrambleTimerRef = useRef<number | null>(null);

  const isAdminTheme = variant === "fc88";
  const accentHex = isAdminTheme ? "#00cf78" : "#ff6200";
  const dangerHex = "#ea301f";

  // 3D Tilt & Pointer Optical Spotlight (Framer MotionValues — zero re-render per mousemove)
  const cardRef = useRef<HTMLDivElement>(null);
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawSpotX = useMotionValue(50);
  const rawSpotY = useMotionValue(35);

  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24 });
  const spotX = useSpring(rawSpotX, { stiffness: 220, damping: 26 });
  const spotY = useSpring(rawSpotY, { stiffness: 220, damping: 26 });
  const spotlightBg = useMotionTemplate`radial-gradient(380px circle at ${spotX}% ${spotY}%, rgba(234, 48, 31, 0.16), transparent 68%)`;

  const triggerScramble = useCallback(
    (target = "AKHIRI SESI?") => {
      if (shouldReduce) {
        setTitleText(target);
        return;
      }
      if (scrambleTimerRef.current) {
        window.clearInterval(scrambleTimerRef.current);
      }
      let frame = 0;
      const totalFrames = target.length * 2;
      scrambleTimerRef.current = window.setInterval(() => {
        frame += 1;
        const resolved = Math.floor(frame / 2);
        const scrambled = target
          .split("")
          .map((ch, idx) => {
            if (ch === " " || ch === "?") return ch;
            if (idx < resolved) return ch;
            return SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
          })
          .join("");
        setTitleText(scrambled);
        if (frame >= totalFrames && scrambleTimerRef.current) {
          window.clearInterval(scrambleTimerRef.current);
          scrambleTimerRef.current = null;
          setTitleText(target);
        }
      }, 34);
    },
    [shouldReduce]
  );

  useEffect(() => {
    return () => {
      if (scrambleTimerRef.current) {
        window.clearInterval(scrambleTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!open) {
      const resetTimer = window.setTimeout(() => {
        setConfirming(false);
        setConfirmHover(false);
        setCancelHover(false);
      }, 0);
      return () => window.clearTimeout(resetTimer);
    }

    const scrambleStart = window.setTimeout(() => {
      triggerScramble("AKHIRI SESI?");
    }, 0);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !confirming) {
        onClose();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);

    return () => {
      window.clearTimeout(scrambleStart);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, confirming, onClose, triggerScramble]);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (shouldReduce || e.pointerType !== "mouse" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawRotateY.set((px - 0.5) * 6);
    rawRotateX.set((0.5 - py) * 5.5);
    rawSpotX.set(px * 100);
    rawSpotY.set(py * 100);
  }

  function handlePointerLeave() {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawSpotX.set(50);
    rawSpotY.set(35);
  }

  async function handleConfirmClick() {
    if (confirming) return;
    setShockwaveKey((k) => k + 1);
    setConfirming(true);
    try {
      await onConfirm();
    } finally {
      setConfirming(false);
    }
  }

  if (!mounted || typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[9200] flex min-h-dvh items-center justify-center overflow-y-auto p-4 sm:p-6"
        >
          {/* Backdrop Frosted Obsidian + Carbon Grid + CRT Scanline */}
          <motion.div
            aria-hidden="true"
            onClick={() => {
              if (!confirming) onClose();
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#09080a]/82 backdrop-blur-xl"
          >
            <div className="bh-carbon-bg absolute inset-0 opacity-65" />
            <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-30" />
          </motion.div>

          {/* 3D Perspective Stage */}
          <div style={{ perspective: 1100 }} className="relative z-10 w-full max-w-[470px]">
            <motion.div
              ref={cardRef}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              initial={
                shouldReduce
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.92, y: 24, rotateX: 8 }
              }
              animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
              exit={
                shouldReduce
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.94, y: 16, rotateX: -6 }
              }
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              style={
                shouldReduce
                  ? undefined
                  : { rotateX, rotateY, transformStyle: "preserve-3d" }
              }
              className="viewfinder-hover group/modal relative max-h-[92dvh] overflow-y-auto border border-dashed border-[#767676]/80 bg-[#0d0d0f]/95 shadow-[0_36px_90px_-18px_rgba(234,48,31,0.34)] transition-colors duration-200 hover:border-[#ffffe3]/50"
            >
              {/* Viewfinder Crosshairs ('+') di 4 sudut */}
              <span
                aria-hidden="true"
                className="vf-corner pointer-events-none absolute top-1.5 left-2 z-30 font-mono-tech text-xs text-[#ffffe3]/45 transition-[color,transform] duration-200"
              >
                +
              </span>
              <span
                aria-hidden="true"
                className="vf-corner pointer-events-none absolute top-1.5 right-2 z-30 font-mono-tech text-xs text-[#ffffe3]/45 transition-[color,transform] duration-200"
              >
                +
              </span>
              <span
                aria-hidden="true"
                className="vf-corner pointer-events-none absolute bottom-1.5 left-2 z-30 font-mono-tech text-xs text-[#ffffe3]/45 transition-[color,transform] duration-200"
              >
                +
              </span>
              <span
                aria-hidden="true"
                className="vf-corner pointer-events-none absolute bottom-1.5 right-2 z-30 font-mono-tech text-xs text-[#ffffe3]/45 transition-[color,transform] duration-200"
              >
                +
              </span>

              {/* Dynamic Pointer Optical Spotlight */}
              {!shouldReduce && (
                <motion.div
                  aria-hidden="true"
                  style={{ background: spotlightBg }}
                  className="pointer-events-none absolute inset-0 z-0"
                />
              )}

              {/* Shockwave Expanding Ring when Confirming */}
              <AnimatePresence>
                {shockwaveKey > 0 && confirming && !shouldReduce && (
                  <motion.div
                    key={shockwaveKey}
                    aria-hidden="true"
                    initial={{ opacity: 0.9, scale: 0.4 }}
                    animate={{ opacity: 0, scale: 2.1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute inset-6 z-30 border-2 border-[#ea301f]"
                  />
                )}
              </AnimatePresence>

              {/* Top Animated SVG Circuit Signal Trace (Caprix Inspired) */}
              <div className="relative h-6 w-full overflow-hidden border-b border-dashed border-[#767676]/45 bg-[#121215]">
                <svg
                  viewBox="0 0 470 24"
                  className="h-full w-full"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M0 12 H155 L168 5 H302 L315 12 H470"
                    stroke="rgba(255,255,227,0.12)"
                    strokeWidth="1.2"
                  />
                  {!shouldReduce && (
                    <motion.path
                      d="M0 12 H155 L168 5 H302 L315 12 H470"
                      stroke={dangerHex}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeDasharray="60 420"
                      animate={{ strokeDashoffset: [480, -100] }}
                      transition={{ duration: 2.8, repeat: Infinity, ease: [0.4, 0, 0.2, 1] }}
                    />
                  )}
                </svg>

                {/* HUD Status Badge on Top Circuit */}
                <div className="absolute inset-0 flex items-center justify-between px-4 font-mono-tech text-[10px] uppercase tracking-[0.18em]">
                  <span className="inline-flex items-center gap-2 text-[#c4c9cd]">
                    <span
                      style={{ backgroundColor: dangerHex }}
                      className="ew-live-dot h-1.5 w-1.5 rounded-full shadow-[0_0_8px_#ea301f]"
                    />
                    AUTH // TERMINATE_SESSION
                  </span>
                  <span style={{ color: accentHex }} className="hidden sm:inline">
                    {isAdminTheme ? "OWNER_PORTAL" : "EIGIB_SESSION"}
                  </span>
                </div>
              </div>

              {/* Modal Body */}
              <div className="relative z-10 p-6 sm:p-7">
                {/* Close Button (Top Right, Min 44x44 Touch Target) */}
                <motion.button
                  type="button"
                  disabled={confirming}
                  onClick={onClose}
                  whileHover={shouldReduce ? undefined : { rotate: 90, scale: 1.06 }}
                  whileTap={shouldReduce ? undefined : { scale: 0.9 }}
                  transition={{ type: "spring", stiffness: 400, damping: 24 }}
                  aria-label="Tutup konfirmasi keluar"
                  data-cursor="cta"
                  data-cursor-label="TUTUP"
                  className="absolute top-4 right-4 flex h-11 w-11 items-center justify-center border border-[#767676]/45 bg-[#141416] text-[#c4c9cd] transition-colors hover:border-[#ea301f] hover:bg-[#ea301f] hover:text-[#ffffe3] disabled:opacity-40"
                >
                  <X className="h-4 w-4" />
                </motion.button>

                {/* Interactive Animated Shield / Disengage Beacon */}
                <div className="flex items-start gap-4 pr-12">
                  <motion.div
                    whileHover={
                      shouldReduce
                        ? undefined
                        : { rotate: [0, -8, 8, 0], scale: 1.08 }
                    }
                    transition={{ duration: 0.4 }}
                    className="relative flex h-14 w-14 shrink-0 items-center justify-center border border-[#ea301f]/60 bg-[#ea301f]/12 text-[#ea301f]"
                  >
                    {/* Utopia Corner L-Brackets */}
                    <span className="absolute -top-0.5 -left-0.5 h-2 w-2 border-t-2 border-l-2 border-[#ea301f]" />
                    <span className="absolute -top-0.5 -right-0.5 h-2 w-2 border-t-2 border-r-2 border-[#ea301f]" />
                    <span className="absolute -bottom-0.5 -left-0.5 h-2 w-2 border-b-2 border-l-2 border-[#ea301f]" />
                    <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 border-b-2 border-r-2 border-[#ea301f]" />

                    {confirming ? (
                      <ShieldAlert className="h-6 w-6 animate-pulse text-[#ffffe3]" />
                    ) : (
                      <LogOut className="h-6 w-6" />
                    )}
                  </motion.div>

                  <div>
                    <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#ea301f]">
                      [ KONFIRMASI KELUAR ]
                    </p>
                    <h2
                      id="logout-modal-title"
                      onMouseEnter={() => triggerScramble("AKHIRI SESI?")}
                      className="relative mt-1 cursor-default font-display text-3xl sm:text-[34px] font-bold uppercase leading-[0.98] tracking-[-0.03em] text-[#ffffe3]"
                    >
                      <span className="relative z-10">{titleText}</span>
                      {!shouldReduce && (
                        <span
                          aria-hidden="true"
                          className="eigib-glitch-layer-1 pointer-events-none absolute inset-0"
                        >
                          {titleText}
                        </span>
                      )}
                    </h2>
                  </div>
                </div>

                {/* Telemetry Status Box */}
                <div className="mt-5 border border-dashed border-[#767676]/55 bg-[#09080a]/90 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#767676]/30 pb-2.5 font-mono-tech text-[11px] uppercase">
                    <span className="text-[#a3a3a3]">AKUN AKTIF</span>
                    <span style={{ color: accentHex }} className="font-semibold">
                      {userName ? userName.toUpperCase() : isAdminTheme ? "OWNER / KHIBRAN" : "PELANGGAN"}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#c4c9cd]">
                    {isAdminTheme
                      ? "Sesi dashboard Owner akan diputuskan. Anda perlu masuk kembali untuk mengelola antrean, layanan, atau laporan studio."
                      : "Anda akan keluar dari akun Eigib Barbershop. Token reservasi dan jadwal Anda tetap tersimpan aman di sistem."}
                  </p>
                  <div className="mt-3 flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#767676]">
                    <AlertTriangle className="h-3.5 w-3.5 text-[#ff6200]" />
                    <span>TEKAN ESC ATAU BATAL UNTUK TETAP DI HALAMAN INI</span>
                  </div>
                </div>

                {/* Confirming Scanner Progress Bar */}
                <AnimatePresence>
                  {confirming && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 overflow-hidden"
                    >
                      <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#ea301f]">
                        <span>MEMUTUSKAN TOKEN OTENTIKASI...</span>
                        <span>DISCONNECTING</span>
                      </div>
                      <div className="relative mt-1.5 h-1.5 w-full overflow-hidden bg-[#1a1a1d]">
                        <motion.div
                          initial={{ x: "-100%" }}
                          animate={{ x: "100%" }}
                          transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
                          className="h-full w-1/2 bg-gradient-to-r from-transparent via-[#ea301f] to-[#ff6200]"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Interactive Action Buttons Row (Min 48px Height for Android) */}
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Cancel Button — Brass Diagonal Stripe + Bracket Reveal + Slot Roll */}
                  <motion.button
                    type="button"
                    disabled={confirming}
                    onClick={onClose}
                    onMouseEnter={() => setCancelHover(true)}
                    onMouseLeave={() => setCancelHover(false)}
                    whileTap={shouldReduce ? undefined : { scale: 0.96 }}
                    data-cursor="cta"
                    data-cursor-label="BATAL"
                    className="bh-diag-hover relative flex min-h-[50px] items-center justify-center overflow-hidden border border-[#767676]/70 bg-[#121215] px-4 font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[#dfdfdf] transition-colors disabled:opacity-40"
                  >
                    {/* Animated Slot-Swap Text */}
                    <span className="relative inline-flex items-center gap-1.5 overflow-hidden leading-none">
                      <span
                        className={`text-[11px] transition-opacity duration-150 ${
                          cancelHover ? "opacity-100" : "opacity-0"
                        }`}
                        style={{ color: accentHex }}
                      >
                        [
                      </span>
                      <span className="relative block overflow-hidden py-0.5">
                        <span
                          className={`block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                            cancelHover ? "-translate-y-full" : "translate-y-0"
                          }`}
                        >
                          TETAP MASUK
                        </span>
                        <span
                          aria-hidden="true"
                          className={`absolute inset-x-0 top-full block text-[#ffffe3] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                            cancelHover ? "-translate-y-full" : "translate-y-0"
                          }`}
                        >
                          KEMBALI AMAN
                        </span>
                      </span>
                      <span
                        className={`text-[11px] transition-opacity duration-150 ${
                          cancelHover ? "opacity-100" : "opacity-0"
                        }`}
                        style={{ color: accentHex }}
                      >
                        ]
                      </span>
                    </span>
                  </motion.button>

                  {/* Danger Logout Button — Jiro Caprix Expanding Icon-Box + Petalle Arrow Turn + Scanner Beam */}
                  <motion.button
                    type="button"
                    disabled={confirming}
                    onClick={handleConfirmClick}
                    onMouseEnter={() => {
                      setConfirmHover(true);
                      triggerScramble("AKHIRI SESI?");
                    }}
                    onMouseLeave={() => setConfirmHover(false)}
                    whileTap={shouldReduce ? undefined : { scale: 0.96 }}
                    data-cursor="cta"
                    data-cursor-label="KELUAR ↗"
                    className="relative flex min-h-[50px] items-center justify-between overflow-hidden border border-[#ea301f] bg-[#160b0a] p-1 font-mono-tech text-xs font-bold uppercase tracking-[0.12em] text-[#ffffe3] shadow-[0_0_24px_rgba(234,48,31,0.2)] transition-shadow hover:shadow-[0_0_32px_rgba(234,48,31,0.45)] disabled:opacity-60"
                  >
                    {/* Caprix Expanding Crimson Fill Layer */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-1 bottom-1 left-1 z-0 bg-[#ea301f] transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
                        confirmHover || confirming
                          ? "w-[calc(100%-8px)]"
                          : "w-[40px]"
                      }`}
                    />

                    {/* Subtle Optical Scanner Sweep on Hover */}
                    {confirmHover && !confirming && !shouldReduce && (
                      <motion.span
                        aria-hidden="true"
                        initial={{ left: "-10%" }}
                        animate={{ left: "110%" }}
                        transition={{ duration: 0.85, ease: "easeInOut" }}
                        className="pointer-events-none absolute inset-y-0 z-10 w-6 bg-gradient-to-r from-transparent via-[#ffffe3]/35 to-transparent"
                      />
                    )}

                    {/* Left Icon Inside Expanding Box */}
                    <span className="relative z-10 flex h-[40px] w-[40px] shrink-0 items-center justify-center text-[#09080a]">
                      <LogOut
                        className={`h-4 w-4 transition-all duration-300 ${
                          confirmHover || confirming
                            ? "translate-x-0.5 text-[#ffffe3]"
                            : "text-[#09080a]"
                        }`}
                      />
                    </span>

                    {/* Petalle Dual-Layer Slot-Swap Text */}
                    <span className="relative z-10 flex-1 overflow-hidden text-center leading-none">
                      <span
                        className={`block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          confirmHover && !confirming ? "-translate-y-full" : "translate-y-0"
                        }`}
                      >
                        {confirming ? "KELUAR..." : "YA, KELUAR"}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 top-full block text-[#ffffe3] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          confirmHover && !confirming ? "-translate-y-full" : "translate-y-0"
                        }`}
                      >
                        PUTUSKAN SESI
                      </span>
                    </span>

                    {/* Right Arrow Turning Diagonal (Petalle) */}
                    <span className="relative z-10 flex h-[40px] w-[34px] shrink-0 items-center justify-center">
                      <ArrowUpRight
                        className={`h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          confirmHover
                            ? "translate-x-0.5 -translate-y-0.5 rotate-0 text-[#ffffe3]"
                            : "rotate-45 text-[#ea301f]"
                        }`}
                      />
                    </span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
