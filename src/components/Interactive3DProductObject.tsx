"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import Image from "next/image";
import { useRef, useState } from "react";

export type HairCareObjectKind = "powder" | "serum" | "tonic" | "pomade" | "clay";

export interface ProductObjectInput {
  id: number;
  name: string;
  category: string;
  image_url: string | null;
}

export function resolveHairCareKind(product: ProductObjectInput): HairCareObjectKind {
  const key = `${product.category} ${product.name}`.toLowerCase();
  if (key.includes("powder") || key.includes("dust")) return "powder";
  if (key.includes("serum") || key.includes("vitamin") || key.includes("oil")) return "serum";
  if (key.includes("tonic") || key.includes("menthol") || key.includes("spray")) return "tonic";
  if (key.includes("clay")) return "clay";
  return "pomade";
}

export function resolveProductVisualSrc(product: ProductObjectInput): {
  src: string;
  hasAlphaCutout: boolean;
} {
  if (product.image_url) {
    return { src: product.image_url, hasAlphaCutout: false };
  }
  const kind = resolveHairCareKind(product);
  switch (kind) {
    case "powder":
      return { src: "/images/prod-powder.png", hasAlphaCutout: false };
    case "serum":
      return { src: "/images/prod-serum.png", hasAlphaCutout: true };
    case "tonic":
      return { src: "/images/prod-tonic.png", hasAlphaCutout: true };
    case "clay":
      return { src: "/images/prod-clay.png", hasAlphaCutout: false };
    case "pomade":
    default:
      return { src: "/images/prod-pomade.png", hasAlphaCutout: false };
  }
}

const KIND_ACCENT: Record<HairCareObjectKind, { hex: string; label: string; actionText: string }> = {
  powder: { hex: "#ff6200", label: "25G TEXTURE · 3D", actionText: "KLIK: PUFF VOLUME" },
  serum: { hex: "#f59e0b", label: "ELIXIR VITAMIN · 3D", actionText: "KLIK: TETES SERUM" },
  tonic: { hex: "#00cf78", label: "COOL MENTHOL · 3D", actionText: "KLIK: SPRAY MIST" },
  clay: { hex: "#ea301f", label: "MATTE APOTHECARY · 3D", actionText: "KLIK: PUTAR 360°" },
  pomade: { hex: "#ff6200", label: "HOLD PRO 100ML · 3D", actionText: "KLIK: PUTAR 360°" },
};

interface ParticleBurst {
  id: number;
  kind: HairCareObjectKind;
}

/**
 * Objek Produk Hair Care 3D Interaktif (sejajar dengan konsep `Interactive3DShears`):
 * - Cursor-Driven 3D Tilt & Turn: kursor menggerakkan sudut 3D objek + halo pencahayaan + viewfinder `+`
 * - Product-Specific Tactile Click Reaction:
 *   · Tonic -> Spray atomizer mint mist
 *   · Serum -> Dropper elixir pulse
 *   · Powder -> Cloud matte texture puff
 *   · Pomade / Clay -> 360° showcase spin + rim sheen sweep
 */
