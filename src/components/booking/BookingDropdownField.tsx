"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface BookingDropdownOption {
  value: string;
  label: string;
  badge?: string;
  priceLabel?: string;
}

interface BookingDropdownFieldProps {
  eyebrow: string;
  placeholder: string;
  value: string;
  displayText: string;
  onChange: (value: string) => void;
  options: BookingDropdownOption[];
  wideMenu?: boolean;
}

export function BookingDropdownField({
  eyebrow,
  placeholder,
  value,
  displayText,
  onChange,
  options,
  wideMenu = false,
}: BookingDropdownFieldProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();
  const hasValue = Boolean(value);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("pointerdown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative w-full ${open ? "z-40" : "z-20"}`}>
      {/* Animated Custom Trigger */}
      <motion.button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        whileTap={shouldReduce ? undefined : { scale: 0.985 }}
        onClick={() => setOpen((prev) => !prev)}
        className={`group relative flex h-[54px] w-full cursor-pointer items-center justify-between gap-2 border bg-[#09080a] pl-3.5 pr-1.5 text-left transition-all duration-200 ${
          open
            ? "border-[#FF7723] shadow-[0_0_24px_rgba(255,119,35,0.22)]"
            : "border-[#ffffe3]/20 hover:border-[#FF7723]/70"
        }`}
      >
        <div className="min-w-0 flex-1">
          <span className="block font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[#FF7723]">
            {eyebrow}
          </span>
          <span
            className={`mt-0.5 block truncate font-sans text-[14px] font-medium ${
              hasValue ? "text-[#ffffe3]" : "text-[#ffffe3]/45"
            }`}
          >
            {hasValue ? displayText : placeholder}
          </span>
        </div>

        {/* Inset Animated Chevron Square */}
        <span
          aria-hidden="true"
          className={`flex h-[36px] w-[36px] shrink-0 items-center justify-center border transition-colors duration-200 ${
            open
              ? "border-[#FF7723] bg-[#FF7723] text-[#09080a]"
              : "border-[#ffffe3]/15 bg-[#1c1a1b] text-[#FF7723] group-hover:border-[#FF7723] group-hover:bg-[#FF7723] group-hover:text-[#09080a]"
          }`}
        >
          <motion.svg
            viewBox="0 0 12 8"
            className="h-2.5 w-3"
            fill="none"
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 24 }}
          >
            <path
              d="M1 1.5L6 6.5L11 1.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.svg>
        </span>
      </motion.button>

      {/* Custom Animated Dark Glass Dropdown Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            initial={
              shouldReduce
                ? { opacity: 1 }
                : { opacity: 0, y: -8, scaleY: 0.94 }
            }
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={
              shouldReduce
                ? { opacity: 0 }
                : { opacity: 0, y: -6, scaleY: 0.96 }
            }
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: "top center" }}
            className={`absolute left-0 top-[calc(100%+6px)] z-50 w-full overflow-hidden border border-[#FF7723]/55 bg-[#0d0c0e]/95 shadow-[0_24px_48px_rgba(0,0,0,0.85),0_0_24px_rgba(255,119,35,0.14)] backdrop-blur-xl ${
              wideMenu ? "sm:min-w-[400px]" : ""
            }`}
          >
            {/* Animated Top Orange Laser Line */}
            <motion.div
              initial={shouldReduce ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="h-[2px] w-full origin-left bg-[#FF7723]"
            />

            {/* Header Status Strip */}
            <div className="flex items-center justify-between border-b border-[#ffffe3]/10 bg-[#141316] px-3.5 py-2 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#a3a3a3]">
              <span>{eyebrow}</span>
              <span className="text-[#FF7723]">{options.length} PILIHAN</span>
            </div>

            {/* Option List */}
            <div className="max-h-[290px] divide-y divide-[#ffffe3]/8 overflow-y-auto">
              {options.map((opt, idx) => {
                const isSelected = opt.value === value;
                return (
                  <motion.button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    initial={shouldReduce ? false : { opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.16,
                      delay: Math.min(idx * 0.02, 0.16),
                    }}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`group/item relative flex w-full cursor-pointer items-center justify-between gap-3 overflow-hidden px-3.5 py-2.5 text-left transition-colors duration-150 ${
                      isSelected
                        ? "bg-[#FF7723]/15 text-[#ffffe3]"
                        : "text-[#d4d4d4] hover:bg-[#FF7723]/10 hover:text-[#ffffe3]"
                    }`}
                  >
                    {/* Left Vertical Highlight Bar */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-[#FF7723] transition-transform duration-150 ${
                        isSelected
                          ? "scale-y-100"
                          : "origin-top scale-y-0 group-hover/item:scale-y-100"
                      }`}
                    />

                    <div className="flex min-w-0 flex-1 items-center gap-2.5 transition-transform duration-150 group-hover/item:translate-x-1">
                      <span className="font-mono-tech text-[10px] font-semibold text-[#FF7723] shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="truncate font-sans text-[13.5px] font-medium">
                        {opt.label}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {opt.badge && (
                        <span className="border border-[#ffffe3]/15 bg-[#1a191c] px-1.5 py-0.5 font-mono-tech text-[10px] uppercase text-[#a3a3a3]">
                          {opt.badge}
                        </span>
                      )}
                      {opt.priceLabel && (
                        <span className="font-mono-tech text-[12px] font-bold text-[#ffffe3] tabular-nums">
                          {opt.priceLabel}
                        </span>
                      )}
                      {isSelected ? (
                        <Check className="h-3.5 w-3.5 text-[#FF7723]" />
                      ) : (
                        <span className="font-mono-tech text-[11px] text-[#FF7723] opacity-0 transition-opacity duration-150 group-hover/item:opacity-100">
                          ↗
                        </span>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
