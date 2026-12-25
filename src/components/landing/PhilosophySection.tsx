"use client";

import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

interface PhilosophyCard {
  id: string;
  title: string;
  image: string;
  href: string;
}

const PHILOSOPHY_CARDS: PhilosophyCard[] = [
  {
    id: "01",
    title: "PRECISION ONE CHAIR",
    image: "/images/layanan-barber-monochrome.jpg",
    href: "/gallery",
  },
  {
    id: "02",
    title: "STYLE THAT GROWS YOU",
    image: "/images/testimonial-1.jpg",
    href: "/gallery",
  },
  {
    id: "03",
    title: "CONFIDENCE STARTS HERE",
    image: "/images/hero-barber-default.jpg",
    href: "/booking",
  },
  {
    id: "04",
    title: "SIGNATURE RAZOR FADE",
    image: "/images/hero-barber-hover.jpg",
    href: "/gallery",
  },
  {
    id: "05",
    title: "EXPERT SCISSOR CRAFT",
    image: "/images/testimonial-2.jpg",
    href: "/gallery",
  },
  {
    id: "06",
    title: "TWO-BLOCK & DOWN PERM",
    image: "/images/testimonial-3.jpg",
    href: "/booking",
  },
  {
    id: "07",
    title: "CLASSIC GENTLEMAN CUT",
    image: "/images/testimonial-4.jpg",
    href: "/gallery",
  },
  {
    id: "08",
    title: "NO QUEUE · ON TIME",
    image: "/images/layanan-barber-monochrome.jpg",
    href: "/booking",
  },
];

function EyebrowScissorsSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 26 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="5.5" cy="5.5" r="3.5" stroke="#FF7723" strokeWidth="1.6" />
      <circle cx="5.5" cy="14.5" r="3.5" stroke="#FF7723" strokeWidth="1.6" />
      <path
        d="M8.5 7.2L24 16M8.5 12.8L24 4"
        stroke="#FF7723"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="14.2" cy="10" r="1.2" fill="#FF7723" />
    </svg>
  );
}

/**
 * 100% Clone of Astrox Beauty "OUR GROOMING PHILOSOPHY" (`#philosophy`)
 * - Deep espresso #260201 surface, #FFF4DF cream typography, #FF7723 orange accent
 * - Sticky scroll-linked horizontal showcase track (`SCROLL TO EXPLORE ->`)
 * - Alternating card heights (396px / 436px desktop feel) & staggered caption layout
 * - Hover: border -> #FF7723, title -> #FF7723, grayscale(1) -> color + scale(1.08) zoom
 */
