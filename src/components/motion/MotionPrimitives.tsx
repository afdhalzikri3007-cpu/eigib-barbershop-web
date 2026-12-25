"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

/**
 * Garis progres tipis di tepi atas viewport yang bergerak mulus mengikuti scroll.
 */
export function ScrollProgressLine() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX, transformOrigin: "left" }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-[#ea301f] z-50 pointer-events-none"
      aria-hidden="true"
    />
  );
}

/**
 * Teks tautan dua lapis bergaya Mugen Studio & Elian Kent:
 * meluncur vertikal saat pointer diarahkan di desktop (@media hover: hover).
 */
export function RollingLink({
  href,
  label,
  className = "",
  onClick,
}: {
  href: string;
  label: string;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`rolling-link relative inline-flex overflow-hidden leading-none touch-manipulation ${className}`}
    >
      <span className="rolling-top block transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]">
        {label}
      </span>
      <span
        aria-hidden="true"
        className="rolling-bottom absolute inset-0 block translate-y-full text-[#ea301f] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
      >
        {label}
      </span>
    </Link>
  );
}

/**
 * Per-character kinetic split-text roll ala Elian Kent:
 * Setiap huruf meluncur vertikal bergelombang saat hover di desktop.
 */
export function KineticSplitText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const chars = Array.from(text);
  return (
    <span className={`kinetic-split inline-flex flex-wrap ${className}`}>
      {chars.map((char, idx) => {
        if (char === " ") {
          return (
            <span key={idx} className="inline-block w-[0.28em]">
              &nbsp;
            </span>
          );
        }
        return (
          <span
            key={idx}
            className="relative inline-block overflow-hidden leading-[1.05]"
          >
            <span
              style={{ transitionDelay: `${Math.min(idx * 14, 180)}ms` }}
              className="kinetic-top inline-block transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)]"
            >
              {char}
            </span>
            <span
              aria-hidden="true"
              style={{ transitionDelay: `${Math.min(idx * 14, 180)}ms` }}
              className="kinetic-bottom absolute inset-0 inline-block translate-y-full text-[#ea301f] transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)]"
            >
              {char}
            </span>
          </span>
        );
      })}
    </span>
  );
}

/**
 * Tanda bidik '+' di keempat sudut kontainer ala Elian Kent & DG Cinema.
 */
export function ViewfinderCrosshairs({
  colorClass = "text-[#ffffe3]/50",
}: {
  colorClass?: string;
}) {
  return (
    <>
      <span
        aria-hidden="true"
        className={`vf-corner pointer-events-none select-none absolute -top-2.5 -left-1.5 font-mono-tech text-xs leading-none transition-[color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${colorClass}`}
      >
        +
      </span>
      <span
        aria-hidden="true"
        className={`vf-corner pointer-events-none select-none absolute -top-2.5 -right-1.5 font-mono-tech text-xs leading-none transition-[color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${colorClass}`}
      >
        +
      </span>
      <span
        aria-hidden="true"
        className={`vf-corner pointer-events-none select-none absolute -bottom-2.5 -left-1.5 font-mono-tech text-xs leading-none transition-[color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${colorClass}`}
      >
        +
      </span>
      <span
        aria-hidden="true"
        className={`vf-corner pointer-events-none select-none absolute -bottom-2.5 -right-1.5 font-mono-tech text-xs leading-none transition-[color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${colorClass}`}
      >
        +
      </span>
    </>
  );
}

/**
 * Efek scroll-scrubbed statement ala Elian Kent:
 * kalimat besar menyala kata demi kata mengikuti progres scroll ke viewport.
 */
export function ScrollScrubStatement({
  words,
  className = "",
}: {
  words: string[];
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.85", "end 0.45"],
  });

  return (
    <div ref={containerRef} className={className}>
      <p className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.06] tracking-[-0.04em] flex flex-wrap gap-x-3 gap-y-1">
        {words.map((word, index) => {
          const start = index / words.length;
          const end = start + 1 / words.length;
          return (
            <ScrubWord
              key={`${word}-${index}`}
              word={word}
              progress={scrollYProgress}
              range={[start, end]}
              isAccent={index >= words.length - 3}
            />
          );
        })}
      </p>
    </div>
  );
}

