"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

interface KeySpark {
  id: number;
  offsetX: number;
  isAccent: boolean;
}

/**
 * Reactive Kinetic Textarea untuk Catatan Model Rambut:
 * - Memberikan umpan balik visual nyata setiap kali pengguna mengetik (tanpa mengganggu kursor ketik asli)
 * - Keystroke rim glow pulse (#FF7723), 4-bar studio waveform meter, micro sparks, dan laser progress rail
 */
export function KineticBookingTextarea({
  value,
  onChange,
  placeholder,
  maxLength = 300,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  maxLength?: number;
}) {
  const shouldReduce = useReducedMotion();
  const [focused, setFocused] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [keyPulseTick, setKeyPulseTick] = useState(0);
  const [sparks, setSparks] = useState<KeySpark[]>([]);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, []);

  function triggerKeystrokeEffects(charLength: number) {
    if (shouldReduce) return;

    setIsTyping(true);
    setKeyPulseTick((t) => t + 1);

    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 520);

    const sparkId = Date.now() + Math.random();
    const offsetX = ((charLength * 17) % 64) - 32;
    setSparks((prev) => [
      ...prev.slice(-4),
      { id: sparkId, offsetX, isAccent: charLength % 2 === 0 },
    ]);
    setTimeout(() => {
      setSparks((prev) => prev.filter((s) => s.id !== sparkId));
    }, 480);
  }

  const ratio = Math.min(100, Math.round((value.length / maxLength) * 100));

  return (
    <motion.div
      animate={
        shouldReduce
          ? undefined
          : {
              boxShadow: isTyping
                ? "0 0 26px rgba(255, 119, 35, 0.28), inset 0 0 18px rgba(255, 119, 35, 0.08)"
                : focused
                ? "0 0 16px rgba(255, 119, 35, 0.14)"
                : "0 0 0 rgba(0, 0, 0, 0)",
            }
      }
      transition={{ duration: 0.18 }}
      className="relative overflow-hidden"
    >
      {/* Top Laser Sweep per Keystroke */}
      {!shouldReduce && (
        <motion.span
          key={`sweep-${keyPulseTick}`}
          aria-hidden="true"
          initial={{ x: "-100%", opacity: keyPulseTick > 0 ? 0.95 : 0 }}
          animate={{ x: "120%", opacity: 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute top-0 left-0 h-[1.5px] w-28 bg-gradient-to-r from-transparent via-[#FF7723] to-[#ffffe3]"
        />
      )}

      {/* Compact Studio Telemetry Header */}
      <div className="flex items-center justify-between border-b border-dashed border-[#ffffe3]/12 px-3.5 py-2 font-mono-tech text-[10px] uppercase tracking-[0.12em]">
        <span className="flex items-center gap-2 text-[#ffffe3]/60">
          <span
            className={`inline-block h-1.5 w-1.5 rounded-full transition-all duration-150 ${
              isTyping
                ? "bg-[#FF7723] scale-125 shadow-[0_0_8px_#FF7723]"
                : focused
                ? "bg-[#FF7723]"
                : "bg-[#767676]"
            }`}
          />
          <span>
            {isTyping
              ? "MENCATAT GAYA..."
              : focused
              ? "SIAP MENGETIK"
              : "CATATAN GAYA // OPSIONAL"}
          </span>
        </span>

        <div className="flex items-center gap-2.5">
          {/* 4-Bar Reactive Studio Waveform Meter */}
          <div className="flex h-3 items-end gap-[2px]" aria-hidden="true">
            {[0, 1, 2, 3].map((bar) => (
              <motion.span
                key={`${bar}-${isTyping ? keyPulseTick % 3 : "idle"}`}
                animate={
                  shouldReduce
                    ? { height: 4 }
                    : isTyping
                    ? {
                        height: [
                          4,
                          6 + ((keyPulseTick + bar * 3) % 7),
                          4,
                        ],
                      }
                    : { height: focused ? 5 : 3 }
                }
                transition={{ duration: 0.2, ease: "easeOut" }}
                className={`w-[2px] rounded-full ${
                  isTyping ? "bg-[#FF7723]" : "bg-[#ffffe3]/35"
                }`}
              />
            ))}
          </div>

          <span className="tabular-nums text-[#ffffe3]/60">
            {value.length}/{maxLength}
          </span>
        </div>
      </div>

      {/* Native Textarea (Zero Input Latency) */}
      <textarea
        placeholder={placeholder}
        maxLength={maxLength}
        value={value}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          setIsTyping(false);
        }}
        onChange={(e) => {
          const next = e.target.value;
          onChange(next);
          triggerKeystrokeEffects(next.length);
        }}
        className="h-[88px] w-full resize-none bg-transparent px-3.5 py-3 text-[16px] text-[#ffffe3] placeholder:text-[#ffffe3]/40 focus:outline-none"
      />

      {/* Rising Micro-Sparks along bottom rail */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-6 bottom-2 h-6 w-20"
      >
        <AnimatePresence>
          {sparks.map((s) => (
            <motion.span
              key={s.id}
              initial={{ opacity: 0.95, y: 0, x: s.offsetX, scale: 1 }}
              animate={{ opacity: 0, y: -18, x: s.offsetX, scale: 0.3 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className={`absolute bottom-0 left-1/2 h-1 w-1 rounded-full ${
                s.isAccent
                  ? "bg-[#FF7723] shadow-[0_0_6px_#FF7723]"
                  : "bg-[#ffffe3]"
              }`}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Bottom Live Length Progress Bar */}
      <div className="relative h-[2px] w-full bg-[#ffffe3]/10">
        <motion.div
          animate={{ width: `${ratio}%` }}
          transition={{ duration: 0.16, ease: "easeOut" }}
          className={`h-full transition-colors ${
            isTyping ? "bg-[#ffffe3]" : "bg-[#FF7723]"
          }`}
        />
      </div>
    </motion.div>
  );
}