export function Interactive3DProductObject({
  product,
  size = "lg",
  interactive = true,
}: {
  product: ProductObjectInput;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
}) {
  const shouldReduce = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [bursts, setBursts] = useState<ParticleBurst[]>([]);
  const [clickCount, setClickCount] = useState(0);

  const kind = resolveHairCareKind(product);
  const meta = KIND_ACCENT[kind];
  const { src, hasAlphaCutout } = resolveProductVisualSrc(product);

  // Cursor-driven 3D tilt (zero React re-renders per pointermove)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothRotateY = useSpring(
    useTransform(mouseX, [-0.5, 0.5], [-28, 28]),
    { stiffness: 185, damping: 20, mass: 0.55 }
  );
  const smoothRotateX = useSpring(
    useTransform(mouseY, [-0.5, 0.5], [16, -16]),
    { stiffness: 200, damping: 22, mass: 0.5 }
  );
  const glowX = useSpring(useTransform(mouseX, [-0.5, 0.5], [-18, 18]), {
    stiffness: 180,
    damping: 22,
  });
  const glowY = useSpring(useTransform(mouseY, [-0.5, 0.5], [-14, 14]), {
    stiffness: 180,
    damping: 22,
  });

  // Imperative click animation values
  const clickSpinY = useMotionValue(0);
  const clickBounceY = useMotionValue(0);
  const clickSquashScale = useMotionValue(1);

  const combinedRotateY = useTransform(
    [smoothRotateY, clickSpinY],
    ([tilt, spin]: number[]) => (tilt ?? 0) + (spin ?? 0)
  );

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!interactive || shouldReduce || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width - 0.5;
    const ry = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(Math.max(-0.5, Math.min(0.5, rx)));
    mouseY.set(Math.max(-0.5, Math.min(0.5, ry)));
  }

  function handlePointerLeave() {
    setHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  }

  function triggerObjectAction() {
    if (!interactive || shouldReduce) return;
    setClickCount((c) => c + 1);

    if (kind === "pomade" || kind === "clay") {
      animate(clickSpinY, [0, 360], {
        duration: 0.72,
        ease: [0.22, 1, 0.36, 1],
      }).then(() => clickSpinY.set(0));
      animate(clickBounceY, [0, -14, 0], { duration: 0.55, ease: "easeOut" });
    } else if (kind === "tonic") {
      animate(clickSquashScale, [1, 0.93, 1.04, 1], { duration: 0.4 });
      animate(clickBounceY, [0, 4, -8, 0], { duration: 0.45 });
    } else if (kind === "powder") {
      animate(clickBounceY, [0, -18, 2, 0], { duration: 0.5, ease: "easeOut" });
    } else {
      animate(clickBounceY, [0, -10, 0], { duration: 0.45, ease: "easeOut" });
      animate(clickSpinY, [0, 18, -12, 0], { duration: 0.5 });
    }

    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev.slice(-3), { id, kind }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 680);
  }

  if (size === "sm") {
    return (
      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-[#0b0a0c]">
        <Image
          src={src}
          alt={product.name}
          width={56}
          height={56}
          style={
            hasAlphaCutout
              ? undefined
              : {
                  WebkitMaskImage:
                    "radial-gradient(circle at 50% 50%, #000 58%, transparent 96%)",
                  maskImage:
                    "radial-gradient(circle at 50% 50%, #000 58%, transparent 96%)",
                }
          }
          className="h-full w-full object-contain p-0.5"
        />
      </div>
    );
  }

  const boxDims =
    size === "lg"
      ? "h-[235px] w-[215px] sm:h-[260px] sm:w-[240px]"
      : "h-[144px] w-[144px]";

  return (
    <div
      ref={containerRef}
      style={{ perspective: 950 }}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => interactive && setHovered(true)}
      onPointerLeave={handlePointerLeave}
      onClick={interactive ? triggerObjectAction : undefined}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? `${product.name} — ${meta.actionText}` : product.name}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                triggerObjectAction();
              }
            }
          : undefined
      }
      data-cursor={interactive ? "cta" : undefined}
      data-cursor-label={interactive ? meta.actionText : undefined}
      className={`group/obj relative flex ${boxDims} items-center justify-center select-none ${
        interactive ? "cursor-pointer focus:outline-none" : ""
      }`}
    >
      {/* Calibration Viewfinder Dashed Frame on Spotlight Stage */}
      {size === "lg" && interactive && (
        <div
          aria-hidden="true"
          style={{
            borderColor: hovered ? meta.hex : "rgba(118,118,118,0.28)",
          }}
          className={`pointer-events-none absolute inset-0 border border-dashed transition-all duration-300 ${
            hovered ? "opacity-95 scale-100" : "opacity-45 scale-95"
          }`}
        >
          <span style={{ color: meta.hex }} className="absolute -top-2 -left-1.5 font-mono-tech text-[10px]">
            +
          </span>
          <span style={{ color: meta.hex }} className="absolute -top-2 -right-1.5 font-mono-tech text-[10px]">
            +
          </span>
          <span style={{ color: meta.hex }} className="absolute -bottom-2 -left-1.5 font-mono-tech text-[10px]">
            +
          </span>
          <span style={{ color: meta.hex }} className="absolute -bottom-2 -right-1.5 font-mono-tech text-[10px]">
            +
          </span>

          <div
            className={`absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono-tech text-[9px] uppercase tracking-[0.14em] transition-all duration-200 ${
              hovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"
            }`}
            style={{ color: meta.hex }}
          >
            {meta.label} {clickCount > 0 ? `· ×${clickCount}` : ""}
          </div>
        </div>
      )}

      {/* Ambient Depth Aura Following Pointer */}
      <motion.div
        aria-hidden="true"
        style={shouldReduce ? undefined : { x: glowX, y: glowY }}
        animate={{
          scale: hovered ? 1.18 : 0.96,
          opacity: hovered ? 0.52 : 0.24,
        }}
        transition={{ duration: 0.26 }}
        className="pointer-events-none absolute h-40 w-40 rounded-full blur-2xl"
      >
        <div
          style={{
            background: `radial-gradient(circle, ${meta.hex}75 0%, transparent 72%)`,
          }}
          className="h-full w-full rounded-full"
        />
      </motion.div>

      {/* Product-Specific Click Particle Bursts */}
      <AnimatePresence>
        {bursts.map((b) => (
          <div
            key={b.id}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
          >
            <motion.span
              initial={{ opacity: 0.95, scale: 0.35 }}
              animate={{ opacity: 0, scale: 1.75 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
              style={{ borderColor: meta.hex }}
              className="absolute h-24 w-24 rounded-full border-2"
            />
            {(b.kind === "tonic" || b.kind === "powder" || b.kind === "serum") &&
              [-24, -10, 0, 12, 26].map((dx, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0.95, x: dx * 0.3, y: -18, scale: 1 }}
                  animate={{
                    opacity: 0,
                    x: dx * 1.4,
                    y: b.kind === "serum" ? 28 + i * 6 : -54 - (i % 3) * 14,
                    scale: b.kind === "powder" ? 2.2 : 0.4,
                  }}
                  transition={{ duration: 0.62, ease: "easeOut" }}
                  style={{
                    backgroundColor: meta.hex,
                    boxShadow: `0 0 8px ${meta.hex}`,
                  }}
                  className="absolute h-1.5 w-1.5 rounded-full"
                />
              ))}
          </div>
        ))}
      </AnimatePresence>

      {/* 3D Rotatable Product Image */}
      <motion.div
        style={
          shouldReduce
            ? undefined
            : {
                rotateY: combinedRotateY,
                rotateX: smoothRotateX,
                y: clickBounceY,
                scale: clickSquashScale,
                transformStyle: "preserve-3d",
              }
        }
        className="relative z-10 flex h-full w-full items-center justify-center p-2 will-change-transform"
      >
        <Image
          src={src}
          alt={product.name}
          width={size === "lg" ? 240 : 140}
          height={size === "lg" ? 240 : 140}
          priority={size === "lg"}
          style={
            hasAlphaCutout
              ? undefined
              : {
                  WebkitMaskImage:
                    "radial-gradient(ellipse 74% 80% at 50% 50%, #000 58%, transparent 97%)",
                  maskImage:
                    "radial-gradient(ellipse 74% 80% at 50% 50%, #000 58%, transparent 97%)",
                }
          }
          className={`max-h-full max-w-full object-contain transition-transform duration-300 ${
            hasAlphaCutout
              ? "drop-shadow-[0_22px_28px_rgba(0,0,0,0.75)]"
              : "drop-shadow-[0_18px_24px_rgba(0,0,0,0.65)]"
          } ${hovered ? "scale-105" : "scale-100"}`}
        />
      </motion.div>
    </div>
  );
}
