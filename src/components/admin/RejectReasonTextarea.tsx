"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

interface RejectReasonKineticTextareaProps {
  value: string;
  onChange: (nextValue: string) => void;
  placeholder?: string;
  className?: string;
}

/**
 * Textarea khusus modal Tolak Bukti Transfer dengan:
 * 1) Efek karakter baru muncul (keystroke pulse + floating char badge + sweep line)
 * 2) Efek selesai 1 kata (deteksi kata lengkap saat spasi/tanda baca + animasi badge & shockwave)
 */
export function RejectReasonKineticTextarea({
  value,
  onChange,
  placeholder = "Tulis alasan penolakan...",
  className = "",
}: RejectReasonKineticTextareaProps) {
  const shouldReduce = useReducedMotion();
  const prevValueRef = useRef(value);
  const clearCharTimerRef = useRef<number | null>(null);
  const clearWordTimerRef = useRef<number | null>(null);

  const [charPulse, setCharPulse] = useState<{ id: number; ch: string } | null>(null);
  const [wordBurst, setWordBurst] = useState<{ id: number; word: string } | null>(null);
  const tickRef = useRef(0);

  useEffect(() => {
    return () => {
      if (clearCharTimerRef.current) window.clearTimeout(clearCharTimerRef.current);
      if (clearWordTimerRef.current) window.clearTimeout(clearWordTimerRef.current);
    };
  }, []);

  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;

  function handleTextChange(nextVal: string) {
    const prevVal = prevValueRef.current;
    prevValueRef.current = nextVal;
    onChange(nextVal);

    if (shouldReduce) return;

    if (nextVal.length > prevVal.length) {
      const added = nextVal.slice(prevVal.length);
      const lastChar = added.slice(-1);
      tickRef.current += 1;
      const tickId = tickRef.current;

      // 1. Efek pada karakter yang baru muncul
      setCharPulse({
        id: tickId,
        ch: lastChar === " " ? "SPASI" : lastChar === "\n" ? "ENTER" : lastChar,
      });
      if (clearCharTimerRef.current) window.clearTimeout(clearCharTimerRef.current);
      clearCharTimerRef.current = window.setTimeout(() => setCharPulse(null), 750);

      // 2. Efek ketika 1 kata selesai diketik (spasi / tanda baca setelah huruf)
      if (/[\s.,!?;:\n]$/.test(nextVal) && !/[\s.,!?;:\n]$/.test(prevVal)) {
        const words = nextVal.trim().split(/\s+/);
        const lastWord = words[words.length - 1]?.replace(/[.,!?;:]+$/, "");
        if (lastWord && lastWord.length >= 2) {
          setWordBurst({ id: tickId, word: lastWord });
          if (clearWordTimerRef.current) window.clearTimeout(clearWordTimerRef.current);
          clearWordTimerRef.current = window.setTimeout(() => setWordBurst(null), 1350);
        }
      }
    }
  }

  return (
    <div className="relative">
      {/* Live Keystroke & Word-Completion HUD */}
      <div className="mb-1.5 flex min-h-[24px] flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AnimatePresence mode="popLayout">
            {charPulse && (
              <motion.span
                key={`ch-${charPulse.id}`}
                initial={{ opacity: 0, scale: 1.45, y: 5 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.75, y: -6 }}
                transition={{ type: "spring", stiffness: 520, damping: 22 }}
                className="inline-flex items-center gap-1 border border-[#ea301f]/70 bg-[#ea301f]/20 px-2 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#ff8b80] shadow-[0_0_12px_rgba(234,48,31,0.35)]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#ea301f]" />
                +{charPulse.ch}
              </motion.span>
            )}
          </AnimatePresence>

          <AnimatePresence mode="popLayout">
            {wordBurst && (
              <motion.span
                key={`wd-${wordBurst.id}`}
                initial={{ opacity: 0, scale: 0.8, x: -8 }}
                animate={{ opacity: 1, scale: [1.08, 1], x: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -4 }}
                transition={{ type: "spring", stiffness: 420, damping: 20 }}
                className="inline-flex items-center gap-1.5 border border-[#00cf78]/75 bg-[#00cf78]/15 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#c9f2d8] shadow-[0_0_14px_rgba(0,207,120,0.3)]"
              >
                <span className="text-[#00cf78]">✓</span>
                <span>Kata: &ldquo;{wordBurst.word}&rdquo;</span>
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#7e8a83]">
          {wordCount} Kata · {value.length} Kar
        </span>
      </div>

      {/* Textarea dengan garis laser keystroke di bawah */}
      <div className="relative overflow-hidden">
        <textarea
          rows={4}
          required
          minLength={3}
          value={value}
          onChange={(e) => handleTextChange(e.target.value)}
          placeholder={placeholder}
          className={className}
        />

        {/* Animated bottom underline pulse on every newly typed char */}
        <AnimatePresence>
          {charPulse && !shouldReduce && (
            <motion.span
              key={`line-${charPulse.id}`}
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 1 }}
              animate={{ scaleX: 1, opacity: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-[#ea301f] via-[#ff6b5b] to-[#00cf78]"
            />
          )}
        </AnimatePresence>

        {/* Word-completion perimeter flash */}
        <AnimatePresence>
          {wordBurst && !shouldReduce && (
            <motion.span
              key={`flash-${wordBurst.id}`}
              aria-hidden="true"
              initial={{ opacity: 0.55 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="pointer-events-none absolute inset-0 border border-[#00cf78]/70 bg-[#00cf78]/5"
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