function ScrubWord({
  word,
  progress,
  range,
  isAccent = false,
}: {
  word: string;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  range: [number, number];
  isAccent?: boolean;
}) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  const color = useTransform(
    progress,
    [range[0], (range[0] + range[1]) / 2, range[1]],
    isAccent
      ? ["#525252", "#ff6200", "#ffffe3"]
      : ["#636363", "#b8b8a4", "#ffffe3"]
  );
  const y = useTransform(progress, range, [6, 0]);
  return (
    <motion.span
      style={{ opacity, color, y }}
      className="inline-block will-change-transform"
    >
      {word}
    </motion.span>
  );
}

/**
 * Scroll-driven Showcase Split ala Elian Kent (SHOW | CASE):
 * Teks besar kiri & kanan bergerak saling menjauh mengikuti scroll,
 * sementara kartu pusat membesar halus (hanya transform & opacity, 60fps).
 */
export function ShowcaseScrollSplit({
  leftWord,
  rightWord,
  children,
}: {
  leftWord: string;
  rightWord: string;
  children: React.ReactNode;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "end start"],
  });

  const leftX = useTransform(scrollYProgress, [0.1, 0.72], [0, -84]);
  const rightX = useTransform(scrollYProgress, [0.1, 0.72], [0, 84]);
  const leftY = useTransform(scrollYProgress, [0.1, 0.72], [16, -12]);
  const rightY = useTransform(scrollYProgress, [0.1, 0.72], [-12, 16]);
  const centerScale = useTransform(
    scrollYProgress,
    [0.12, 0.52, 0.88],
    [0.94, 1.02, 0.99]
  );
  const centerY = useTransform(scrollYProgress, [0.1, 0.8], [20, -14]);

  return (
    <div
      ref={stageRef}
      className="relative overflow-hidden border-t border-[#ffffe3]/15 bg-[#09080a] py-16 sm:py-24"
    >
      <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-center gap-6 px-4 sm:px-8 lg:px-12">
        <div className="flex w-full items-center justify-center gap-4 sm:gap-10 overflow-hidden">
          <motion.span
            style={shouldReduce ? undefined : { x: leftX, y: leftY }}
            className="hidden md:block font-display text-5xl lg:text-7xl font-bold tracking-[-0.05em] text-[#ffffe3]/25 uppercase select-none will-change-transform"
          >
            {leftWord}
          </motion.span>

          <motion.div
            style={shouldReduce ? undefined : { scale: centerScale, y: centerY }}
            className="w-full max-w-xl will-change-transform"
          >
            {children}
          </motion.div>

          <motion.span
            style={shouldReduce ? undefined : { x: rightX, y: rightY }}
            className="hidden md:block font-display text-5xl lg:text-7xl font-bold tracking-[-0.05em] text-[#ea301f]/45 uppercase select-none will-change-transform"
          >
            {rightWord}
          </motion.span>
        </div>
      </div>
    </div>
  );
}

/**
 * Entrance reveal GPU-only (scale >= 0.95 + translateY, never scale(0)).
 */
