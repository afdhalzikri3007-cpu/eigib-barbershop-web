"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import React, { useEffect, useId, useRef, useState } from "react";

export type TypingFxVariant =
  | "scanner-sweep"
  | "crt-typewriter"
  | "kala-needle"
  | "waveform-equalizer"
  | "circuit-pulse"
  | "matrix-scramble"
  | "brass-hatch"
  | "blueprint-ink";

export type TypingFxAccent = "crimson" | "orange" | "mint" | "blueprint";

interface AccentTheme {
  hex: string;
  glow: string;
  subtle: string;
  tagText: string;
  isLight: boolean;
}

const ACCENT_THEMES: Record<TypingFxAccent, AccentTheme> = {
  crimson: {
    hex: "#EB0004",
    glow: "rgba(235, 0, 4, 0.36)",
    subtle: "rgba(235, 0, 4, 0.10)",
    tagText: "#ff6b6b",
    isLight: false,
  },
  orange: {
    hex: "#ff6200",
    glow: "rgba(255, 98, 0, 0.36)",
    subtle: "rgba(255, 98, 0, 0.11)",
    tagText: "#ff8c42",
    isLight: false,
  },
  mint: {
    hex: "#00cf78",
    glow: "rgba(0, 207, 120, 0.34)",
    subtle: "rgba(0, 207, 120, 0.10)",
    tagText: "#ceeec6",
    isLight: false,
  },
  blueprint: {
    hex: "#fa3600",
    glow: "rgba(250, 54, 0, 0.24)",
    subtle: "rgba(250, 54, 0, 0.08)",
    tagText: "#fa3600",
    isLight: true,
  },
};

const SCRAMBLE_POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/%@*";

interface SparkParticle {
  id: number;
  offsetX: number;
}

interface TypingEngineState {
  focused: boolean;
  isTyping: boolean;
  tick: number;
  scrambleTag: string;
  sparks: SparkParticle[];
  onFocusCapture: () => void;
  onBlurCapture: () => void;
  triggerKeystroke: (nextValue: string) => void;
}

function useTypingEffects(shouldReduce: boolean | null): TypingEngineState {
  const [focused, setFocused] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [tick, setTick] = useState(0);
  const [scrambleTag, setScrambleTag] = useState("IDLE");
  const [sparks, setSparks] = useState<SparkParticle[]>([]);

  const idleTimerRef = useRef<number | null>(null);
  const scrambleTimerRef = useRef<number | null>(null);
  const tickRef = useRef(0);

  useEffect(() => {
    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      if (scrambleTimerRef.current) window.clearInterval(scrambleTimerRef.current);
    };
  }, []);

  function triggerKeystroke(nextValue: string) {
    if (shouldReduce) return;

    const nextTick = tickRef.current + 1;
    tickRef.current = nextTick;
    setTick(nextTick);
    setIsTyping(true);

    if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(() => {
      setIsTyping(false);
      setScrambleTag(nextValue.length > 0 ? "LOCK" : "IDLE");
    }, 520);

    // Rising particle sparks
    const sparkId = Date.now() + Math.random();
    const offsetX = ((nextValue.length * 19 + nextTick * 11) % 72) - 36;
    setSparks((prev) => [...prev.slice(-4), { id: sparkId, offsetX }]);
    window.setTimeout(() => {
      setSparks((prev) => prev.filter((item) => item.id !== sparkId));
    }, 460);

    // Quick scramble micro-glyph settle
    if (scrambleTimerRef.current) window.clearInterval(scrambleTimerRef.current);
    const targetTag = `LEN:${String(nextValue.length).padStart(2, "0")}`;
    let step = 0;
    scrambleTimerRef.current = window.setInterval(() => {
      step += 1;
      if (step >= 4) {
        if (scrambleTimerRef.current) window.clearInterval(scrambleTimerRef.current);
        scrambleTimerRef.current = null;
        setScrambleTag(targetTag);
        return;
      }
      const chA = SCRAMBLE_POOL[(nextTick + step * 5) % SCRAMBLE_POOL.length];
      const chB = SCRAMBLE_POOL[(nextTick * 3 + step * 7) % SCRAMBLE_POOL.length];
      setScrambleTag(`IN:${chA}${chB}`);
    }, 36);
  }

  return {
    focused,
    isTyping,
    tick,
    scrambleTag,
    sparks,
    onFocusCapture: () => setFocused(true),
    onBlurCapture: () => {
      setFocused(false);
      setIsTyping(false);
    },
    triggerKeystroke,
  };
}

