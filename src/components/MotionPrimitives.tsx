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
  const opacity = useTransform(progress, range, [0.22, 1]);
  return (
    <motion.span style={{ opacity }} className="text-[#ffffe3] inline-block">
      {word}
    </motion.span>
  );
}