export function RevealBlock({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.14 }}
      transition={{
        duration: 0.42,
        delay,
        ease: [0.23, 1, 0.32, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Bottom Progressive Blur ala Mugen Studio & RAWLINE:
 * Efek kaca buram bertahap di tepi bawah viewport agar transisi elemen terasa menyatu.
 */
export function BottomProgressiveBlur() {
  const pathname = usePathname();
  const shouldReduce = useReducedMotion();
  const mounted = useSyncExternalStore(emptySubscribe, getClientMounted, getServerMounted);
  if (pathname?.startsWith("/admin") || (mounted && shouldReduce)) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-14 sm:h-16 select-none"
    >
      <div
        className="absolute inset-0 backdrop-blur-[1.5px]"
        style={{
          maskImage: "linear-gradient(to bottom, transparent 0%, black 60%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 60%)",
        }}
      />
      <div
        className="absolute inset-0 backdrop-blur-[4px]"
        style={{
          maskImage: "linear-gradient(to bottom, transparent 45%, black 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 45%, black 100%)",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#09080a]/75 via-[#09080a]/20 to-transparent" />
    </div>
  );
}

/**
 * Hairline divider draw ala Elian Kent & Astrox:
 * Garis 1px tergambar progresif (scaleX 0 -> 1) saat masuk viewport.
 */
export function ScrollHairline({
  className = "",
  color = "bg-[#ffffe3]/20",
  delay = 0,
}: {
  className?: string;
  color?: string;
  delay?: number;
}) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0, opacity: 0.3 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{ duration: 0.55, delay, ease: [0.23, 1, 0.32, 1] }}
      style={{ transformOrigin: "left" }}
      className={`h-[1px] w-full ${color} ${className}`}
    />
  );
}

/**
 * Optical Exposure Gauge ala DG Cinema:
 * Skala eksposur viewfinder ("3 . . 2 . . 1 . . 0 . . 1 . . 2 . . 3") yang bergeser
 * mengikuti scroll halaman.
 */
export function ParallaxExposureRuler({
  label = "EIGIB // OPTICS",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const rulerX = useTransform(scrollYProgress, [0, 1], [-18, 28]);

  return (
    <div
      ref={ref}
      className={`flex items-center justify-between gap-4 overflow-hidden border-b border-[#ffffe3]/15 pb-3 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#a3a3a3] ${className}`}
    >
      <span className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-[#ffffe3]">
        <span>{label}</span>
      </span>
      <motion.span
        style={shouldReduce ? undefined : { x: rulerX }}
        className="hidden sm:inline-block whitespace-nowrap text-[#737373] will-change-transform"
      >
        3 &middot; &middot; 2 &middot; &middot; 1 &middot; &middot;{" "}
        <span className="text-[#ea301f] font-semibold">0</span> &middot; &middot; 1
        &middot; &middot; 2 &middot; &middot; 3
      </motion.span>
    </div>
  );
}

/**
 * Animated Number Counter ala Mugen Studio (NumberFlow):
 * Menghitung angka dari 0 hingga target saat muncul di layar (sekali saja).
 */
export function ScrollCounter({
  value,
  prefix = "",
  suffix = "",
  format = "id",
  className = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  format?: "id" | "plain";
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: false, amount: 0.2 });
  const shouldReduce = useReducedMotion();

  const formatNum = (n: number) =>
    format === "id" ? Math.round(n).toLocaleString("id-ID") : String(Math.round(n));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (shouldReduce) {
      el.textContent = `${prefix}${formatNum(value)}${suffix}`;
      return;
    }
    if (!inView) return;

    const controls = animate(0, value, {
      duration: 0.72,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        if (ref.current) {
          ref.current.textContent = `${prefix}${formatNum(latest)}${suffix}`;
        }
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value, prefix, suffix, format, shouldReduce]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {`${prefix}${formatNum(value)}${suffix}`}
    </span>
  );
}

/**
 * Waterfall Vertical Parallax ala RAWLINE Studio:
 * Memberi pergeseran sumbu Y berbeda per kolom saat di-scroll (GPU transform).
 */
export function WaterfallColumn({
  children,
  columnIndex,
  className = "",
}: {
  children: React.ReactNode;
  columnIndex: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const colMod = columnIndex % 3;
  const range: [number, number] =
    colMod === 0 ? [12, -12] : colMod === 1 ? [-16, 16] : [20, -20];
  const y = useTransform(scrollYProgress, [0, 1], range);

  return (
    <motion.div
      ref={ref}
      style={shouldReduce ? undefined : { y }}
      className={`h-full will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Fanned Card Parallax ala DG Cinema:
 * Menyebarkan dan memiringkan kartu galeri studio secara halus seiring scroll.
 */
export function FannedCard({
  children,
  index,
  className = "",
}: {
  children: React.ReactNode;
  index: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const xRange: [number, number] =
    index === 0 ? [14, -14] : index === 2 ? [-14, 14] : [0, 0];
  const yRange: [number, number] =
    index === 1 ? [-12, 12] : [14, -10];
  const rotRange: [number, number] =
    index === 0 ? [0, -1.6] : index === 2 ? [0, 1.6] : [0, 0];

  const x = useTransform(scrollYProgress, [0.15, 0.85], xRange);
  const y = useTransform(scrollYProgress, [0.15, 0.85], yRange);
  const rotate = useTransform(scrollYProgress, [0.15, 0.85], rotRange);

  return (
    <motion.div
      ref={ref}
      style={shouldReduce ? undefined : { x, y, rotate }}
      className={`h-full will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Page Header Parallax + Optical Exposure Gauge untuk halaman sub-rute
 * (/booking, /reservations, /admin, dll.) agar seluruh website punya ritme scroll sinematik.
 */
export function ScrollParallaxHeader({
  eyebrow,
  title,
  accentWord,
  subtitle,
  exposureLabel = "STUDIO // FRAME",
  action,
  className = "",
}: {
  eyebrow: string;
  title: string;
  accentWord?: string;
  subtitle?: string;
  exposureLabel?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [0, 28]);
  const opacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.48]);

  return (
    <div ref={ref} className={`mb-8 ${className}`}>
      <ParallaxExposureRuler label={exposureLabel} className="mb-5" />
      <motion.div
        style={shouldReduce ? undefined : { y, opacity }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end will-change-transform"
      >
        <div>
          <motion.span
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
            className="inline-block font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#ea301f]"
          >
            {eyebrow}
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.05, ease: [0.23, 1, 0.32, 1] }}
            data-cursor="cta"
            data-cursor-label="EIGIB"
            className="group/parhead relative mt-2 inline-block cursor-default font-display text-3xl sm:text-5xl font-bold tracking-[-0.04em] text-[#ffffe3] uppercase"
          >
            <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/parhead:translate-x-1">
              {title}
            </span>{" "}
            {accentWord && (
              <span className="inline-block font-editorial-italic font-semibold lowercase text-[#ea301f] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/parhead:translate-x-2 group-hover/parhead:text-[#ff7723]">
                {accentWord}
              </span>
            )}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-1 left-0 h-[2px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#ea301f] via-[#ff7723] to-transparent transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/parhead:scale-x-100"
            />
          </motion.h1>
          {subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.1, ease: [0.23, 1, 0.32, 1] }}
              className="mt-2 max-w-2xl text-sm text-[#a3a3a3]"
            >
              {subtitle}
            </motion.p>
          )}
        </div>
        {action && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.12 }}
          >
            {action}
          </motion.div>
        )}
      </motion.div>
      <ScrollHairline className="mt-6" color="bg-[#ffffe3]/15" delay={0.1} />
    </div>
  );
}

