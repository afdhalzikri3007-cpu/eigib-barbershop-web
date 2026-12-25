"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export interface KalaSelectOption {
  value: string;
  label: string;
  hint?: string;
}

export function KalaFieldLabel({
  htmlFor,
  label,
  required,
  optional,
  rightSlot,
}: {
  htmlFor?: string;
  label: string;
  required?: boolean;
  optional?: boolean;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <label
        htmlFor={htmlFor}
        className="block font-mono-tech text-xs sm:text-[13px] tracking-[0.03em] text-[#dfdfdf]"
      >
        {label}{" "}
        {required && <span className="text-[#EB0004]">*</span>}
        {optional && !required && (
          <span className="text-[#EB0004]">(opsional)</span>
        )}
      </label>
      {rightSlot}
    </div>
  );
}

export function KalaTogglePill({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`group inline-flex min-h-[44px] items-center gap-2 border-b border-dashed pb-1 font-mono-tech text-xs transition-colors ${
        checked
          ? "border-[#EB0004] text-[#dfdfdf]"
          : "border-[#767676]/50 text-[#767676] hover:border-[#EB0004]/70 hover:text-[#dfdfdf]"
      }`}
    >
      <span
        aria-hidden="true"
        className={`text-sm leading-none transition-transform duration-150 ${
          checked
            ? "text-[#EB0004] scale-110"
            : "text-[#767676]/60 group-hover:text-[#EB0004]"
        }`}
      >
        {checked ? "●" : "○"}
      </span>
      <span>{label}</span>
    </button>
  );
}

/**
 * Custom Animated Dropdown terinspirasi Kala Web Studio (trykala.com):
 * Trigger garis bawah murni + popover hitam 1px dashed #767676 + highlight #EB0004 (tanpa highlight biru OS).
 */
export function KalaSelect({
  id,
  label,
  required,
  optional,
  value,
  onChange,
  options,
  placeholder = "Pilih opsi...",
  className = "",
}: {
  id?: string;
  label?: string;
  required?: boolean;
  optional?: boolean;
  value: string;
  onChange: (value: string) => void;
  options: KalaSelectOption[];
  placeholder?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    width: number;
    placement: "bottom" | "top";
  } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  const updateCoords = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const placement: "bottom" | "top" =
      spaceBelow < 240 && rect.top > spaceBelow ? "top" : "bottom";
    setCoords({
      top: placement === "bottom" ? rect.bottom + 6 : rect.top - 6,
      left: rect.left,
      width: rect.width,
      placement,
    });
  }, []);

  function handleToggle() {
    if (!open) {
      updateCoords();
      setOpen(true);
    } else {
      setOpen(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inRoot = rootRef.current?.contains(target);
      const inMenu = menuRef.current?.contains(target);
      if (!inRoot && !inMenu) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const handleReposition = () => {
      updateCoords();
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [open, updateCoords]);

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      {label && (
        <KalaFieldLabel
          htmlFor={id}
          label={label}
          required={required}
          optional={optional}
        />
      )}

      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={handleToggle}
        className={`mt-1.5 flex min-h-[44px] w-full items-center justify-between gap-3 rounded-none border-0 border-b bg-transparent py-2 font-mono-tech text-sm sm:text-base transition-colors focus:outline-none ${
          open
            ? "border-[#EB0004] text-[#dfdfdf]"
            : "border-[#767676] text-[#dfdfdf] hover:border-[#dfdfdf]"
        }`}
      >
        <span
          className={`truncate text-left ${
            selectedOption ? "text-[#dfdfdf]" : "text-[#767676]"
          }`}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180 text-[#EB0004]" : "text-[#767676]"
          }`}
        />
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && coords && (
              <motion.ul
                ref={menuRef}
                role="listbox"
                initial={{
                  opacity: 0,
                  y: coords.placement === "bottom" ? -6 : 6,
                  scaleY: 0.96,
                }}
                animate={{ opacity: 1, y: 0, scaleY: 1 }}
                exit={{
                  opacity: 0,
                  y: coords.placement === "bottom" ? -4 : 4,
                  scaleY: 0.96,
                }}
                transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  position: "fixed",
                  top: coords.placement === "bottom" ? coords.top : undefined,
                  bottom:
                    coords.placement === "top"
                      ? window.innerHeight - coords.top
                      : undefined,
                  left: coords.left,
                  width: coords.width,
                  transformOrigin:
                    coords.placement === "bottom" ? "top" : "bottom",
                }}
                className="z-[9000] max-h-60 overflow-y-auto border border-dashed border-[#767676] bg-[#070707] py-1 shadow-[0_22px_50px_rgba(0,0,0,0.95)]"
              >
            {options.length === 0 ? (
              <li className="px-4 py-3 font-mono-tech text-xs text-[#767676]">
                Tidak ada opsi tersedia.
              </li>
            ) : (
              options.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <li key={opt.value} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                      }}
                      className={`group flex min-h-[42px] w-full items-center justify-between gap-3 border-b border-dashed px-4 py-2 text-left font-mono-tech text-xs sm:text-sm transition-colors last:border-b-0 ${
                        isSelected
                          ? "border-[#EB0004]/60 bg-[#EB0004]/10 text-[#dfdfdf]"
                          : "border-[#767676]/25 text-[#a3a3a3] hover:border-[#EB0004]/50 hover:bg-white/[0.04] hover:text-[#dfdfdf]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <span
                          aria-hidden="true"
                          className={`text-xs ${
                            isSelected
                              ? "text-[#EB0004]"
                              : "text-[#767676]/40 group-hover:text-[#EB0004]"
                          }`}
                        >
                          {isSelected ? "●" : "○"}
                        </span>
                        <span className="truncate">{opt.label}</span>
                      </span>
                      {opt.hint && (
                        <span className="shrink-0 font-mono-tech text-[11px] text-[#767676] group-hover:text-[#dfdfdf]">
                          {opt.hint}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })
            )}
              </motion.ul>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