function TypingFxOverlay({
  variant,
  accent,
  engine,
  valLength,
  maxExpectedLen,
  hasRightSlot,
}: {
  variant: TypingFxVariant;
  accent: TypingFxAccent;
  engine: TypingEngineState;
  valLength: number;
  maxExpectedLen: number;
  hasRightSlot?: boolean;
}) {
  const shouldReduce = useReducedMotion();
  const theme = ACCENT_THEMES[accent];
  const progress = Math.min(100, Math.round((valLength / Math.max(1, maxExpectedLen)) * 100));
  const rightPaddingClass = hasRightSlot ? "right-11" : "right-1.5";
  const pathId = useId();

  if (shouldReduce) {
    return (
      <span
        aria-hidden="true"
        style={{
          backgroundColor: engine.focused ? theme.hex : "transparent",
        }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] transition-colors duration-150"
      />
    );
  }

  return (
    <>
      {/* 1. SCANNER-SWEEP: DG Cinema + Left-to-Right Scan laser beam per keystroke */}
      {variant === "scanner-sweep" && (
        <>
          {engine.isTyping && (
            <motion.span
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                boxShadow: `inset 0 -10px 18px -12px ${theme.glow}`,
              }}
              className="pointer-events-none absolute inset-0"
            />
          )}
          <motion.span
            key={`scan-${engine.tick}`}
            aria-hidden="true"
            initial={{ left: "-20%", opacity: engine.tick > 0 ? 1 : 0 }}
            animate={{ left: "110%", opacity: 0 }}
            transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
            style={{
              background: `linear-gradient(90deg, transparent, ${theme.hex}, #ffffe3)`,
              boxShadow: `0 0 10px ${theme.hex}`,
            }}
            className="pointer-events-none absolute bottom-0 h-[2px] w-24"
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-1.5 ${rightPaddingClass} flex items-center gap-1 font-mono-tech text-[9px] uppercase tracking-[0.14em] transition-opacity duration-150 ${
              engine.focused || engine.isTyping ? "opacity-100" : "opacity-0"
            }`}
            style={{ color: engine.isTyping ? theme.hex : "#767676" }}
          >
            <span
              style={{ backgroundColor: engine.isTyping ? theme.hex : "#767676" }}
              className={`h-1.5 w-1.5 rounded-full ${engine.isTyping ? "animate-ping" : ""}`}
            />
            <span>{engine.isTyping ? "SCAN" : "RDY"}</span>
          </span>
        </>
      )}

      {/* 2. CRT-TYPEWRITER: Jiro Neon Typing Button blinking cursor + scanlines */}
      {variant === "crt-typewriter" && (
        <>
          <div
            aria-hidden="true"
            className={`crt-scanlines pointer-events-none absolute inset-0 transition-opacity duration-200 ${
              engine.focused ? "opacity-30" : "opacity-0"
            }`}
          />
          <span
            aria-hidden="true"
            style={{
              width: engine.focused ? `${Math.max(12, progress)}%` : "0%",
              backgroundColor: theme.hex,
              boxShadow: engine.isTyping ? `0 0 10px ${theme.hex}` : "none",
            }}
            className="pointer-events-none absolute bottom-0 left-0 h-[2px] transition-all duration-150"
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-1.5 ${rightPaddingClass} flex items-center gap-1.5 font-mono-tech text-[9px] tracking-[0.12em] transition-opacity duration-150 ${
              engine.focused ? "opacity-100" : "opacity-0"
            }`}
            style={{ color: theme.tagText }}
          >
            <span className="tabular-nums">{String(valLength).padStart(2, "0")}</span>
            <motion.span
              animate={{ opacity: engine.isTyping ? [1, 0.25, 1] : [1, 0, 1] }}
              transition={{
                duration: engine.isTyping ? 0.25 : 0.8,
                repeat: Infinity,
                ease: "linear",
              }}
              style={{
                backgroundColor: theme.hex,
                boxShadow: `0 0 8px ${theme.hex}`,
              }}
              className="inline-block h-2.5 w-1.5"
            />
          </span>
        </>
      )}

      {/* 3. KALA-NEEDLE: Kala Web Studio moving vertical spring needle over dashed rail */}
      {variant === "kala-needle" && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[1px] border-b border-dashed border-[#767676]/55"
          />
          <motion.span
            aria-hidden="true"
            animate={{
              left: `${Math.max(2, Math.min(98, engine.focused || valLength > 0 ? progress : 2))}%`,
              scaleY: engine.isTyping ? 1.45 : engine.focused ? 1.1 : 0.75,
            }}
            transition={{ type: "spring", stiffness: 360, damping: 24 }}
            style={{
              backgroundColor: theme.hex,
              boxShadow: engine.isTyping ? `0 0 10px ${theme.hex}` : "none",
            }}
            className="pointer-events-none absolute -bottom-[4px] h-2.5 w-[3px] -translate-x-1/2"
          />
          {engine.isTyping && (
            <span
              aria-hidden="true"
              style={{ color: theme.hex }}
              className={`pointer-events-none absolute top-1.5 ${rightPaddingClass} font-mono-tech text-[9px] uppercase tracking-[0.14em]`}
            >
              ● REC
            </span>
          )}
        </>
      )}

      {/* 4. WAVEFORM-EQUALIZER: 5-bar kinetic meter + rising micro sparks */}
      {variant === "waveform-equalizer" && (
        <>
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-1/2 ${rightPaddingClass} flex h-3.5 -translate-y-1/2 items-end gap-[2px] transition-opacity duration-150 ${
              engine.focused || valLength > 0 ? "opacity-100" : "opacity-0"
            }`}
          >
            {[0, 1, 2, 3, 4].map((bar) => (
              <motion.span
                key={`${bar}-${engine.isTyping ? engine.tick % 4 : "idle"}`}
                animate={
                  engine.isTyping
                    ? { height: [3, 6 + ((engine.tick + bar * 3) % 9), 3] }
                    : { height: engine.focused ? 4 : 2 }
                }
                transition={{ duration: 0.18, ease: "easeOut" }}
                style={{
                  backgroundColor: engine.isTyping ? theme.hex : "rgba(255,255,227,0.3)",
                }}
                className="w-[2px] rounded-full"
              />
            ))}
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-8 bottom-1 h-6 w-20"
          >
            <AnimatePresence>
              {engine.sparks.map((s) => (
                <motion.span
                  key={s.id}
                  initial={{ opacity: 0.95, y: 0, x: s.offsetX, scale: 1 }}
                  animate={{ opacity: 0, y: -16, x: s.offsetX, scale: 0.2 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    backgroundColor: theme.hex,
                    boxShadow: `0 0 6px ${theme.hex}`,
                  }}
                  className="absolute bottom-0 left-1/2 h-1 w-1 rounded-full"
                />
              ))}
            </AnimatePresence>
          </div>

          <span
            aria-hidden="true"
            style={{
              width: `${progress}%`,
              backgroundColor: theme.hex,
            }}
            className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] transition-[width] duration-150"
          />
        </>
      )}

      {/* 5. CIRCUIT-PULSE: Jiro Caprix SVG neon energy packet + connector nubs */}
      {variant === "circuit-pulse" && (
        <>
          <span
            aria-hidden="true"
            style={{
              backgroundColor: engine.focused ? theme.hex : "rgba(118,118,118,0.45)",
            }}
            className="pointer-events-none absolute bottom-0 left-0 h-2 w-[3px] transition-colors duration-150"
          />
          <span
            aria-hidden="true"
            style={{
              backgroundColor: engine.focused ? theme.hex : "rgba(118,118,118,0.45)",
            }}
            className="pointer-events-none absolute bottom-0 right-0 h-2 w-[3px] transition-colors duration-150"
          />
          <svg
            viewBox="0 0 300 4"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] w-full overflow-visible"
            fill="none"
          >
            <path
              id={pathId}
              d="M0 2 H300"
              stroke={engine.focused ? theme.subtle : "transparent"}
              strokeWidth="2"
            />
            {engine.tick > 0 && (
              <motion.path
                key={`circuit-${engine.tick}`}
                d="M0 2 H300"
                stroke={theme.hex}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="55 260"
                initial={{ strokeDashoffset: 310, opacity: 1 }}
                animate={{ strokeDashoffset: -60, opacity: 0 }}
                transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
              />
            )}
          </svg>
        </>
      )}

      {/* 6. MATRIX-SCRAMBLE: Utopia Tokyo chromatic flash + scramble glyph readout */}
      {variant === "matrix-scramble" && (
        <>
          <motion.span
            key={`glitch-${engine.tick}`}
            aria-hidden="true"
            initial={{ opacity: engine.tick > 0 ? 0.95 : 0, scaleX: 0.96, x: -3 }}
            animate={{ opacity: 0, scaleX: 1, x: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            style={{
              background: `linear-gradient(90deg, ${theme.hex}, #ff6200, #00cf78)`,
            }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px]"
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-1.5 ${rightPaddingClass} font-mono-tech text-[9px] tracking-[0.14em] transition-opacity duration-150 ${
              engine.focused || engine.isTyping ? "opacity-95" : "opacity-0"
            }`}
            style={{ color: engine.isTyping ? theme.hex : "#767676" }}
          >
            [ {engine.scrambleTag} ]
          </span>
        </>
      )}

      {/* 7. BRASS-HATCH: Brass Hands 135deg industrial stripe reveal + elastic underline */}
      {variant === "brass-hatch" && (
        <>
          <div
            aria-hidden="true"
            style={{
              opacity: engine.isTyping ? 0.22 : engine.focused ? 0.1 : 0,
              backgroundImage: `repeating-linear-gradient(135deg, ${theme.hex} 0px, ${theme.hex} 1px, transparent 1px, transparent 6px)`,
            }}
            className="pointer-events-none absolute inset-x-0 bottom-0 top-1 transition-opacity duration-200"
          />
          <motion.span
            aria-hidden="true"
            animate={{
              scaleX: engine.focused ? 1 : 0,
              opacity: engine.focused ? 1 : 0,
            }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            style={{
              backgroundColor: theme.hex,
              transformOrigin: "left",
            }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px]"
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-1.5 ${rightPaddingClass} font-mono-tech text-[9px] uppercase tracking-[0.14em] transition-opacity duration-150 ${
              engine.focused ? "opacity-100" : "opacity-0"
            }`}
            style={{ color: theme.hex }}
          >
            [{engine.isTyping ? "KEY_IN" : "READY"}]
          </span>
        </>
      )}

      {/* 8. BLUEPRINT-INK: Heron AI ink tick wave + pulsing beacon dot */}
      {variant === "blueprint-ink" && (
        <>
          <motion.span
            key={`bp-${engine.tick}`}
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: engine.tick > 0 ? 0.9 : 0 }}
            animate={{ scaleX: 1, opacity: 0.25 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            style={{
              backgroundColor: theme.hex,
              transformOrigin: "left",
            }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px]"
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 flex items-center gap-1 transition-opacity duration-150 ${
              engine.focused || valLength > 0 ? "opacity-100" : "opacity-0"
            }`}
          >
            <span
              style={{ backgroundColor: theme.hex }}
              className={`h-1.5 w-1.5 rounded-full ${engine.isTyping ? "animate-ping" : ""}`}
            />
          </span>
        </>
      )}
    </>
  );
}

export interface KineticInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  variant?: TypingFxVariant;
  accent?: TypingFxAccent;
  maxExpectedLength?: number;
  leftIcon?: React.ReactNode;
  rightSlot?: React.ReactNode;
  wrapperClassName?: string;
}

export function KineticInput({
  variant = "scanner-sweep",
  accent = "crimson",
  maxExpectedLength = 40,
  leftIcon,
  rightSlot,
  wrapperClassName = "",
  className = "",
  value,
  defaultValue,
  onChange,
  onFocus,
  onBlur,
  ...props
}: KineticInputProps) {
  const shouldReduce = useReducedMotion();
  const engine = useTypingEffects(shouldReduce);
  const strVal =
    typeof value === "string"
      ? value
      : typeof value === "number"
      ? String(value)
      : typeof defaultValue === "string"
      ? defaultValue
      : "";

  const accentTheme = ACCENT_THEMES[accent];

  return (
    <div
      className={`group/field relative overflow-hidden ${wrapperClassName}`}
    >
      {leftIcon && (
        <span
          className="pointer-events-none absolute left-0.5 top-1/2 z-10 -translate-y-1/2 transition-colors duration-150"
          style={{
            color: engine.focused
              ? accentTheme.hex
              : accentTheme.isLight
              ? "#72726f"
              : "#767676",
          }}
        >
          {leftIcon}
        </span>
      )}

      <input
        {...props}
        value={value}
        defaultValue={defaultValue}
        onFocus={(e) => {
          engine.onFocusCapture();
          onFocus?.(e);
        }}
        onBlur={(e) => {
          engine.onBlurCapture();
          onBlur?.(e);
        }}
        onChange={(e) => {
          engine.triggerKeystroke(e.target.value);
          onChange?.(e);
        }}
        className={`relative z-[1] ${className}`}
      />

      {rightSlot}

      <TypingFxOverlay
        variant={variant}
        accent={accent}
        engine={engine}
        valLength={strVal.length}
        maxExpectedLen={maxExpectedLength}
        hasRightSlot={Boolean(rightSlot)}
      />
    </div>
  );
}

export interface KineticTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  variant?: TypingFxVariant;
  accent?: TypingFxAccent;
  maxExpectedLength?: number;
  wrapperClassName?: string;
}

export function KineticTextarea({
  variant = "waveform-equalizer",
  accent = "crimson",
  maxExpectedLength = 240,
  wrapperClassName = "",
  className = "",
  value,
  defaultValue,
  onChange,
  onFocus,
  onBlur,
  ...props
}: KineticTextareaProps) {
  const shouldReduce = useReducedMotion();
  const engine = useTypingEffects(shouldReduce);
  const strVal =
    typeof value === "string"
      ? value
      : typeof defaultValue === "string"
      ? defaultValue
      : "";

  return (
    <div
      className={`group/field relative overflow-hidden ${wrapperClassName}`}
    >
      <textarea
        {...props}
        value={value}
        defaultValue={defaultValue}
        onFocus={(e) => {
          engine.onFocusCapture();
          onFocus?.(e);
        }}
        onBlur={(e) => {
          engine.onBlurCapture();
          onBlur?.(e);
        }}
        onChange={(e) => {
          engine.triggerKeystroke(e.target.value);
          onChange?.(e);
        }}
        className={`relative z-[1] ${className}`}
      />

      <TypingFxOverlay
        variant={variant}
        accent={accent}
        engine={engine}
        valLength={strVal.length}
        maxExpectedLen={maxExpectedLength}
      />
    </div>
  );
}