export function AstroxPhilosophySection() {
  const outerRef = useRef<HTMLElement>(null);
  const shouldReduce = useReducedMotion();
  const [activeCounter, setActiveCounter] = useState(1);

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.001,
  });

  // Translate horizontal track leftward as vertical scroll advances
  const trackX = useTransform(smoothProgress, [0, 1], ["0%", "-52%"]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const nextIdx = Math.min(
      PHILOSOPHY_CARDS.length,
      Math.max(1, Math.round(latest * (PHILOSOPHY_CARDS.length - 1)) + 1)
    );
    setActiveCounter(nextIdx);
  });

  return (
    <section
      id="philosophy"
      ref={outerRef}
      className="relative border-t border-[#FFF4DF]/10 bg-[#260201] text-[#FFF4DF] select-none lg:h-[230vh]"
    >
      {/* Sticky Full-Viewport Stage on Desktop; Normal Flow on Mobile */}
      <div className="flex flex-col justify-between overflow-hidden py-16 sm:py-20 lg:sticky lg:top-0 lg:h-dvh lg:py-12">
        {/* TOP HEADER CONTAINER */}
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-8 md:px-12 lg:px-[4vw] shrink-0">
          <div className="mb-3 flex items-center gap-2">
            <EyebrowScissorsSvg className="h-[16px] sm:h-[18px] lg:h-[20px] w-auto shrink-0" />
            <span className="font-fc-condensed text-[16px] sm:text-[18px] font-normal uppercase leading-[22px] tracking-[-0.02em] text-[#FFF4DF]">
              OUR GROOMING PHILOSOPHY
            </span>
          </div>

          <h2 className="group/phil-title relative max-w-[973px] cursor-default font-fc-condensed text-[48px] sm:text-[76px] md:text-[96px] lg:text-[124px] xl:text-[140px] font-normal uppercase leading-[0.88] lg:leading-[0.94] tracking-[-0.04em] text-[#FFF4DF] transition-all duration-500">
            <span className="inline-block transition-all duration-300 ease-out group-hover/phil-title:translate-x-2 group-hover/phil-title:text-[#FF7723]">
              GROOMED WITH PURPOSE.
            </span>
            <br />
            <span className="relative inline-block transition-all duration-500 ease-out group-hover/phil-title:translate-x-4 group-hover/phil-title:text-[#FFF8F0]">
              CONFIDENCE BY DESIGN.
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-1 left-0 h-[3px] w-0 bg-[#FF7723] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/phil-title:w-full"
              />
            </span>
          </h2>
        </div>

        {/* HORIZONTAL STAGGERED CARD TRACK */}
        <div className="my-8 lg:my-0 w-full overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <motion.div
            style={shouldReduce ? undefined : { x: trackX }}
            className="flex flex-row items-start gap-6 sm:gap-8 lg:gap-[2.5vw] pl-4 sm:pl-8 md:pl-12 lg:pl-[4vw] pr-8 will-change-transform max-lg:!transform-none"
          >
            {PHILOSOPHY_CARDS.map((card, idx) => {
              const isTall = idx % 2 === 1;
              return (
                <Link
                  key={card.id}
                  href={card.href}
                  data-cursor="cta"
                  data-cursor-label="EXPLORE ↗"
                  className={`group relative flex shrink-0 flex-col justify-between overflow-hidden border border-[#FFF4DF]/10 bg-[#FFF4DF]/[0.06] backdrop-blur-xs transition-colors duration-300 hover:border-[#FF7723] w-[280px] sm:w-[320px] lg:w-[21.875vw] max-w-[350px] ${
                    isTall
                      ? "h-[410px] sm:h-[436px] lg:h-[27.25vw] max-lg:translate-y-[24px]"
                      : "h-[372px] sm:h-[396px] lg:h-[24.75vw]"
                  }`}
                >
                  {/* Top Photo Box (Monochrome -> Full Color + 1.08x Zoom on Hover) */}
                  <div className="relative h-[290px] sm:h-[310px] lg:h-[20vw] max-h-[320px] w-full overflow-hidden bg-[#180201]">
                    <Image
                      src={card.image}
                      alt={card.title}
                      fill
                      sizes="(max-width: 768px) 320px, 350px"
                      className="object-cover object-center grayscale transition-all duration-700 ease-out group-hover:grayscale-0 group-hover:scale-[1.08]"
                    />
                  </div>

                  {/* Card Footer Bar with Title + Orange Circular Dot */}
                  <div className="flex items-center justify-between gap-4 border-t border-[#FFF4DF]/[0.06] bg-[#FFF4DF]/[0.02] px-4 py-3 sm:px-5 sm:py-4">
                    <h3 className="max-w-[274px] truncate font-fc-condensed text-[22px] sm:text-[28px] lg:text-[2.1vw] xl:text-[34px] font-normal uppercase leading-[1.1] tracking-[-0.01em] text-[#FFF4DF] transition-colors duration-300 group-hover:text-[#FF7723]">
                      {card.title}
                    </h3>
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full bg-[#FF7723]"
                    />
                  </div>
                </Link>
              );
            })}
          </motion.div>
        </div>

        {/* BOTTOM ARCHIVE COUNTER BAR */}
        <div className="mx-auto flex w-full max-w-[1600px] shrink-0 items-center justify-between px-4 sm:px-8 md:px-12 lg:px-[4vw] pt-4">
          <span className="font-fc-condensed text-[12px] sm:text-[13px] font-normal uppercase leading-[18px] tracking-[0.6px] text-[#FFF4DF]/45 tabular-nums">
            {String(activeCounter).padStart(2, "0")} /{" "}
            {String(PHILOSOPHY_CARDS.length).padStart(2, "0")} CRAFT PHILOSOPHY ARCHIVE
          </span>
          <span className="hidden sm:inline font-fc-condensed text-[12px] sm:text-[13px] font-normal uppercase leading-[18px] tracking-[0.6px] text-[#FFF4DF]/45">
            SCROLL TO EXPLORE ➔
          </span>
        </div>
      </div>
    </section>
  );
}
