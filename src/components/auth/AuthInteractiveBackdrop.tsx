"use client";

import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { Compass, Cpu, Layers, Radio, Scissors, ShieldCheck, Sparkles, Zap } from "lucide-react";
import React, { useState } from "react";
import { ViewfinderCrosshairs } from "@/components/motion/MotionPrimitives";

type BackdropThemeMode = "circuit" | "cyber" | "editorial";

interface AuthInteractiveBackdropProps {
  variant: "login" | "register";
  children: React.ReactNode;
  bottomContent?: React.ReactNode;
}

interface FlankNodeData {
  id: string;
  side: "left" | "right";
  code: string;
  title: string;
  detail: string;
  metric: string;
  icon: typeof Compass;
}

function FlankNodeCard({
  node,
  idx,
  accentHex,
  hovered,
  pulsed,
  shouldReduce,
  onHover,
  onPulse,
}: {
  node: FlankNodeData;
  idx: number;
  accentHex: string;
  hovered: boolean;
  pulsed: boolean;
  shouldReduce: boolean | null;
  onHover: (id: string | null) => void;
  onPulse: (id: string) => void;
}) {
  const Icon = node.icon;
  const isLeft = node.side === "left";

  return (
    <motion.button
      type="button"
      onMouseEnter={() => onHover(node.id)}
      onMouseLeave={() => onHover(null)}
      onClick={() => onPulse(node.id)}
      initial={shouldReduce ? false : { opacity: 0, x: isLeft ? -24 : 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        duration: 0.45,
        delay: (isLeft ? 0 : 0.1) + idx * 0.1,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={shouldReduce ? undefined : { y: -4, scale: 1.02 }}
      whileTap={shouldReduce ? undefined : { scale: 0.97 }}
      data-cursor="cta"
      data-cursor-label={node.metric}
      style={
        hovered
          ? {
              borderColor: accentHex,
              boxShadow: `0 18px 40px -16px ${accentHex}59`,
            }
          : undefined
      }
      className={`viewfinder-hover bh-diag-hover group/node relative overflow-hidden border p-4 text-left backdrop-blur-xl transition-all duration-200 ${
        hovered
          ? "bg-white/[0.06]"
          : "border-dashed border-[#767676]/55 bg-white/[0.02]"
      }`}
    >
      <ViewfinderCrosshairs />

      {pulsed && !shouldReduce && (
        <motion.span
          aria-hidden="true"
          initial={{ opacity: 0.9, scale: 0.4 }}
          animate={{ opacity: 0, scale: 1.9 }}
          transition={{ duration: 0.5 }}
          style={{ borderColor: accentHex }}
          className="pointer-events-none absolute inset-0 border-2"
        />
      )}

      <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.16em]">
        <span style={{ color: accentHex }}>[ {node.code} ]</span>
        <span className="border border-white/10 bg-black/50 px-1.5 py-0.5 text-[#c4c9cd]">
          {node.metric}
        </span>
      </div>
      <div className="mt-3 flex items-center gap-2.5">
        <span
          className="flex h-8 w-8 items-center justify-center border border-white/15 bg-[#09080a] text-[#ffffe3] transition-colors"
          style={
            hovered
              ? { borderColor: accentHex, backgroundColor: accentHex, color: "#09080a" }
              : undefined
          }
        >
          <Icon className="h-3.5 w-3.5" />
        </span>
        <div>
          <p className="font-display text-sm font-bold uppercase text-[#ffffe3]">
            {node.title}
          </p>
          <p className="font-mono-tech text-[11px] text-[#a3a3a3]">{node.detail}</p>
        </div>
      </div>
    </motion.button>
  );
}

interface BgImpulse {
  id: number;
  x: number;
  y: number;
}

const MODE_OPTIONS: Array<{ id: BackdropThemeMode; label: string; icon: typeof Cpu }> = [
  { id: "circuit", label: "01 · NEON CIRCUIT", icon: Cpu },
  { id: "cyber", label: "02 · CYBER MATRIX", icon: Radio },
  { id: "editorial", label: "03 · FROSTED AURA", icon: Layers },
];

const FLANK_NODES = [
  {
    id: "chair",
    side: "left" as const,
    code: "01",
    title: "SINGLE CHAIR",
    detail: "1 Kursi Eksklusif Khibran",
    metric: "ANTI-ANTRE",
    icon: Scissors,
  },
  {
    id: "schedule",
    side: "left" as const,
    code: "02",
    title: "LIVE SCHEDULE",
    detail: "10:00 – 21:00 WIB Harian",
    metric: "REAL-TIME",
    icon: Zap,
  },
  {
    id: "security",
    side: "right" as const,
    code: "03",
    title: "TOKEN GUARD",
    detail: "Tiket & Riwayat Terkunci",
    metric: "ENCRYPTED",
    icon: ShieldCheck,
  },
  {
    id: "studio",
    side: "right" as const,
    code: "04",
    title: "BELIMBING STUDIO",
    detail: "0.92°S · 100.39°E Padang",
    metric: "ONLINE",
    icon: Compass,
  },
];

const GRID_CELLS = Array.from({ length: 18 }, (_, i) => i);

/**
 * Interactive, Dynamic & Hover-Reactive Backdrop untuk halaman `/login` & `/register`.
 * Menggabungkan referensi:
 * - Jiro `pricing-caprix` (animated SVG neon circuit pulse traces + node connectors)
 * - Utopia Tokyo (hybrid watermark text, coordinate telemetry, chamfered corner accents, glitch mode)
 * - Kala Web Studio (giant blurred backdrop typography + 1px dashed HUD metadata)
 * - Jiro `testimonial-sericamask` (frosted glassmorphism aura + hovering flank glass nodes)
 * - Jiro `coffee-varient-laounge` (`layoutId` spring mode switcher pills)
 * - Brass Hands & DG Cinema (carbon dot texture, diagonal hatch cells, pointer spotlight & click shockwaves)
 */
export function AuthInteractiveBackdrop({
  variant,
  children,
  bottomContent,
}: AuthInteractiveBackdropProps) {
  const shouldReduce = useReducedMotion();
  const [mode, setMode] = useState<BackdropThemeMode>(
    variant === "login" ? "circuit" : "cyber"
  );
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [hoveredCell, setHoveredCell] = useState<number | null>(null);
  const [impulses, setImpulses] = useState<BgImpulse[]>([]);
  const [coords, setCoords] = useState({ dx: 0, dy: 0 });
  const [activeTilePulse, setActiveTilePulse] = useState<string | null>(null);

  // Smooth continuous MotionValues for parallax watermark & pointer optical spotlight
  const pointerPctX = useMotionValue(50);
  const pointerPctY = useMotionValue(42);
  const smoothX = useSpring(pointerPctX, { stiffness: 130, damping: 24 });
  const smoothY = useSpring(pointerPctY, { stiffness: 130, damping: 24 });

  const watermarkX = useTransform(smoothX, [0, 100], [22, -22]);
  const watermarkY = useTransform(smoothY, [0, 100], [14, -14]);
  const orbPrimaryX = useTransform(smoothX, [0, 100], [-36, 36]);
  const orbPrimaryY = useTransform(smoothY, [0, 100], [-28, 28]);
  const orbSecondaryX = useTransform(smoothX, [0, 100], [32, -32]);
  const orbSecondaryY = useTransform(smoothY, [0, 100], [24, -24]);

  const primaryAccent = variant === "login" ? "#ea301f" : "#ff6200";
  const secondaryAccent = variant === "login" ? "#ff6200" : "#ea301f";
  const spotlightBg = useMotionTemplate`radial-gradient(620px circle at ${smoothX}% ${smoothY}%, ${
    variant === "login" ? "rgba(234, 48, 31, 0.16)" : "rgba(255, 98, 0, 0.16)"
  }, rgba(234, 48, 31, 0.05) 38%, transparent 72%)`;

  function triggerFlankPulse(id: string) {
    setActiveTilePulse(id);
    window.setTimeout(() => {
      setActiveTilePulse((prev) => (prev === id ? null : prev));
    }, 550);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    if (shouldReduce || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    pointerPctX.set(px);
    pointerPctY.set(py);
    setCoords({
      dx: Math.round((px - 50) * 1.8),
      dy: Math.round((py - 50) * 1.8),
    });
  }

  function handleBackdropClick(e: React.MouseEvent<HTMLElement>) {
    if (shouldReduce) return;
    const target = e.target as HTMLElement;
    if (target.closest("form, input, textarea, button, a, label")) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setImpulses((prev) => [
      ...prev.slice(-4),
      { id, x: e.clientX - rect.left, y: e.clientY - rect.top },
    ]);
    window.setTimeout(() => {
      setImpulses((prev) => prev.filter((item) => item.id !== id));
    }, 680);
  }

  const watermarkHeadline = variant === "login" ? "ACCESS" : "MEMBER";
  const leftNodes = FLANK_NODES.filter((n) => n.side === "left");
  const rightNodes = FLANK_NODES.filter((n) => n.side === "right");

  return (
    <div
      onPointerMove={handlePointerMove}
      onClick={handleBackdropClick}
      className="relative min-h-[calc(100dvh-9rem)] w-full overflow-x-clip bg-[#09080a]"
    >
      {/* 1. Ambient Carbon Dot Matrix & Architectural Grid */}
      <div
        aria-hidden="true"
        className="bh-carbon-bg pointer-events-none absolute inset-0 opacity-85"
      />
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,227,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,227,0.035) 1px, transparent 1px)",
          backgroundSize: mode === "cyber" ? "44px 44px" : "72px 72px",
        }}
        className="pointer-events-none absolute inset-0 transition-all duration-500"
      />

      {/* 2. Mode-Specific Animated Ambient Orbs & Autoplay Scan Sweep */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {!shouldReduce && (
          <>
            <motion.div
              style={{ x: orbPrimaryX, y: orbPrimaryY }}
              animate={{
                scale: mode === "editorial" ? [1, 1.18, 1] : [0.95, 1.08, 0.95],
                opacity: mode === "editorial" ? [0.34, 0.52, 0.34] : [0.22, 0.34, 0.22],
              }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full blur-[120px]"
            >
              <div
                style={{
                  background: `radial-gradient(circle, ${primaryAccent}, transparent 70%)`,
                }}
                className="h-full w-full"
              />
            </motion.div>

            <motion.div
              style={{ x: orbSecondaryX, y: orbSecondaryY }}
              animate={{
                scale: mode === "editorial" ? [1.1, 0.95, 1.1] : [1, 1.12, 1],
                opacity: mode === "editorial" ? [0.28, 0.45, 0.28] : [0.18, 0.28, 0.18],
              }}
              transition={{ duration: 8.5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -right-24 bottom-0 h-[440px] w-[440px] rounded-full blur-[130px]"
            >
              <div
                style={{
                  background: `radial-gradient(circle, ${secondaryAccent}, transparent 70%)`,
                }}
                className="h-full w-full"
              />
            </motion.div>

            {/* Continuous Cyber Vertical Laser Horizon (Active especially on Cyber mode) */}
            <motion.div
              animate={{
                y: ["-10%", "110%"],
                opacity: mode === "cyber" ? [0, 0.65, 0] : [0, 0.22, 0],
              }}
              transition={{ duration: mode === "cyber" ? 4.2 : 7.5, repeat: Infinity, ease: "linear" }}
              style={{
                background: `linear-gradient(90deg, transparent, ${primaryAccent}, #ffffe3, ${secondaryAccent}, transparent)`,
              }}
              className="absolute inset-x-0 h-[1.5px]"
            />
          </>
        )}

        {/* CRT Scanlines Layer (stronger on cyber mode) */}
        <div
          className={`crt-scanlines absolute inset-0 transition-opacity duration-500 ${
            mode === "cyber" ? "opacity-50" : mode === "circuit" ? "opacity-22" : "opacity-10"
          }`}
        />
      </div>

      {/* 3. Interactive Pointer Optical Spotlight */}
      {!shouldReduce && (
        <motion.div
          aria-hidden="true"
          style={{ background: spotlightBg }}
          className="pointer-events-none absolute inset-0"
        />
      )}

      {/* 4. Interactive Hover Grid Matrix Overlay (Tiles react with diagonal hatch & warm rim on hover!) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden md:grid grid-cols-6 grid-rows-3"
      >
        {GRID_CELLS.map((cellIdx) => {
          const isActive = hoveredCell === cellIdx;
          return (
            <div
              key={cellIdx}
              onMouseEnter={() => setHoveredCell(cellIdx)}
              onMouseLeave={() => setHoveredCell((prev) => (prev === cellIdx ? null : prev))}
              className={`relative border border-[#ffffe3]/[0.025] transition-all duration-300 ${
                isActive
                  ? "border-[#ea301f]/35 bg-[#ea301f]/[0.045]"
                  : "bg-transparent"
              }`}
            >
              {isActive && (
                <div
                  style={{
                    backgroundImage: `repeating-linear-gradient(135deg, ${primaryAccent}22 0px, ${primaryAccent}22 1px, transparent 1px, transparent 6px)`,
                  }}
                  className="absolute inset-0"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* 5. Animated Neon Circuit SVG Traces Connecting Wings -> Center Card (Caprix Inspired) */}
      <svg
        viewBox="0 0 1440 760"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
        fill="none"
      >
        {/* Base circuit traces */}
        <path
          d="M0 240 H260 L340 310 H520"
          stroke="rgba(255,255,227,0.08)"
          strokeWidth="1.4"
        />
        <path
          d="M0 510 H240 L315 440 H520"
          stroke="rgba(255,255,227,0.08)"
          strokeWidth="1.4"
        />
        <path
          d="M1440 240 H1180 L1100 310 H920"
          stroke="rgba(255,255,227,0.08)"
          strokeWidth="1.4"
        />
        <path
          d="M1440 510 H1200 L1125 440 H920"
          stroke="rgba(255,255,227,0.08)"
          strokeWidth="1.4"
        />

        {/* Animated Neon Packets */}
        {!shouldReduce && (
          <>
            <motion.path
              d="M0 240 H260 L340 310 H520"
              stroke={hoveredNode === "chair" ? "#ffffe3" : primaryAccent}
              strokeWidth={hoveredNode === "chair" ? "2.6" : "2"}
              strokeLinecap="round"
              strokeDasharray="75 520"
              animate={{ strokeDashoffset: [600, -100] }}
              transition={{
                duration: mode === "circuit" ? 2.6 : 4.2,
                repeat: Infinity,
                ease: [0.4, 0, 0.2, 1],
              }}
            />
            <motion.path
              d="M0 510 H240 L315 440 H520"
              stroke={hoveredNode === "schedule" ? "#ffffe3" : secondaryAccent}
              strokeWidth={hoveredNode === "schedule" ? "2.6" : "1.8"}
              strokeLinecap="round"
              strokeDasharray="70 520"
              animate={{ strokeDashoffset: [600, -100] }}
              transition={{
                duration: mode === "circuit" ? 3.1 : 4.8,
                delay: 0.8,
                repeat: Infinity,
                ease: [0.4, 0, 0.2, 1],
              }}
            />
            <motion.path
              d="M1440 240 H1180 L1100 310 H920"
              stroke={hoveredNode === "security" ? "#ffffe3" : primaryAccent}
              strokeWidth={hoveredNode === "security" ? "2.6" : "2"}
              strokeLinecap="round"
              strokeDasharray="75 520"
              animate={{ strokeDashoffset: [600, -100] }}
              transition={{
                duration: mode === "circuit" ? 2.8 : 4.4,
                delay: 0.4,
                repeat: Infinity,
                ease: [0.4, 0, 0.2, 1],
              }}
            />
            <motion.path
              d="M1440 510 H1200 L1125 440 H920"
              stroke={hoveredNode === "studio" ? "#ffffe3" : secondaryAccent}
              strokeWidth={hoveredNode === "studio" ? "2.6" : "1.8"}
              strokeLinecap="round"
              strokeDasharray="70 520"
              animate={{ strokeDashoffset: [600, -100] }}
              transition={{
                duration: mode === "circuit" ? 3.3 : 5,
                delay: 1.2,
                repeat: Infinity,
                ease: [0.4, 0, 0.2, 1],
              }}
            />
          </>
        )}
      </svg>

      {/* 6. Giant Background Watermark Typography (Kala Blur + Petalle Scale + Parallax) */}
      <motion.div
        aria-hidden="true"
        style={shouldReduce ? undefined : { x: watermarkX, y: watermarkY }}
        className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 items-center justify-center overflow-hidden select-none"
      >
        <div className="relative text-center">
          <span
            className={`block font-anton text-[clamp(86px,17vw,240px)] uppercase leading-[0.82] tracking-[0.02em] transition-all duration-500 ${
              mode === "editorial"
                ? "text-[#ffffe3]/[0.06] blur-[3px]"
                : mode === "cyber"
                ? "text-[#ffffe3]/[0.04]"
                : "text-[#ffffe3]/[0.03]"
            }`}
          >
            {watermarkHeadline}
          </span>
          {!shouldReduce && mode === "cyber" && (
            <span
              className="eigib-glitch-layer-1 absolute inset-0 block font-anton text-[clamp(86px,17vw,240px)] uppercase leading-[0.82] tracking-[0.02em] opacity-25"
            >
              {watermarkHeadline}
            </span>
          )}
        </div>
      </motion.div>

      {/* 7. Click Shockwave Impulses across Empty Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <AnimatePresence>
          {impulses.map((imp) => (
            <motion.span
              key={imp.id}
              initial={{ opacity: 0.9, scale: 0.2 }}
              animate={{ opacity: 0, scale: 3.4 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              style={{
                left: imp.x - 24,
                top: imp.y - 24,
                borderColor: primaryAccent,
                boxShadow: `0 0 18px ${primaryAccent}`,
              }}
              className="absolute h-12 w-12 rounded-full border"
            />
          ))}
        </AnimatePresence>
      </div>

      {/* 8. Main Foreground + Interactive Flanks Stage */}
      <div className="relative z-10 mx-auto max-w-[1600px] px-4 pt-6 pb-16 sm:px-6 lg:px-10">
        {/* Top Interactive Telemetry + Live Background Theme Switcher Bar */}
        <div className="mb-6 flex flex-col justify-between gap-3 border-b border-dashed border-[#767676]/40 pb-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3 font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#a3a3a3]">
            <span className="inline-flex items-center gap-2 border border-[#ffffe3]/15 bg-[#111111]/85 px-2.5 py-1 text-[#ffffe3]">
              <span
                style={{ backgroundColor: primaryAccent }}
                className="ew-live-dot h-1.5 w-1.5 rounded-full"
              />
              {variant === "login" ? "GATE // LOGIN" : "GATE // REGISTER"}
            </span>
            <span>PADANG · 0.92°S 100.39°E</span>
            <span className="hidden md:inline text-[#767676]">
              ΔX:{coords.dx >= 0 ? `+${coords.dx}` : coords.dx} / ΔY:
              {coords.dy >= 0 ? `+${coords.dy}` : coords.dy}
            </span>
          </div>

          {/* Interactive Background Theme Switcher Pills (Jiro Coffee-Varient `layoutId` Spring) */}
          <div
            role="tablist"
            aria-label="Pilih efek background halaman"
            className="inline-flex flex-wrap items-center gap-1 border border-[#ffffe3]/15 bg-[#111111]/85 p-1 backdrop-blur-md"
          >
            {MODE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = mode === opt.id;
              return (
                <motion.button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(opt.id)}
                  whileTap={shouldReduce ? undefined : { scale: 0.95 }}
                  data-cursor="cta"
                  data-cursor-label={opt.id.toUpperCase()}
                  className={`relative flex min-h-[38px] sm:min-h-[40px] items-center gap-1.5 px-2.5 sm:px-3 font-mono-tech text-[10px] uppercase tracking-[0.11em] transition-colors ${
                    active ? "font-bold text-[#09080a]" : "text-[#a3a3a3] hover:text-[#ffffe3]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`auth-bg-pill-${variant}`}
                      transition={{ type: "spring", stiffness: 320, damping: 28 }}
                      style={{ backgroundColor: "#ffffe3" }}
                      className="absolute inset-0"
                    />
                  )}
                  <Icon className="relative z-10 h-3 w-3" />
                  <span className="relative z-10">{opt.label}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* 3-Zone Responsive Grid: Left Interactive Telemetry Wings | Center Auth Form | Right Interactive Telemetry Wings */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* LEFT FLANK INTERACTIVE HUD CARDS (Desktop xl/lg) */}
          <div className="hidden lg:flex lg:col-span-3 flex-col gap-5">
            {leftNodes.map((node, idx) => (
              <FlankNodeCard
                key={node.id}
                node={node}
                idx={idx}
                accentHex={primaryAccent}
                hovered={hoveredNode === node.id}
                pulsed={activeTilePulse === node.id}
                shouldReduce={shouldReduce}
                onHover={setHoveredNode}
                onPulse={triggerFlankPulse}
              />
            ))}
          </div>

          {/* CENTER: Auth Card Slot (Login / Register Form) */}
          <div className="relative z-20 lg:col-span-6 flex flex-col items-center justify-center">
            {children}
          </div>

          {/* RIGHT FLANK INTERACTIVE HUD CARDS (Desktop xl/lg) */}
          <div className="hidden lg:flex lg:col-span-3 flex-col gap-5">
            {rightNodes.map((node, idx) => (
              <FlankNodeCard
                key={node.id}
                node={node}
                idx={idx}
                accentHex={secondaryAccent}
                hovered={hoveredNode === node.id}
                pulsed={activeTilePulse === node.id}
                shouldReduce={shouldReduce}
                onHover={setHoveredNode}
                onPulse={triggerFlankPulse}
              />
            ))}

            {/* Subtle Ambient Hint Tag */}
            <div className="flex items-center justify-end gap-2 pr-1 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#767676]">
              <Sparkles className="h-3 w-3 text-[#ff6200]" />
              <span>KLIK AREA LATAR UNTUK IMPULSE</span>
            </div>
          </div>
        </div>

        {bottomContent && (
          <div className="relative z-20 mx-auto mt-10 flex w-full max-w-3xl justify-center">
            {bottomContent}
          </div>
        )}
      </div>
    </div>
  );
}
