"use client";

import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { KalaTestimonialForm } from "./KalaTestimonialForm";

export interface PublicTestimonialItem {
  id: number;
  author_name: string;
  service_name: string | null;
  headline: string;
  quote: string;
  rating: number;
  avatar_url: string | null;
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

function formatHeadlineDisplay(headline: string) {
  const trimmed = headline.trim();
  if (trimmed.startsWith('"') || trimmed.startsWith("“")) {
    return trimmed;
  }
  return `"${trimmed}"`;
}

function ScissorsIcon({ className }: { className?: string }) {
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

function QuoteMarkSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 18"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M9.6 0H2.4C1.08 0 0 1.08 0 2.4V9.6C0 10.92 1.08 12 2.4 12H6.6L4.8 18H8.4L10.8 12V2.4C10.8 1.08 9.72 0 9.6 0ZM22.8 0H15.6C14.28 0 13.2 1.08 13.2 2.4V9.6C13.2 10.92 14.28 12 15.6 12H19.8L18 18H21.6L24 12V2.4C24 1.08 22.92 0 22.8 0Z" />
    </svg>
  );
}

function StarRow({ rating, compact = false }: { rating: number; compact?: boolean }) {
  const filledCount = Math.round(rating);
  return (
    <div className="flex items-center gap-1" aria-label={`Rating ${rating} dari 5`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= filledCount;
        return compact ? (
          <span
            key={star}
            className={`text-[13px] leading-none ${
              filled ? "text-[#FF7723]" : "text-[#ffffe3]/20"
            }`}
          >
            ★
          </span>
        ) : (
          <svg
            key={star}
            viewBox="0 0 20 20"
            fill="currentColor"
            className={`h-4 w-4 sm:h-[18px] sm:w-[18px] ${
              filled ? "text-[#FF7723]" : "text-[#ffffe3]/20"
            }`}
            aria-hidden="true"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.448a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.368-2.448a1 1 0 00-1.175 0l-3.368 2.448c-.784.57-1.838-.197-1.539-1.118l1.286-3.957a1 1 0 00-.364-1.118L2.098 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.251-3.957z" />
          </svg>
        );
      })}
    </div>
  );
}

/**
 * Typewriter Headline (Astrox signature):
 * Starts empty and types out dynamically as item enters viewport with an orange | cursor.
 */
