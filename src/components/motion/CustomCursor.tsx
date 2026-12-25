"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type CursorMode =
  | "default"
  | "pointer"
  | "cta"
  | "service"
  | "product"
  | "cad"
  | "cad-link"
  | "hidden";

type RouteCursorTheme =
  | "home"
  | "booking"
  | "gallery"
  | "auth"
  | "reservations"
  | "admin"
  | "error";

interface ClickPulse {
  id: number;
  x: number;
  y: number;
  isCad: boolean;
  theme: RouteCursorTheme;
}

function resolveRouteTheme(pathname: string | null): RouteCursorTheme {
  if (!pathname || pathname === "/") return "home";
  if (pathname.startsWith("/booking")) return "booking";
  if (pathname.startsWith("/gallery") || pathname.startsWith("/products")) return "gallery";
  if (pathname.startsWith("/login") || pathname.startsWith("/register")) return "auth";
  if (pathname.startsWith("/reservations")) return "reservations";
  if (pathname.startsWith("/admin")) return "admin";
  return "error";
}

function getCoreDotClass(
  mode: CursorMode,
  theme: RouteCursorTheme,
  hasBadge: boolean
): string {
  if (mode === "cad" || mode === "cad-link") {
    return "h-2.5 w-2.5 bg-[#fa3600]";
  }
  if (hasBadge) {
    return "h-2 w-2 scale-0 opacity-0";
  }

  switch (theme) {
    case "booking":
      return mode === "pointer"
        ? "h-2 w-2 rotate-45 scale-125 bg-[#ffffe3] shadow-[0_0_8px_#FF7723]"
        : "h-2 w-2 bg-[#FF7723]";
    case "gallery":
      return mode === "pointer"
        ? "h-2 w-2 rounded-full scale-125 bg-[#ffffe3]"
        : "h-1.5 w-1.5 rounded-full bg-[#ffffe3]";
    case "auth":
      return mode === "pointer"
        ? "h-2 w-2 rotate-45 bg-[#EB0004] shadow-[0_0_8px_#EB0004]"
        : "h-1.5 w-1.5 bg-[#EB0004]";
    case "reservations":
      return mode === "pointer"
        ? "h-2 w-2 scale-125 bg-[#ffffe3]"
        : "h-2 w-2 bg-[#ff6200]";
    case "admin":
      return mode === "pointer"
        ? "h-2.5 w-2.5 rounded-full scale-110 bg-[#ceeec6] shadow-[0_0_8px_#00cf78]"
        : "h-2 w-2 rounded-full bg-[#00cf78]";
    case "error":
      return mode === "pointer"
        ? "h-2.5 w-2.5 bg-[#ffffe3]"
        : "h-2 w-2 bg-[#ea301f] shadow-[0_0_8px_#ea301f]";
    case "home":
    default:
      return mode === "pointer"
        ? "h-2 w-2 scale-125 bg-[#ffffe3]"
        : "h-2 w-2 bg-[#ea301f]";
  }
}

function getPulseClass(isCad: boolean, theme: RouteCursorTheme): string {
  if (isCad) return "border-[#fa3600]";
  switch (theme) {
    case "booking":
      return "rotate-45 border-[#FF7723]";
    case "gallery":
      return "rounded-full border-[#ffffe3]";
    case "auth":
      return "border-dashed border-[#EB0004]";
    case "reservations":
      return "border-[#ff6200]";
    case "admin":
      return "rounded-full border-[#00cf78]";
    case "error":
      return "border-[#ea301f] shadow-[0_0_12px_#ea301f]";
    case "home":
    default:
      return "rounded-full border-[#ea301f]";
  }
}

