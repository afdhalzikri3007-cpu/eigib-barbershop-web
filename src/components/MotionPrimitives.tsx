"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";
import Link from "next/link";
import { useRef } from "react";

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
        className={`pointer-events-none select-none absolute -top-2.5 -left-1.5 font-mono-tech text-xs leading-none ${colorClass}`}
      >
        +
      </span>
      <span
        aria-hidden="true"
        className={`pointer-events-none select-none absolute -top-2.5 -right-1.5 font-mono-tech text-xs leading-none ${colorClass}`}
      >
        +
      </span>
      <span
        aria-hidden="true"
        className={`pointer-events-none select-none absolute -bottom-2.5 -left-1.5 font-mono-tech text-xs leading-none ${colorClass}`}
      >
        +
      </span>
      <span
        aria-hidden="true"
        className={`pointer-events-none select-none absolute -bottom-2.5 -right-1.5 font-mono-tech text-xs leading-none ${colorClass}`}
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
}: {
  word: string;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.2, 1]);
  return (
    <motion.span style={{ opacity }} className="text-[#ffffe3] inline-block">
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
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "end start"],
  });

  const leftX = useTransform(scrollYProgress, [0.15, 0.65], [0, -72]);
  const rightX = useTransform(scrollYProgress, [0.15, 0.65], [0, 72]);
  const centerScale = useTransform(scrollYProgress, [0.15, 0.55], [0.94, 1.02]);

  return (
    <div
      ref={stageRef}
      className="relative overflow-hidden border-t border-[#ffffe3]/15 bg-[#09080a] py-16 sm:py-24"
    >
      <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-center gap-6 px-4 sm:px-8 lg:px-12">
        <div className="flex w-full items-center justify-center gap-4 sm:gap-10 overflow-hidden">
          <motion.span
            style={{ x: leftX }}
            className="hidden md:block font-display text-5xl lg:text-7xl font-bold tracking-[-0.05em] text-[#ffffe3]/20 uppercase select-none"
          >
            {leftWord}
          </motion.span>

          <motion.div style={{ scale: centerScale }} className="w-full max-w-xl">
            {children}
          </motion.div>

          <motion.span
            style={{ x: rightX }}
            className="hidden md:block font-display text-5xl lg:text-7xl font-bold tracking-[-0.05em] text-[#ea301f]/40 uppercase select-none"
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
      viewport={{ once: true, amount: 0.18 }}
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