function AstroxTypewriterHeadline({ text }: { text: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const shouldReduce = useReducedMotion();
  const isInView = useInView(ref, { once: true, amount: 0.35 });
  const [typedLength, setTypedLength] = useState(shouldReduce ? text.length : 0);

  useEffect(() => {
    if (!isInView || shouldReduce) return;
    let current = 0;
    const interval = setInterval(() => {
      current += 1;
      setTypedLength(current);
      if (current >= text.length) {
        clearInterval(interval);
      }
    }, 24);
    return () => clearInterval(interval);
  }, [isInView, shouldReduce, text]);

  const shown = shouldReduce ? text : text.slice(0, typedLength);
  const isTyping = !shouldReduce && isInView && typedLength < text.length;

  return (
    <h3
      ref={ref}
      className="min-h-[2.05em] font-fc-condensed text-[34px] sm:text-[50px] md:text-[62px] lg:text-[74px] xl:text-[80px] font-normal uppercase leading-[0.98] sm:leading-[1.04] tracking-[-0.04em] text-[#ffffe3]"
    >
      <span>{shown}</span>
      {isTyping && (
        <span
          aria-hidden="true"
          className="ml-1 inline-block h-[0.82em] w-[4px] translate-y-[0.06em] bg-[#FF7723] align-baseline"
        />
      )}
    </h3>
  );
}

/**
 * Testimonials Section — 100% cloned structure, typography & kinetics from Astrox Beauty (#7)
 * Calibrated for Eigib Barbershop's dark editorial theme (#09080a / #ffffe3 / #FF7723)
 */
export function AstroxTestimonialsSection({
  testimonials,
  currentUser = null,
  serviceNames = [],
}: {
  testimonials: PublicTestimonialItem[];
  currentUser?: { name: string; role: string } | null;
  serviceNames?: string[];
}) {
  const timelineRef = useRef<HTMLDivElement>(null);
  const mobileCarouselRef = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();

  const [activeTimelineIdx, setActiveTimelineIdx] = useState(0);
  const [mobileIndex, setMobileIndex] = useState(0);
  const [mobileProgress, setMobileProgress] = useState(0.25);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState<string>("");

  useEffect(() => {
    const timer = setTimeout(() => {
      if (typeof window === "undefined") return;
      const params = new URLSearchParams(window.location.search);
      const svc = params.get("service");
      if (svc) setPreselectedService(svc);
      if (window.location.hash === "#tulis-testimoni") {
        setDrawerOpen(true);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  // Desktop vertical orange timeline scroll tracking
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 65%", "end 70%"],
  });
  const smoothLineScale = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const total = Math.max(testimonials.length, 1);
    const step = Math.min(
      total - 1,
      Math.max(0, Math.floor(latest * total + 0.25))
    );
    setActiveTimelineIdx(step);
  });

  function handleMobileScroll() {
    const el = mobileCarouselRef.current;
    if (!el || testimonials.length <= 1) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) return;
    const ratio = Math.min(1, Math.max(0, el.scrollLeft / maxScroll));
    setMobileProgress(0.25 + ratio * 0.75);
    const idx = Math.min(
      testimonials.length - 1,
      Math.round(ratio * (testimonials.length - 1))
    );
    setMobileIndex(idx);
  }

  return (
    <section
      id="testimoni"
      className="relative overflow-hidden border-t border-[#ffffe3]/15 bg-[#09080a] py-20 sm:py-28 lg:py-36 text-[#ffffe3]"
    >
      <div className="mx-auto flex w-full max-w-[1600px] flex-col items-end gap-12 px-4 sm:gap-16 sm:px-8 lg:gap-[96px] lg:px-12">
        {/* HEADER SPLIT (Astrox Eyebrow + Monumental 2-line Heading + Diagonal CTA) */}
        <div className="flex w-full flex-col items-start justify-between gap-8 lg:flex-row lg:items-end lg:gap-[60px] xl:gap-[120px]">
          <div>
            <div className="mb-3 sm:mb-4 flex items-center gap-2 select-none">
              <ScissorsIcon className="h-[16px] sm:h-[18px] lg:h-[20px] w-auto shrink-0" />
              <span className="font-fc-condensed text-[18px] font-normal uppercase leading-[22px] tracking-[-0.02em] text-[#ffffe3]/85">
                SUARA PELANGGAN EIGIB
              </span>
            </div>

            <h2 className="font-fc-condensed text-[46px] sm:text-[64px] md:text-[82px] lg:text-[96px] xl:text-[124px] 2xl:text-[140px] font-normal uppercase leading-[0.88] xl:leading-[0.92] tracking-[-0.04em] text-[#ffffe3]">
              MENJAGA GAYA &amp;
              <br />
              PERCAYA DIRI.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-5 sm:gap-8">
            <button
              type="button"
              id="tulis-testimoni"
              onClick={() => setDrawerOpen(true)}
              data-cursor="cta"
              data-cursor-label="REVIEW →"
              className="group inline-flex min-h-[44px] items-center gap-3 border border-dashed border-[#767676] bg-black/70 px-5 py-2.5 font-mono-tech text-xs sm:text-sm uppercase tracking-[0.08em] text-[#dfdfdf] transition-all duration-200 hover:border-[#EB0004] hover:text-white press-tactile"
            >
              <span>Tulis Testimoni</span>
              <span className="text-[#EB0004] transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </button>

            <Link
              href="/booking"
              data-cursor="cta"
              data-cursor-label="BOOK ↗"
              className="group relative inline-flex h-[40px] shrink-0 items-center gap-6 overflow-hidden font-fc-condensed text-[28px] sm:text-[36px] font-normal uppercase leading-[36px] tracking-[-0.01em] text-[#FF7723] transition-colors duration-300 hover:text-[#ffffe3] press-tactile"
            >
              <span className="relative flex flex-col overflow-hidden h-[36px]">
                <span className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-[150%]">
                  PESAN JADWAL SEKARANG
                </span>
                <span
                  aria-hidden="true"
                  className="absolute inset-0 translate-y-[150%] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0"
                >
                  PESAN JADWAL SEKARANG
                </span>
              </span>
              <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1 group-hover:-translate-y-1">
                ↗
              </span>
            </Link>
          </div>
        </div>

        {/* DESKTOP (>= 768px): RIGHT-ALIGNED VERTICAL TIMELINE + TYPEWRITER + GRAYSCALE->COLOR AVATARS */}
        <div
          ref={timelineRef}
          className="relative hidden w-full flex-row items-start justify-end pt-4 md:flex"
        >
          <div className="relative flex w-full max-w-[1021px] flex-col items-start">
            {/* Vertical Background Hairline Track + Scroll-Linked Orange Fill */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[70px] bottom-[70px] left-[27px] w-[2px] bg-[#ffffe3]/15"
            >
              <motion.div
                style={
                  shouldReduce
                    ? { scaleY: 1 }
                    : { scaleY: smoothLineScale }
                }
                className="h-full w-full origin-top bg-[#FF7723]"
              />
            </div>

            {testimonials.length === 0 ? (
              <div className="w-full border border-dashed border-[#767676] bg-black/50 p-10 text-center font-mono-tech text-sm text-[#767676]">
                Belum ada testimoni terkurasi saat ini. Jadilah pelanggan pertama yang menulis ulasan!
              </div>
            ) : (
              testimonials.map((item, idx) => {
                const isNodeActive = idx <= activeTimelineIdx;
                return (
                  <div
                    key={item.id}
                    className="relative flex w-full flex-row items-start gap-8 py-12 lg:gap-[68px] lg:py-[70px]"
                  >
                    {/* Circular Quote Node on Track */}
                    <div className="relative z-10 shrink-0 pt-1">
                      <motion.div
                        animate={{
                          backgroundColor: isNodeActive ? "#FF7723" : "#1c1a1b",
                          color: isNodeActive ? "#09080a" : "#ffffe3",
                          scale: isNodeActive ? 1.05 : 1,
                          boxShadow: isNodeActive
                            ? "0 12px 32px rgba(255, 119, 35, 0.32)"
                            : "0 0 0 rgba(0,0,0,0)",
                        }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="flex h-[56px] w-[56px] items-center justify-center rounded-full border border-[#ffffe3]/15"
                      >
                        <QuoteMarkSvg className="h-5 w-5" />
                      </motion.div>
                    </div>

                    {/* Right Content Column */}
                    <div className="flex max-w-[848px] flex-1 flex-col items-start gap-6 sm:gap-8 lg:gap-[32px]">
                      <AstroxTypewriterHeadline
                        text={formatHeadlineDisplay(item.headline)}
                      />

                      <p className="max-w-[730px] text-[18px] sm:text-[22px] lg:text-[26px] font-normal leading-[1.55] tracking-[-0.02em] text-[#ffffe3]/75">
                        {item.quote}
                      </p>

                      {/* Reviewer Avatar (86x86 Grayscale -> Color on Hover) + Name + 5-Star Rating */}
                      <div className="group/avatar mt-2 flex flex-row items-center gap-4 sm:mt-4 sm:gap-5">
                        <div className="relative flex h-[86px] w-[86px] shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#ffffe3]/25 bg-[#171717]">
                          {item.avatar_url ? (
                            <Image
                              src={item.avatar_url}
                              alt={item.author_name}
                              fill
                              sizes="86px"
                              className="object-cover grayscale transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover/avatar:grayscale-0 group-hover/avatar:scale-105"
                            />
                          ) : (
                            <span className="font-fc-condensed text-[28px] tracking-[0.04em] text-[#ffffe3]/80 transition-colors duration-300 group-hover/avatar:text-[#FF7723]">
                              {getInitials(item.author_name)}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <div className="flex flex-wrap items-center gap-3">
                            <h4 className="font-fc-condensed text-[24px] sm:text-[30px] lg:text-[36px] font-normal uppercase leading-[1.1] tracking-[-0.01em] text-[#ffffe3] transition-colors duration-300 group-hover/avatar:text-[#FF7723]">
                              {item.author_name}
                            </h4>
                            {item.service_name && (
                              <span className="border border-dashed border-[#767676]/80 px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#a3a3a3]">
                                {item.service_name}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-fc-condensed text-[20px] lg:text-[26px] font-normal leading-none tracking-[-0.01em] text-[#ffffe3] tabular-nums">
                              {item.rating.toFixed(1)}
                            </span>
                            <StarRow rating={item.rating} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* MOBILE (< 768px): HORIZONTAL SWIPEABLE CARD CAROUSEL + TOP PROGRESS TRACK */}
        <div className="flex w-full flex-col gap-5 md:hidden">
          {/* Top Progress Bar + Counter (REVIEWS 01 / 04 ... SWIPE TO DISCOVER ->) */}
          <div className="space-y-2.5">
            <div className="h-[3px] w-full bg-[#ffffe3]/15 overflow-hidden">
              <div
                style={{ width: `${Math.round(mobileProgress * 100)}%` }}
                className="h-full bg-[#FF7723] transition-[width] duration-200"
              />
            </div>
            <div className="flex items-center justify-between font-fc-condensed text-[14px] tracking-[0.04em] uppercase">
              <span className="text-[#ffffe3]">
                REVIEWS {String(mobileIndex + 1).padStart(2, "0")} /{" "}
                {String(Math.max(testimonials.length, 1)).padStart(2, "0")}
              </span>
              <span className="text-[#ffffe3]/60">SWIPE TO DISCOVER →</span>
            </div>
          </div>

          {/* Swipe Track */}
          <div
            ref={mobileCarouselRef}
            onScroll={handleMobileScroll}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {testimonials.map((item) => (
              <div
                key={item.id}
                className="flex w-[86vw] max-w-[360px] shrink-0 snap-center flex-col justify-between border border-[#ffffe3]/20 bg-[#111111] p-6"
              >
                <div>
                  <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-[#FF7723] text-[#09080a]">
                    <QuoteMarkSvg className="h-4 w-4" />
                  </div>
                  <h3 className="font-fc-condensed text-[28px] font-normal uppercase leading-[1.05] tracking-[-0.02em] text-[#ffffe3]">
                    {formatHeadlineDisplay(item.headline)}
                  </h3>
                  <p className="mt-4 text-[15px] font-normal leading-[1.55] text-[#ffffe3]/75">
                    {item.quote}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-3.5 border-t border-[#ffffe3]/15 pt-5">
                  <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#ffffe3]/25 bg-[#171717]">
                    {item.avatar_url ? (
                      <Image
                        src={item.avatar_url}
                        alt={item.author_name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="font-fc-condensed text-lg text-[#ffffe3]">
                        {getInitials(item.author_name)}
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="block font-fc-condensed text-[20px] font-normal uppercase leading-none text-[#ffffe3]">
                      {item.author_name}
                    </span>
                    {item.service_name && (
                      <span className="mt-0.5 block font-mono-tech text-[10px] uppercase text-[#a3a3a3]">
                        {item.service_name}
                      </span>
                    )}
                    <div className="mt-1 flex items-center gap-2">
                      <span className="font-fc-condensed text-[16px] leading-none text-[#ffffe3] tabular-nums">
                        {item.rating.toFixed(1)}
                      </span>
                      <StarRow rating={item.rating} compact />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* KALA WEB STUDIO INSPIRED TESTIMONIAL DRAWER MODAL */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="my-auto w-full max-w-[780px]"
            >
              <KalaTestimonialForm
                currentUser={currentUser}
                serviceNames={serviceNames}
                initialServiceName={preselectedService}
                onClose={() => setDrawerOpen(false)}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