function OuterReticle({
  theme,
  mode,
  pressed,
}: {
  theme: RouteCursorTheme;
  mode: CursorMode;
  pressed: boolean;
}) {
  const isPointer = mode === "pointer";
  const pressScale = pressed ? "scale-75" : "scale-100";

  if (mode === "cad-link") {
    return (
      <div
        className={`flex h-7 w-7 items-center justify-center border border-[#fa3600] bg-[#fa3600]/10 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] ${pressScale}`}
      />
    );
  }

  switch (theme) {
    /* /booking — Utopia Tokyo Red/Amber Bracket Reticle [ · ] */
    case "booking":
      return (
        <div
          className={`relative flex items-center justify-between transition-all duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] ${pressScale} ${
            isPointer ? "h-9 w-11" : "h-7 w-8"
          }`}
        >
          <span
            className={`font-mono-tech text-[15px] leading-none font-bold transition-colors ${
              isPointer ? "text-[#ffffe3]" : "text-[#FF7723]"
            }`}
          >
            [
          </span>
          <span
            className={`font-mono-tech text-[15px] leading-none font-bold transition-colors ${
              isPointer ? "text-[#ffffe3]" : "text-[#FF7723]"
            }`}
          >
            ]
          </span>
        </div>
      );

    /* /gallery — Jiro Sericamask Frosted Glass Aperture Lens */
    case "gallery":
      return (
        <div
          className={`flex items-center justify-center rounded-full border backdrop-blur-[2px] transition-all duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${pressScale} ${
            isPointer
              ? "h-12 w-12 border-[#ffffe3]/80 bg-white/[0.12] shadow-[0_0_18px_rgba(255,255,227,0.18)]"
              : "h-9 w-9 border-white/35 bg-white/[0.05]"
          }`}
        >
          {isPointer && (
            <span className="h-5 w-5 rounded-full border border-white/30" />
          )}
        </div>
      );

    /* /login & /register — Kala Web Studio 1px Dashed Diamond/Square Target */
    case "auth":
      return (
        <div
          className={`flex items-center justify-center border border-dashed transition-all duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${pressScale} ${
            isPointer
              ? "h-9 w-9 rotate-45 border-[#EB0004] bg-[#EB0004]/12"
              : "h-7 w-7 border-[#EB0004]/75 bg-transparent"
          }`}
        >
          {!isPointer && (
            <span className="font-mono-tech text-[8px] text-[#dfdfdf]/45">+</span>
          )}
        </div>
      );

    /* /reservations — Brass Hands Corner L-Bracket Plate + Diagonal Hatch */
    case "reservations":
      return (
        <div
          style={
            isPointer
              ? {
                  backgroundImage:
                    "repeating-linear-gradient(135deg, rgba(255,98,0,0.22) 0px, rgba(255,98,0,0.22) 1px, transparent 1px, transparent 4px)",
                }
              : undefined
          }
          className={`relative flex items-center justify-center border transition-all duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] ${pressScale} ${
            isPointer
              ? "h-9 w-9 border-[#ff6200]"
              : "h-7 w-7 border-[#ff6200]/55"
          }`}
        >
          <span className="absolute -top-0.5 -left-0.5 h-1.5 w-1.5 border-t border-l border-[#ffffe3]" />
          <span className="absolute -bottom-0.5 -right-0.5 h-1.5 w-1.5 border-b border-r border-[#ffffe3]" />
        </div>
      );

    /* /admin — ThisIsFC88 Organic Neon Mint Ring */
    case "admin":
      return (
        <div
          className={`flex items-center justify-center border-2 transition-all duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${pressScale} ${
            isPointer
              ? "h-10 w-10 -rotate-6 rounded-[16px_22px_15px_20px] border-[#ceeec6] bg-[#00cf78]/15"
              : "h-7 w-7 rounded-[12px_16px_11px_15px] border-[#00cf78]/75 bg-transparent"
          }`}
        />
      );

    /* 404 / Error — Utopia Cyber Dual-Layer Glitch Square */
    case "error":
      return (
        <div
          className={`relative flex items-center justify-center transition-all duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] ${pressScale} ${
            isPointer ? "h-10 w-10" : "h-7 w-7"
          }`}
        >
          <span
            className={`absolute inset-0 border transition-colors ${
              isPointer
                ? "border-[#ffffe3] bg-[#ea301f]/20"
                : "border-[#ea301f]/80"
            }`}
          />
          <span className="pointer-events-none absolute inset-0 translate-x-[2px] -translate-y-[2px] border border-[#ff6200]/55" />
        </div>
      );

    /* Home (/) — Elian Kent & DG Cinema Viewfinder Circle */
    case "home":
    default:
      return (
        <div
          className={`flex items-center justify-center rounded-full border transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] ${pressScale} ${
            isPointer
              ? "h-10 w-10 border-[#ea301f] bg-[#ea301f]/12"
              : "h-7 w-7 border-[#ffffe3]/45 bg-transparent"
          }`}
        >
          {mode === "default" && (
            <span className="flex h-full w-full items-center justify-center font-mono-tech text-[8px] text-[#ffffe3]/40">
              +
            </span>
          )}
        </div>
      );
  }
}

