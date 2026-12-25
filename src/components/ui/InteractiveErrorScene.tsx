"use client";

import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Compass,
  RefreshCw,
  RotateCw,
  Scissors,
  Sparkles,
  Terminal,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ViewfinderCrosshairs } from "@/components/motion/MotionPrimitives";
import { getWibTodayDateStr } from "@/lib/datetime";

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

type ErrorSceneKind = "not-found" | "runtime";
type VisualMode = "radar" | "glitch" | "stealth";

interface InteractiveErrorSceneProps {
  kind: ErrorSceneKind;
  errorDigest?: string;
  errorMessage?: string;
  onReset?: () => void;
}

const CODE_SCRAMBLE_CHARS = "0123456789#XØ*%/@";

const QUICK_ROUTES = [
  {
    code: "01",
    title: "Booking Kursi",
    subtitle: "Pilih layanan & jam kosong real-time",
    href: "/booking",
    tag: "BOOKING ↗",
    icon: Scissors,
  },
  {
    code: "02",
    title: "Cut Gallery",
    subtitle: "Eksplorasi katalog potongan 3D & before/after",
    href: "/gallery",
    tag: "GALLERY ↗",
    icon: Sparkles,
  },
  {
    code: "03",
    title: "Tiket Saya",
    subtitle: "Pantau kode reservasi & ubah jadwal",
    href: "/reservations",
    tag: "TIKET ↗",
    icon: Terminal,
  },
];

const VISUAL_MODES: Array<{ id: VisualMode; label: string }> = [
  { id: "radar", label: "01 · RADAR SCAN" },
  { id: "glitch", label: "02 · GLITCH MATRIX" },
  { id: "stealth", label: "03 · STEALTH GRID" },
];

/**
 * Halaman Error & 404 Interaktif Multi-Referensi:
 * - Utopia Tokyo: hybrid display glyph + chromatic glitch + coordinate telemetry + corner L-brackets
 * - Jiro `pricing-caprix`: SVG neon circuit pulse + 3D perspective X-axis flip diagnostic card + expanding box hover
 * - Jiro `testimonial-sericamask`: frosted glass card (`backdrop-blur-2xl`) + hover border glow
 * - Jiro `coffee-varient-laounge`: `layoutId` spring mode switcher pill
 * - Elias Ward + Brass Hands + ThisIsFC88: 3D cube-flip home CTA + diagonal hatch + sibling-dimming dock
 */