/**
 * Scroll-Linked Morph Card untuk Admin Console:
 * Kontainer melakukan morph geometris (border-radius membulat 16px -> tajam 0px, scale 0.96 -> 1, y 20 -> 0)
 * mengikuti posisi scroll viewport + animasi hover & tactile click press.
 */
export function ScrollMorphCard({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center 72%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 26,
    restDelta: 0.001,
  });

  const scale = useTransform(smoothProgress, [0, 1], [0.955, 1]);
  const y = useTransform(smoothProgress, [0, 1], [22, 0]);
  const borderRadius = useTransform(smoothProgress, [0, 1], [16, 0]);

  return (
    <motion.div
      ref={ref}
      initial={shouldReduce ? false : { opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: false, amount: 0.08 }}
      transition={{ duration: 0.32, delay, ease: [0.23, 1, 0.32, 1] }}
      style={
        shouldReduce
          ? undefined
          : { scale, y, borderRadius }
      }
      whileHover={shouldReduce ? undefined : { y: -2 }}
      whileTap={shouldReduce ? undefined : { scale: 0.988 }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Efek Click Pulse Ripple pada setiap klik di area Admin Console.
 */
export function AdminClickBurst() {
  const shouldReduce = useReducedMotion();
  const mounted = useSyncExternalStore(emptySubscribe, getClientMounted, getServerMounted);
  const [bursts, setBursts] = useState<Array<{ id: number; x: number; y: number }>>([]);

  useEffect(() => {
    if (shouldReduce) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest("button, a, label, [role='button'], [role='option'], input, textarea")) {
        return;
      }
      const id = Date.now() + Math.random();
      setBursts((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 460);
    };
    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, [shouldReduce]);

  if (mounted && shouldReduce) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9500] overflow-hidden"
    >
      <AnimatePresence>
        {bursts.map((b) => (
          <motion.span
            key={b.id}
            initial={{ opacity: 0.85, scale: 0.25 }}
            animate={{ opacity: 0, scale: 2.3 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            style={{ left: b.x - 16, top: b.y - 16 }}
            className="absolute h-8 w-8 rounded-full border border-[#00cf78] shadow-[0_0_12px_rgba(0,207,120,0.45)]"
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

/**
 * Lapisan Latar Seksi Bergerak Mengikuti Scroll (Utopia Tokyo + Kala + Jiro Petalle):
 * - Menggerakkan tipografi watermark raksasa dan kisi arsitektural secara horizontal & vertikal saat di-scroll.
 */
export function ScrollMovingSectionBg({
  watermark,
  accent = "#ea301f",
  direction = 1,
}: {
  watermark: string;
  accent?: string;
  direction?: 1 | -1;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, { stiffness: 95, damping: 24 });
  const textX = useTransform(smooth, [0, 1], [direction * -120, direction * 120]);
  const textY = useTransform(smooth, [0, 1], [35, -35]);
  const gridY = useTransform(smooth, [0, 1], [-24, 24]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <motion.div
        style={
          shouldReduce
            ? undefined
            : {
                y: gridY,
                backgroundImage:
                  "linear-gradient(to right, rgba(255,255,227,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,227,0.03) 1px, transparent 1px)",
                backgroundSize: "56px 56px",
              }
        }
        className="absolute -inset-y-12 inset-x-0 will-change-transform"
      />
      <motion.div
        style={shouldReduce ? undefined : { x: textX, y: textY }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-anton text-[clamp(84px,16vw,210px)] uppercase leading-none tracking-[0.04em] will-change-transform"
      >
        <span style={{ color: `${accent}0f` }}>{watermark}</span>
      </motion.div>
    </div>
  );
}

/**
 * Scroll Parallax Layer Universal:
 * Menggerakkan komponen, foto, atau blok teks pada sumbu X/Y + rotasi lembut mengikuti scroll.
 */
export function ScrollParallaxLayer({
  children,
  offsetY = [-18, 18],
  offsetX = [0, 0],
  rotateRange = [0, 0],
  className = "",
}: {
  children: React.ReactNode;
  offsetY?: [number, number];
  offsetX?: [number, number];
  rotateRange?: [number, number];
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const y = useTransform(smooth, [0, 1], offsetY);
  const x = useTransform(smooth, [0, 1], offsetX);
  const rotate = useTransform(smooth, [0, 1], rotateRange);

  return (
    <motion.div
      ref={ref}
      style={shouldReduce ? undefined : { y, x, rotate }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Judul Kinetik Per-Kata Saat Scroll (Jiro Petalle + Linie Spring + Horizontal Drift):
 * Tiap kata meluncur masuk dengan jeda berurutan dan ikut bergeser halus saat di-scroll.
 */
export function ScrollKineticHeading({
  words,
  accentIndex,
  className = "",
}: {
  words: string[];
  accentIndex?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const shouldReduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const driftX = useTransform(scrollYProgress, [0, 1], [-14, 18]);

  return (
    <motion.span
      ref={ref}
      style={shouldReduce ? undefined : { x: driftX }}
      className={`flex flex-wrap gap-x-3 gap-y-1 will-change-transform ${className}`}
    >
      {words.map((word, idx) => {
        const isAccent = accentIndex === idx;
        return (
          <span key={`${word}-${idx}`} className="inline-block overflow-hidden py-0.5">
            <motion.span
              initial={shouldReduce ? false : { opacity: 0, y: 26, rotate: 3 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{
                duration: 0.45,
                delay: idx * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`inline-block ${
                isAccent
                  ? "font-editorial-italic font-semibold lowercase text-[#ea301f]"
                  : ""
              }`}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </motion.span>
  );
}

/**
 * Scroll Portal Concentric Breaker (Utopia Tokyo Concentric Rings + Difference Blend):
 * Dua cincin konsentris & teks menyapu horizontal yang mekar mengikuti progres scroll.
 */
export function ScrollPortalBreaker({
  eyebrow = "STUDIO // TRANSITION",
  leftTitle,
  rightTitle,
}: {
  eyebrow?: string;
  leftTitle: string;
  rightTitle: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  const ringScaleA = useTransform(smooth, [0.05, 0.55, 0.95], [0.45, 1.15, 0.85]);
  const ringScaleB = useTransform(smooth, [0.1, 0.55, 0.95], [0.25, 0.95, 1.15]);
  const leftX = useTransform(smooth, [0.05, 0.9], [-65, 35]);
  const rightX = useTransform(smooth, [0.05, 0.9], [65, -35]);

  return (
    <div
      ref={ref}
      className="relative flex h-44 sm:h-56 w-full items-center justify-center overflow-hidden border-t border-[#ffffe3]/12 bg-[#09080a] select-none"
    >
      {!shouldReduce && (
        <>
          <motion.div
            aria-hidden="true"
            style={{ scale: ringScaleA }}
            className="pointer-events-none absolute h-44 w-44 sm:h-60 sm:w-60 rounded-full border border-[#ea301f]/40 bg-[#ea301f]/[0.04]"
          />
          <motion.div
            aria-hidden="true"
            style={{ scale: ringScaleB }}
            className="pointer-events-none absolute h-28 w-28 sm:h-36 sm:w-36 rounded-full border border-dashed border-[#ff6200]/55"
          />
        </>
      )}

      <div className="relative z-10 flex flex-col items-center justify-center gap-2 text-center px-4">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.24em] text-[#ff6200]">
          [ {eyebrow} ]
        </span>
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 font-display text-3xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-[-0.04em]">
          <motion.span
            style={shouldReduce ? undefined : { x: leftX }}
            className="text-[#ffffe3] will-change-transform"
          >
            {leftTitle}
          </motion.span>
          <span className="font-editorial-italic font-semibold lowercase text-[#ea301f]">
            &amp;
          </span>
          <motion.span
            style={shouldReduce ? undefined : { x: rightX }}
            className="text-[#ffffe3]/75 will-change-transform"
          >
            {rightTitle}
          </motion.span>
        </div>
      </div>
    </div>
  );
}

/**
 * Scroll Depth Stage Transition:
 * Membawa kontainer keluar dari perspektif 3D ringan (rotateX 4deg -> 0deg, scale 0.96 -> 1) saat masuk layar.
 */
export function ScrollDepthStage({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center 78%"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 160, damping: 26 });
  const scale = useTransform(smooth, [0, 1], [0.965, 1]);
  const y = useTransform(smooth, [0, 1], [24, 0]);
  const rotateX = useTransform(smooth, [0, 1], [4, 0]);
  const opacity = useTransform(smooth, [0, 0.45, 1], [0.55, 0.92, 1]);

  return (
    <div ref={ref} style={{ perspective: 1200 }} className={className}>
      <motion.div
        style={shouldReduce ? undefined : { scale, y, rotateX, opacity }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll Velocity Kinetic Skew:
 * Memberi sedikit kemiringan elastis (skewY ±1.8deg) saat pengguna melakukan scroll cepat,
 * lalu kembali tegak 0deg saat berhenti.
 */
export function ScrollVelocitySkew({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const shouldReduce = useReducedMotion();
  const { scrollY } = useScroll();
  const vel = useVelocity(scrollY);
  const smoothVel = useSpring(vel, { damping: 40, stiffness: 300 });
  const skewY = useTransform(smoothVel, [-2400, 0, 2400], [-1.8, 0, 1.8]);

  return (
    <motion.div
      style={shouldReduce ? undefined : { skewY }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