/**
 * Custom architectural pointer dengan kepribadian berbeda di setiap halaman:
 * - `/` (Home): Viewfinder Circle Reticle (Elian Kent / DG Cinema)
 * - `/booking`: Bracket Reticle `[ · ]` oranye (Utopia Tokyo)
 * - `/gallery`: Frosted Glass Aperture Lens (Jiro Sericamask)
 * - `/login` & `/register`: Dashed Target Square -> Diamond (Kala Web Studio)
 * - `/reservations`: Corner L-Bracket Plate + Diagonal Hatch (Brass Hands)
 * - `/admin`: Organic Neon Mint Ring (ThisIsFC88)
 * - Error / 404: Dual-Layer Glitch Square (Utopia Cyber)
 *
 * Hanya aktif pada perangkat pointer presisi dan menghormati reduced-motion.
 */
export function CustomCursor() {
  const pathname = usePathname();
  const routeTheme = resolveRouteTheme(pathname);
  const routeThemeRef = useRef<RouteCursorTheme>(routeTheme);

  useEffect(() => {
    routeThemeRef.current = routeTheme;
  }, [routeTheme]);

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

      const interactive = target.closest("a, button, [role='button'], [role='option'], label");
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
      setPulses((prev) => [
        ...prev.slice(-3),
        { id, x: e.clientX, y: e.clientY, isCad, theme: routeThemeRef.current },
      ]);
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

  const hasBadge =
    Boolean(label) &&
    (mode === "cta" || mode === "service" || mode === "product");

  const badgeClass =
    mode === "service"
      ? "border-[#ffffe3] bg-[#ea301f] text-[#ffffe3]"
      : mode === "product"
      ? "border-[#ea301f] bg-[#111111] text-[#ffffe3]"
      : routeTheme === "admin"
      ? "border-[#ceeec6] bg-[#00cf78] text-[#0e1412]"
      : routeTheme === "booking"
      ? "border-[#ffffe3] bg-[#FF7723] text-[#09080a]"
      : routeTheme === "gallery"
      ? "border-white/40 bg-black/75 text-[#ffffe3] backdrop-blur-md"
      : routeTheme === "auth"
      ? "border-dashed border-[#EB0004] bg-[#09080a] text-[#ffffe3]"
      : "border-[#09080a] bg-[#ffffe3] text-[#09080a]";

  return (
    <>
      {/* Titik inti presisi (mengikuti posisi raw pointer tanpa lag) */}
      <motion.div
        aria-hidden="true"
        style={{ x: rawX, y: rawY }}
        className="pointer-events-none fixed top-0 left-0 z-[99999] -translate-x-1/2 -translate-y-1/2"
      >
        <div
          className={`transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] ${
            pressed ? "scale-75" : "scale-100"
          } ${getCoreDotClass(mode, routeTheme, hasBadge)}`}
        />
      </motion.div>

      {/* Cincin reticle / badge dinamis per halaman (spring physics halus) */}
      <motion.div
        aria-hidden="true"
        style={{ x: smoothX, y: smoothY }}
        className="pointer-events-none fixed top-0 left-0 z-[99998] -translate-x-1/2 -translate-y-1/2"
      >
        {hasBadge ? (
          <motion.div
            initial={{ opacity: 0.7, scale: 0.9 }}
            animate={{ opacity: 1, scale: pressed ? 0.92 : 1 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            className={`flex items-center gap-1.5 border px-3 py-1.5 font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em] whitespace-nowrap shadow-lg ${badgeClass}`}
          >
            <span>{label}</span>
          </motion.div>
        ) : mode === "cad" ? null : (
          <OuterReticle theme={routeTheme} mode={mode} pressed={pressed} />
        )}
      </motion.div>

      {/* Architectural click shockwave / pulse matching page cursor persona */}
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
            className="pointer-events-none fixed z-[99997] -translate-x-1/2 -translate-y-1/2"
          >
            <div className={`h-8 w-8 border ${getPulseClass(p.isCad, p.theme)}`} />
          </motion.div>
        ))}
      </AnimatePresence>
    </>
  );
}