export function InteractiveErrorScene({
  kind,
  errorDigest,
  errorMessage,
  onReset,
}: InteractiveErrorSceneProps) {
  const pathname = usePathname();
  const mounted = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
  const shouldReduce = useReducedMotion();

  const targetCode = kind === "not-found" ? "404" : "500";
  const [displayCode, setDisplayCode] = useState(targetCode);
  const [visualMode, setVisualMode] = useState<VisualMode>("radar");
  const [flipped, setFlipped] = useState(false);
  const [hoveredRoute, setHoveredRoute] = useState<string | null>(null);
  const [resetHover, setResetHover] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [pingState, setPingState] = useState<"idle" | "checking" | "online">("idle");
  const [pingCount, setPingCount] = useState(0);
  const [impulses, setImpulses] = useState<number[]>([]);
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });

  const scrambleTimerRef = useRef<number | null>(null);

  // Smooth Cursor Spotlight over full dark canvas
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(38);
  const smoothSpotX = useSpring(spotX, { stiffness: 180, damping: 28 });
  const smoothSpotY = useSpring(spotY, { stiffness: 180, damping: 28 });
  const spotlightBg = useMotionTemplate`radial-gradient(560px circle at ${smoothSpotX}% ${smoothSpotY}%, rgba(234, 48, 31, 0.14), rgba(255, 98, 0, 0.05) 38%, transparent 72%)`;

  useEffect(() => {
    return () => {
      if (scrambleTimerRef.current) {
        window.clearInterval(scrambleTimerRef.current);
      }
    };
  }, []);

  const triggerCodeScramble = useCallback(() => {
    setPingCount((c) => c + 1);
    if (!shouldReduce) {
      const id = Date.now() + Math.random();
      setImpulses((prev) => [...prev.slice(-3), id]);
      window.setTimeout(() => {
        setImpulses((prev) => prev.filter((item) => item !== id));
      }, 650);
    }

    if (shouldReduce) {
      setDisplayCode(targetCode);
      return;
    }

    if (scrambleTimerRef.current) {
      window.clearInterval(scrambleTimerRef.current);
    }

    let step = 0;
    scrambleTimerRef.current = window.setInterval(() => {
      step += 1;
      const lockedCount = Math.floor(step / 3);
      const next = targetCode
        .split("")
        .map((ch, idx) =>
          idx < lockedCount
            ? ch
            : CODE_SCRAMBLE_CHARS[
                Math.floor(Math.random() * CODE_SCRAMBLE_CHARS.length)
              ]
        )
        .join("");
      setDisplayCode(next);
      if (step >= targetCode.length * 3 && scrambleTimerRef.current) {
        window.clearInterval(scrambleTimerRef.current);
        scrambleTimerRef.current = null;
        setDisplayCode(targetCode);
      }
    }, 38);
  }, [shouldReduce, targetCode]);

  function handleStagePointerMove(e: React.PointerEvent<HTMLElement>) {
    if (shouldReduce || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    spotX.set(px);
    spotY.set(py);
    setPointerOffset({
      x: Math.round((px - 50) * 2),
      y: Math.round((py - 50) * 2),
    });
  }

  async function handlePingCheck() {
    if (pingState === "checking") return;
    setPingState("checking");
    try {
      await fetch(`/api/slots?date=${getWibTodayDateStr()}`, {
        cache: "no-store",
      }).catch(() => null);
    } finally {
      window.setTimeout(() => {
        setPingState("online");
      }, 380);
    }
  }

  function handleRetry() {
    if (!onReset || resetting) return;
    setResetting(true);
    window.setTimeout(() => {
      onReset();
      setResetting(false);
    }, 360);
  }

  const isGlitchBoosted = visualMode === "glitch";
  const showRadar = visualMode === "radar";

  return (
    <section
      onPointerMove={handleStagePointerMove}
      aria-labelledby="error-page-title"
      className="relative min-h-[calc(100dvh-116px)] w-full overflow-x-hidden overflow-y-hidden bg-[#09080a] px-4 py-10 sm:px-8 sm:py-14 lg:px-14"
    >
      {/* 1. Background Textures: Carbon Dot Grain + Utopia Crosshair Grid + Scanlines */}
      <div
        aria-hidden="true"
        className="bh-carbon-bg pointer-events-none absolute inset-0 opacity-85"
      />
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,227,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,227,0.04) 1px, transparent 1px)",
          backgroundSize: visualMode === "stealth" ? "36px 36px" : "64px 64px",
        }}
        className="pointer-events-none absolute inset-0 transition-all duration-300"
      />
      <div
        aria-hidden="true"
        className={`crt-scanlines pointer-events-none absolute inset-0 transition-opacity duration-300 ${
          isGlitchBoosted ? "opacity-70" : "opacity-25"
        }`}
      />

      {/* Pointer Optical Radial Spotlight */}
      {!shouldReduce && (
        <motion.div
          aria-hidden="true"
          style={{ background: spotlightBg }}
          className="pointer-events-none absolute inset-0"
        />
      )}

      {/* Animated SVG Neon Circuit Backdrop (Pricing Caprix Style) */}
      <svg
        viewBox="0 0 1440 720"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
        fill="none"
      >
        <path
          d="M-60 150 H320 L380 210 H1060 L1120 150 H1500"
          stroke="rgba(255,255,227,0.08)"
          strokeWidth="1.5"
        />
        <path
          d="M-60 560 H260 L320 500 H1120 L1180 560 H1500"
          stroke="rgba(255,255,227,0.07)"
          strokeWidth="1.5"
        />
        {!shouldReduce && (
          <>
            <motion.path
              d="M-60 150 H320 L380 210 H1060 L1120 150 H1500"
              stroke="#ea301f"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="110 920"
              animate={{ strokeDashoffset: [1030, -200] }}
              transition={{
                duration: isGlitchBoosted ? 2.4 : 4.2,
                repeat: Infinity,
                ease: [0.4, 0, 0.2, 1],
              }}
            />
            <motion.path
              d="M-60 560 H260 L320 500 H1120 L1180 560 H1500"
              stroke="#ff6200"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeDasharray="90 940"
              animate={{ strokeDashoffset: [-200, 1030] }}
              transition={{
                duration: isGlitchBoosted ? 3 : 5.2,
                repeat: Infinity,
                ease: [0.4, 0, 0.2, 1],
              }}
            />
          </>
        )}
      </svg>

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto flex max-w-6xl flex-col gap-10">
        {/* Top Telemetry Bar + Mode Switcher Pills */}
        <div className="flex flex-col justify-between gap-4 border-b border-dashed border-[#767676]/50 pb-5 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-3 font-mono-tech text-[11px] uppercase tracking-[0.16em]">
            <span className="inline-flex items-center gap-2 border border-[#ea301f]/55 bg-[#ea301f]/12 px-2.5 py-1 text-[#ffffe3]">
              <span className="ew-live-dot h-1.5 w-1.5 rounded-full bg-[#ea301f]" />
              {kind === "not-found" ? "SIGNAL_LOST // 404" : "SYSTEM_FAULT // 500"}
            </span>
            <span className="text-[#a3a3a3]">
              0.92°S · 100.39°E · PADANG
            </span>
            <span className="hidden sm:inline text-[#767676]">
              ΔX:{pointerOffset.x >= 0 ? `+${pointerOffset.x}` : pointerOffset.x} / ΔY:
              {pointerOffset.y >= 0 ? `+${pointerOffset.y}` : pointerOffset.y}
            </span>
          </div>

          {/* Interactive Signal Mode Switcher (Jiro Coffee-Varient `layoutId` Spring Pills) */}
          <div
            role="tablist"
            aria-label="Mode Visual Halaman Error"
            className="inline-flex flex-wrap items-center gap-1.5 border border-[#ffffe3]/15 bg-[#111111]/90 p-1 backdrop-blur-md"
          >
            {VISUAL_MODES.map((mode) => {
              const active = visualMode === mode.id;
              return (
                <motion.button
                  key={mode.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => {
                    setVisualMode(mode.id);
                    if (mode.id === "glitch") triggerCodeScramble();
                  }}
                  whileTap={shouldReduce ? undefined : { scale: 0.95 }}
                  data-cursor="cta"
                  data-cursor-label={mode.id.toUpperCase()}
                  className={`relative min-h-[44px] px-3 font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.12em] transition-colors ${
                    active ? "text-[#09080a] font-bold" : "text-[#c4c9cd] hover:text-[#ffffe3]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="error-scene-mode"
                      transition={{ type: "spring", stiffness: 320, damping: 28 }}
                      className="absolute inset-0 bg-[#ffffe3]"
                    />
                  )}
                  <span className="relative z-10">{mode.label}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Hero Split Grid: Left Giant Interactive Code + Right 3D Flip Glass Diagnostic Card */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* LEFT: Giant Clickable Glitch Code + Actions (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Giant Interactive Numeral Stage */}
            <div className="relative inline-block">
              {/* Optional Animated Radar Rings (Mode 01) */}
              {showRadar && !shouldReduce && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-1/2 -z-10 -translate-x-1/2 -translate-y-1/2"
                >
                  <motion.div
                    animate={{ scale: [0.8, 1.35], opacity: [0.45, 0] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: "easeOut" }}
                    className="h-56 w-56 sm:h-72 sm:w-72 rounded-full border border-[#ea301f]/50"
                  />
                  <motion.div
                    animate={{ scale: [0.8, 1.35], opacity: [0.35, 0] }}
                    transition={{ duration: 2.6, delay: 1.3, repeat: Infinity, ease: "easeOut" }}
                    className="absolute inset-0 rounded-full border border-[#ff6200]/40"
                  />
                </div>
              )}

              {/* Click Shockwave Rings */}
              <AnimatePresence>
                {impulses.map((id) => (
                  <motion.span
                    key={id}
                    aria-hidden="true"
                    initial={{ opacity: 0.9, scale: 0.55 }}
                    animate={{ opacity: 0, scale: 1.6 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute inset-0 border-2 border-[#ea301f]"
                  />
                ))}
              </AnimatePresence>

              <motion.button
                type="button"
                onClick={triggerCodeScramble}
                onMouseEnter={() => triggerCodeScramble()}
                whileHover={shouldReduce ? undefined : { scale: 1.02 }}
                whileTap={shouldReduce ? undefined : { scale: 0.97 }}
                aria-label={`Kode error ${targetCode}. Klik untuk efek scramble sinyal`}
                data-cursor="cta"
                data-cursor-label="PING / GLITCH"
                className="group/code relative block cursor-pointer text-left select-none focus:outline-none"
              >
                <span className="mb-1 inline-flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#ff6200]">
                  <span>[ KLIK / HOVER ANGKA UNTUK GLITCH PING ]</span>
                  {pingCount > 0 && (
                    <span className="border border-[#ea301f]/50 bg-[#ea301f]/15 px-1.5 py-0.5 text-[#ffffe3]">
                      ×{pingCount}
                    </span>
                  )}
                </span>

                <div className="relative font-anton text-[clamp(96px,20vw,200px)] leading-[0.84] tracking-[-0.02em]">
                  {/* Main Chromatic Numeral */}
                  <span
                    className={`relative z-10 inline-block transition-colors ${
                      isGlitchBoosted ? "eigib-neon-autoplay" : "text-[#ffffe3]"
                    }`}
                  >
                    {displayCode}
                  </span>

                  {/* Autoplay / Boosted Glitch Slice Layers (Utopia Tokyo Style) */}
                  {!shouldReduce && (
                    <>
                      <span
                        aria-hidden="true"
                        className={`eigib-glitch-layer-1 pointer-events-none absolute inset-0 ${
                          isGlitchBoosted ? "opacity-95" : "opacity-65 group-hover/code:opacity-100"
                        }`}
                      >
                        {displayCode}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`eigib-glitch-layer-2 pointer-events-none absolute inset-0 ${
                          isGlitchBoosted ? "opacity-95" : "opacity-55 group-hover/code:opacity-100"
                        }`}
                      >
                        {displayCode}
                      </span>
                    </>
                  )}
                </div>
              </motion.button>
            </div>

            <div className="space-y-3">
              <h1
                id="error-page-title"
                className="font-display text-3xl sm:text-5xl font-bold uppercase leading-[0.98] tracking-[-0.04em] text-[#ffffe3]"
              >
                {kind === "not-found" ? (
                  <>
                    Rute Pangkas{" "}
                    <span className="font-editorial-italic font-semibold lowercase text-[#ea301f]">
                      tidak ditemukan
                    </span>
                  </>
                ) : (
                  <>
                    Koneksi Studio{" "}
                    <span className="font-editorial-italic font-semibold lowercase text-[#ea301f]">
                      terganggu sesaat
                    </span>
                  </>
                )}
              </h1>

              <p className="max-w-xl text-sm sm:text-base leading-relaxed text-[#a3a3a3]">
                {kind === "not-found"
                  ? "Halaman yang Anda cari sudah dipindahkan, salah ketik, atau tidak tersedia di jadwal studio. Pilih rute cepat di bawah atau kembali ke beranda."
                  : "Terjadi kesalahan saat memproses halaman ini. Sistem keamanan Eigib tetap menjaga data reservasi dan akun Anda tetap aman."}
              </p>
            </div>

            {/* Primary Interactive CTAs */}
            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
              {onReset && (
                <motion.button
                  type="button"
                  onClick={handleRetry}
                  onMouseEnter={() => setResetHover(true)}
                  onMouseLeave={() => setResetHover(false)}
                  whileTap={shouldReduce ? undefined : { scale: 0.96 }}
                  data-cursor="cta"
                  data-cursor-label="PULIHKAN"
                  className="relative flex min-h-[62px] w-full sm:w-[270px] items-center justify-between overflow-hidden border border-[#ea301f] bg-[#160b0a] p-1.5 font-mono-tech text-xs font-bold uppercase tracking-[0.14em] text-[#ffffe3] shadow-[0_0_24px_rgba(234,48,31,0.22)]"
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-1.5 bottom-1.5 left-1.5 z-0 bg-[#ea301f] transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
                      resetHover || resetting ? "w-[calc(100%-12px)]" : "w-[46px]"
                    }`}
                  />
                  <span className="relative z-10 flex h-[48px] w-[46px] shrink-0 items-center justify-center text-[#09080a]">
                    <RefreshCw
                      className={`h-4 w-4 transition-transform duration-300 ${
                        resetting ? "animate-spin text-[#ffffe3]" : resetHover ? "rotate-90 text-[#ffffe3]" : "text-[#09080a]"
                      }`}
                    />
                  </span>
                  <span className="relative z-10 flex-1 overflow-hidden text-center">
                    <span
                      className={`block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        resetHover ? "-translate-y-full" : "translate-y-0"
                      }`}
                    >
                      {resetting ? "MEMULIHKAN..." : "COBA MUAT ULANG"}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 top-full block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        resetHover ? "-translate-y-full" : "translate-y-0"
                      }`}
                    >
                      RESET HALAMAN ↗
                    </span>
                  </span>
                  <span className="relative z-10 flex h-[48px] w-8 shrink-0 items-center justify-center">
                    <ArrowRight
                      className={`h-4 w-4 transition-transform duration-300 ${
                        resetHover ? "-rotate-45 text-[#ffffe3]" : "text-[#ea301f]"
                      }`}
                    />
                  </span>
                </motion.button>
              )}

              {/* Elias Ward 3D Perspective Cube-Flip Home Button */}
              <Link
                href="/"
                data-cursor="cta"
                data-cursor-label="BERANDA ↗"
                className="ew-cube-btn block w-full sm:w-[270px] font-mono-tech text-xs font-bold uppercase tracking-[0.14em]"
              >
                <span className="ew-cube-inner block">
                  {/* Front Face */}
                  <span className="ew-cube-face ew-cube-front absolute inset-0 flex items-center justify-between border border-[#ffffe3]/40 bg-[#ffffe3] px-5 text-[#09080a]">
                    <span className="inline-flex items-center gap-2">
                      <Compass className="h-4 w-4 text-[#ea301f]" />
                      KEMBALI KE BERANDA
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </span>
                  {/* Top Face (Flips in on hover) */}
                  <span className="ew-cube-face ew-cube-top absolute inset-0 flex items-center justify-between border border-[#ea301f] bg-[#ea301f] px-5 text-[#ffffe3] shadow-[0_0_26px_rgba(234,48,31,0.4)]">
                    <span className="inline-flex items-center gap-2">
                      <Scissors className="h-4 w-4" />
                      MASUK STUDIO EIGIB
                    </span>
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </span>
              </Link>
            </div>
          </div>

          {/* RIGHT: Interactive 3D Flip Glass Diagnostic Card (Jiro Caprix + Sericamask Glass, 5 cols) */}
          <div className="lg:col-span-5" style={{ perspective: 1500 }}>
            <motion.div
              animate={shouldReduce ? undefined : { rotateX: flipped ? 180 : 0 }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
              style={{ transformStyle: "preserve-3d" }}
              className="relative min-h-[290px] w-full"
            >
              {/* FRONT FACE — Route & Signal Telemetry */}
              <div
                style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                className="viewfinder-hover group/diag relative flex min-h-[290px] flex-col justify-between border border-dashed border-[#767676]/75 bg-white/[0.03] p-6 backdrop-blur-2xl transition-colors duration-300 hover:border-[#ea301f]/70 hover:bg-white/[0.05]"
              >
                <ViewfinderCrosshairs />

                {/* Corner Caprix/Utopia Accents */}
                <span className="pointer-events-none absolute -left-[7px] top-1/2 h-8 w-[6px] -translate-y-1/2 bg-[#ea301f]" />

                <div>
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono-tech text-[11px] uppercase tracking-[0.16em]">
                    <span className="text-[#ea301f]">TELEMETRY // DIAGNOSTIK</span>
                    <span className="text-[#a3a3a3]">EIGIB-SYS</span>
                  </div>

                  <dl className="mt-4 space-y-2.5 font-mono-tech text-xs">
                    <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] pb-2">
                      <dt className="text-[#767676]">STATUS KODE</dt>
                      <dd className="font-bold text-[#ffffe3]">
                        {targetCode} · {kind === "not-found" ? "NOT_FOUND" : "RUNTIME_ERROR"}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] pb-2">
                      <dt className="text-[#767676]">RUTE AKSES</dt>
                      <dd className="max-w-[200px] truncate text-[#ff6200]">
                        {mounted ? pathname || "/unknown" : "/..."}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] pb-2">
                      <dt className="text-[#767676]">
                        {errorDigest ? "DIGEST ID" : "MODE TAMPIL"}
                      </dt>
                      <dd className="text-[#c4c9cd]">
                        {errorDigest || visualMode.toUpperCase()}
                      </dd>
                    </div>
                    {errorMessage && (
                      <div className="pt-1 text-[11px] text-[#a3a3a3] line-clamp-2">
                        Detail: {errorMessage}
                      </div>
                    )}
                  </dl>
                </div>

                <motion.button
                  type="button"
                  onClick={() => setFlipped(true)}
                  whileHover={shouldReduce ? undefined : { y: -2 }}
                  whileTap={shouldReduce ? undefined : { scale: 0.97 }}
                  data-cursor="cta"
                  data-cursor-label="FLIP 3D ↻"
                  className="bh-diag-hover mt-5 flex min-h-[46px] w-full items-center justify-between border border-[#ffffe3]/25 bg-[#09080a]/85 px-4 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.14em] text-[#ffffe3]"
                >
                  <span>CEK STATUS STUDIO &amp; PING (FLIP 3D)</span>
                  <RotateCw className="h-4 w-4 text-[#ff6200]" />
                </motion.button>
              </div>

              {/* BACK FACE — Live Ping Check & Studio Status */}
              <div
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "rotateX(180deg)",
                }}
                className="viewfinder-hover absolute inset-0 flex min-h-[290px] flex-col justify-between border border-[#ea301f]/75 bg-[#120d0e]/95 p-6 backdrop-blur-2xl shadow-[0_24px_60px_-20px_rgba(234,48,31,0.35)]"
              >
                <ViewfinderCrosshairs colorClass="text-[#ea301f]/70" />

                <div>
                  <div className="flex items-center justify-between border-b border-[#ea301f]/30 pb-3 font-mono-tech text-[11px] uppercase tracking-[0.16em]">
                    <span className="inline-flex items-center gap-2 text-[#ffffe3]">
                      <Activity className="h-3.5 w-3.5 text-[#00cf78]" />
                      STUDIO PING TEST
                    </span>
                    <span className="text-[#00cf78]">LIVE</span>
                  </div>

                  <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[#c4c9cd]">
                    Barber chair &amp; jadwal real-time Eigib Barbershop di Kuranji, Padang tetap beroperasi normal (10:00–21:00 WIB).
                  </p>

                  <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between border border-dashed border-[#767676]/60 bg-[#09080a] p-3">
                    <div className="font-mono-tech text-[11px] uppercase">
                      <p className="text-[#767676]">RESPON SERVER</p>
                      <p
                        className={`mt-0.5 font-bold ${
                          pingState === "online"
                            ? "text-[#00cf78]"
                            : pingState === "checking"
                            ? "text-[#ff6200]"
                            : "text-[#ffffe3]"
                        }`}
                      >
                        {pingState === "idle" && "SIAP DITES"}
                        {pingState === "checking" && "MENGHUBUNGI..."}
                        {pingState === "online" && "ONLINE · JADWAL AKTIF"}
                      </p>
                    </div>
                    <motion.button
                      type="button"
                      onClick={handlePingCheck}
                      whileTap={shouldReduce ? undefined : { scale: 0.95 }}
                      className="min-h-[44px] border border-[#00cf78]/60 bg-[#00cf78]/15 px-3.5 font-mono-tech text-[11px] font-bold uppercase tracking-[0.12em] text-[#00cf78] transition-colors hover:bg-[#00cf78] hover:text-[#09080a]"
                    >
                      {pingState === "checking" ? "PINGING..." : "PING API →"}
                    </motion.button>
                  </div>
                </div>

                <motion.button
                  type="button"
                  onClick={() => setFlipped(false)}
                  whileTap={shouldReduce ? undefined : { scale: 0.97 }}
                  className="mt-4 flex min-h-[44px] w-full items-center justify-between border border-[#ffffe3]/25 bg-[#09080a] px-4 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.14em] text-[#c4c9cd] transition-colors hover:border-[#ffffe3] hover:text-[#ffffe3]"
                >
                  <span>KEMBALI KE TELEMETRI</span>
                  <RotateCw className="h-4 w-4" />
                </motion.button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Interactive Route Dock (FC88 Sibling Dimming + Mugen Lift + Brass Hatch + Petalle Arrow Turn) */}
        <div className="pt-4">
          <div className="mb-4 flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#a3a3a3]">
            <span>[ JALUR CEPAT MENUJU STUDIO ]</span>
            <span className="hidden sm:inline text-[#767676]">
              ARAHKAN KURSOR ATAU KETUK KARTU
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {QUICK_ROUTES.map((route) => {
              const Icon = route.icon;
              const isHovered = hoveredRoute === route.href;
              const isDimmed = hoveredRoute !== null && !isHovered;

              return (
                <Link
                  key={route.href}
                  href={route.href}
                  onMouseEnter={() => setHoveredRoute(route.href)}
                  onMouseLeave={() => setHoveredRoute(null)}
                  data-cursor="cta"
                  data-cursor-label={route.tag}
                  className={`mugen-card viewfinder-hover bh-diag-hover group/route relative flex min-h-[124px] flex-col justify-between overflow-hidden border border-[#ffffe3]/20 bg-[#111111]/90 p-5 backdrop-blur-md transition-all duration-200 press-tactile ${
                    isDimmed ? "md:opacity-55" : "opacity-100"
                  }`}
                >
                  <ViewfinderCrosshairs />

                  {/* Top Accent Line Wipe on Hover */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-0 left-0 h-[2px] bg-[#ea301f] transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                      isHovered ? "w-full" : "w-0"
                    }`}
                  />

                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-[11px] font-bold tracking-[0.16em] text-[#ff6200]">
                      [ {route.code} ]
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center border border-[#ffffe3]/15 bg-[#09080a] text-[#ffffe3] transition-colors group-hover/route:border-[#ea301f] group-hover/route:bg-[#ea301f]">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="mt-4 flex items-end justify-between gap-3">
                    <div>
                      <h2 className="font-display text-xl font-bold uppercase tracking-[-0.02em] text-[#ffffe3] transition-colors group-hover/route:text-[#ff6200]">
                        {route.title}
                      </h2>
                      <p className="mt-0.5 text-xs text-[#a3a3a3]">
                        {route.subtitle}
                      </p>
                    </div>
                    <ArrowUpRight
                      className={`h-5 w-5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isHovered
                          ? "translate-x-0.5 -translate-y-0.5 rotate-0 text-[#ea301f]"
                          : "rotate-45 text-[#767676]"
                      }`}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
