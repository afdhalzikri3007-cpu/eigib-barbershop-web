"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";

type CursorMode = "default" | "pointer" | "cta" | "service" | "product" | "cad" | "cad-link" | "hidden";

interface ClickPulse {
  id: number;
  x: number;
  y: number;
  isCad: boolean;
}

/**
 * Custom architectural pointer ala website studio profesional.
 * Hanya aktif pada perangkat pointer presisi (desktop mouse/trackpad) dan menghormati reduced-motion.
 * Koordinat X/Y memakai MotionValue + useSpring agar 100% bebas React re-render per frame.
 */
export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<CursorMode>("default");
  const [label, setLabel] = useState<string>("");
  const [pressed, setPressed] = useState(false);
  const [pulses, setPulses] = useState<ClickPulse[]>([]);

  const modeRef = useRef<CursorMode>("default");
  const labelRef = useRef<string>("");
  const pulseIdRef = useRef(0);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const smoothX = useSpring(rawX, { stiffness: 520, damping: 36, mass: 0.35 });
  const smoothY = useSpring(rawY, { stiffness: 520, damping: 36, mass: 0.35 });

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateAvailability = () => {
      const active = finePointer.matches && !reduced.matches;
      setEnabled(active);
      document.documentElement.classList.toggle("has-custom-cursor", active);
    };

    updateAvailability();
    finePointer.addEventListener("change", updateAvailability);
    reduced.addEventListener("change", updateAvailability);

    return () => {
      finePointer.removeEventListener("change", updateAvailability);
      reduced.removeEventListener("change", updateAvailability);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const handleMove = (e: PointerEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (target.closest("input, textarea, select")) {
        if (modeRef.current !== "hidden") {
          modeRef.current = "hidden";
          labelRef.current = "";
          setMode("hidden");
          setLabel("");
        }
        return;
      }

      const customEl = target.closest<HTMLElement>("[data-cursor]");
      if (customEl) {
        let nextMode = (customEl.dataset.cursor as CursorMode) || "pointer";
        const nextLabel = customEl.dataset.cursorLabel || "";
        if (nextMode === "cad" && target.closest("a, button, [role='button']")) {
          nextMode = "cad-link";
        }
        if (modeRef.current !== nextMode || labelRef.current !== nextLabel) {
          modeRef.current = nextMode;
          labelRef.current = nextLabel;
          setMode(nextMode);
          setLabel(nextLabel);
        }
        return;
      }

      const interactive = target.closest("a, button, [role='button'], label");
      const nextMode: CursorMode = interactive ? "pointer" : "default";
      if (modeRef.current !== nextMode || labelRef.current !== "") {
        modeRef.current = nextMode;
        labelRef.current = "";
        setMode(nextMode);
        setLabel("");
      }
    };

    const handleLeave = () => {
      modeRef.current = "hidden";
      setMode("hidden");
    };

    const handleDown = (e: PointerEvent) => {
      setPressed(true);
      const id = ++pulseIdRef.current;
      const isCad =
        modeRef.current === "cad" || modeRef.current === "cad-link";
      setPulses((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY, isCad }]);
      window.setTimeout(() => {
        setPulses((prev) => prev.filter((p) => p.id !== id));
      }, 450);
    };
    const handleUp = () => setPressed(false);

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    window.addEventListener("pointerdown", handleDown, { passive: true });
    window.addEventListener("pointerup", handleUp, { passive: true });

    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled || mode === "hidden") return null;

  const hasBadge = Boolean(label) && (mode === "cta" || mode === "service" || mode === "product");

  return (
    <>
      {/* Titik inti presisi (mengikuti posisi raw pointer tanpa lag) */}
      <motion.div
        aria-hidden="true"
        style={{ x: rawX, y: rawY }}
        className="pointer-events-none fixed top-0 left-0 z-[9999] -translate-x-1/2 -translate-y-1/2"
      >
        <div
          className={`transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] ${
            pressed ? "scale-75" : "scale-100"
          } ${
            mode === "cad" || mode === "cad-link"
              ? "h-2.5 w-2.5 bg-[#fa3600]"
              : mode === "default"
              ? "h-2 w-2 bg-[#ea301f]"
              : hasBadge
              ? "h-2 w-2 scale-0 opacity-0"
              : "h-2 w-2 bg-[#ffffe3] scale-125"
          }`}
        />
      </motion.div>

      {/* Cincin reticle / badge dinamis (spring physics halus) */}
      <motion.div
        aria-hidden="true"
        style={{ x: smoothX, y: smoothY }}
        className="pointer-events-none fixed top-0 left-0 z-[9998] -translate-x-1/2 -translate-y-1/2"
      >
        {hasBadge ? (
          <motion.div
            initial={{ opacity: 0.7, scale: 0.9 }}
            animate={{ opacity: 1, scale: pressed ? 0.92 : 1 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            className={`flex items-center gap-1.5 border px-3 py-1.5 font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em] whitespace-nowrap shadow-lg ${
              mode === "service"
                ? "border-[#ffffe3] bg-[#ea301f] text-[#ffffe3]"
                : mode === "product"
                ? "border-[#ea301f] bg-[#111111] text-[#ffffe3]"
                : "border-[#09080a] bg-[#ffffe3] text-[#09080a]"
            }`}
          >
            <span>{label}</span>
          </motion.div>
        ) : mode === "cad" ? null : (
          <div
            className={`flex items-center justify-center border transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] ${
              pressed ? "scale-75" : "scale-100"
            } ${
              mode === "cad-link"
                ? "h-7 w-7 border-[#fa3600] bg-[#fa3600]/10"
                : mode === "pointer"
                ? "h-10 w-10 rounded-full border-[#ea301f] bg-[#ea301f]/12"
                : "h-7 w-7 rounded-full border-[#ffffe3]/45 bg-transparent"
            }`}
          >
            {mode === "default" && (
              <span className="h-full w-full flex items-center justify-center font-mono-tech text-[8px] text-[#ffffe3]/40">
                +
              </span>
            )}
          </div>
        )}
      </motion.div>

      {/* Architectural click shockwave / crosshair burst */}
      <AnimatePresence>
        {pulses.map((p) => (
          <motion.div
            key={p.id}
            aria-hidden="true"
            initial={{ opacity: 0.9, scale: 0.3 }}
            animate={{ opacity: 0, scale: 2.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: [0.23, 1, 0.32, 1] }}
            style={{ left: p.x, top: p.y }}
            className="pointer-events-none fixed z-[9997] -translate-x-1/2 -translate-y-1/2"
          >
            <div
              className={`h-8 w-8 border ${
                p.isCad
                  ? "border-[#fa3600]"
                  : "rounded-full border-[#ea301f]"
              }`}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </>
  );
}
