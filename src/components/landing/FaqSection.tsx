"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { MessageSquare } from "lucide-react";
import { useRef, useState } from "react";
import { ScrollMovingSectionBg } from "@/components/motion/MotionPrimitives";

export interface PublicFaqItem {
  id: number;
  question: string;
  answer: string;
}

/**
 * FAQ Accordion bergaya Swiss Architectural Dashed-Grid (100% inspirasi linie.framer.website/faq)
 * - Dinamis dari database MySQL (dikelola Admin di /admin)
 * - Kontainer 4 kolom dengan 5 garis panduan vertikal putus-putus (2 kolom / 3 garis di mobile)
 * - Indeks 01–0N rata kiri (25%), pertanyaan 75%, jawaban melebar tepat dari garis 25% hingga 75% (50%)
 * - Mendukung pembukaan banyak item sekaligus (independen, default item pertama terbuka)
 * - Animasi scroll: garis progress menyala di rel 25% + word-by-word H1 appear + staggered row reveal
 * - Animasi hover: sapuan hairline oranye #ff6200 di atas baris + indeks bergeser halus + ikon +/- kinetik
 */
export function LinieFaqSection({ faqs }: { faqs: PublicFaqItem[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [openIndices, setOpenIndices] = useState<number[]>([0]);
  const shouldReduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 85%", "end 55%"],
  });
  const railScaleY = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 22,
    restDelta: 0.001,
  });
  const topLineScaleX = useSpring(
    useTransform(scrollYProgress, [0, 0.45], [0.15, 1]),
    { stiffness: 110, damping: 24 }
  );
  const headerParallaxY = useTransform(scrollYProgress, [0, 1], [36, -32]);
  const headerParallaxX = useTransform(scrollYProgress, [0, 1], [24, -18]);

  function toggleIndex(idx: number) {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  }

  const headingWords = ["BUTUH", "BANTUAN?"];

  return (
    <section
      id="faq"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#ffffe3]/15 bg-[#09080a] py-20 sm:py-28 lg:py-36"
    >
      <ScrollMovingSectionBg watermark="ATURAN STUDIO" accent="#ff6200" direction={-1} />
      <div className="relative mx-auto max-w-[1800px] px-4 sm:px-6 lg:px-8">
        <div className="relative">
          {/* 5 CONTINUOUS VERTICAL DASHED GUIDE LINES (Linie grid layer) */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
            {/* Garis 0% (Tepi Kiri) */}
            <div className="absolute inset-y-0 left-0 w-px border-l border-dashed border-[#ffffe3]/12" />
            {/* Garis 25% (Desktop/Tablet) + Scroll Progress Laser Accent */}
            <div className="hidden md:block absolute inset-y-0 left-1/4 w-px border-l border-dashed border-[#ffffe3]/12">
              <motion.div
                style={{ scaleY: railScaleY, transformOrigin: "top" }}
                className="h-full w-[1.5px] -ml-px bg-gradient-to-b from-[#ff6200] via-[#ff6200]/75 to-transparent"
              />
            </div>
            {/* Garis 50% (Tengah - tampil di semua ukuran) */}
            <div className="absolute inset-y-0 left-1/2 w-px border-l border-dashed border-[#ffffe3]/12" />
            {/* Garis 75% (Desktop/Tablet) */}
            <div className="hidden md:block absolute inset-y-0 left-3/4 w-px border-l border-dashed border-[#ffffe3]/12" />
            {/* Garis 100% (Tepi Kanan) */}
            <div className="absolute inset-y-0 right-0 w-px border-r border-dashed border-[#ffffe3]/12" />
          </div>

          {/* 1. HEADER SECTION: Start di garis 50% (Kolom 3–4) pada Desktop/Tablet, rata kiri di Mobile */}
          <motion.div
            style={shouldReduce ? undefined : { y: headerParallaxY, x: headerParallaxX }}
            className="relative z-10 pb-14 sm:pb-20 lg:pb-24 md:ml-[50%] md:w-1/2"
          >
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.5 }}
              transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
              className="mb-4 inline-block font-construct-mono text-xs tracking-[0.18em] text-[#ff6200] uppercase"
            >
              [ 04 // INFORMASI &amp; ATURAN STUDIO ]
            </motion.span>

            <h2 className="flex flex-wrap gap-x-4 font-display text-5xl sm:text-7xl lg:text-[96px] font-black tracking-[-0.04em] leading-[0.86] text-[#ffffe3] uppercase">
              {headingWords.map((word, i) => (
                <span key={word} className="inline-block overflow-hidden py-1">
                  <motion.span
                    initial={{ opacity: 0.001, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileHover={shouldReduce ? undefined : { y: -4, color: "#ff6200", transition: { duration: 0.2 } }}
                    viewport={{ once: false, amount: 0.5 }}
                    transition={{
                      type: "spring",
                      duration: 1.1,
                      bounce: 0.18,
                      delay: 0.06 + i * 0.09,
                    }}
                    className="inline-block cursor-default transition-colors"
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </h2>
          </motion.div>

          {/* Scroll-driven Horizontal Divider Sweep */}
          <motion.div
            aria-hidden="true"
            style={shouldReduce ? undefined : { scaleX: topLineScaleX, transformOrigin: "left" }}
            className="relative z-10 h-[1.5px] w-full bg-gradient-to-r from-[#ff6200] via-[#ff6200]/60 to-transparent"
          />

          {/* 2. FAQ ACCORDION ROWS (4-Column Swiss Dashed Grid) */}
          <div className="relative z-10 border-b border-[#ffffe3]/15">
            {faqs.length === 0 ? (
              <div className="border-t border-[#ffffe3]/15 py-10 text-center font-construct-mono text-xs text-[#a3a3a3]">
                Belum ada FAQ aktif saat ini. Hubungi WhatsApp Khibran jika butuh bantuan.
              </div>
            ) : (
              faqs.map((item, idx) => {
                const isOpen = openIndices.includes(idx);
                const numLabel = String(idx + 1).padStart(2, "0");

                return (
                  <motion.div
                    key={item.id}
                    initial={shouldReduce ? { opacity: 1 } : { opacity: 0, y: 26, rotateX: -8 }}
                    whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                    viewport={{ once: false, amount: 0.2 }}
                    transition={{
                      type: "spring",
                      duration: 0.75,
                      bounce: 0.12,
                      delay: idx * 0.06,
                    }}
                    style={{ transformPerspective: 900 }}
                    data-cursor="cta"
                    data-cursor-label={isOpen ? "TUTUP -" : "BACA +"}
                    className="group relative border-t border-[#ffffe3]/15 transition-colors duration-300 md:hover:bg-[#ff6200]/[0.06]"
                  >
                  {/* Animated Top Accent Line Sweep on Hover */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-0 left-0 right-0 h-[1.5px] origin-left transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                      isOpen
                        ? "scale-x-100 bg-[#ff6200]"
                        : "scale-x-0 bg-[#ff6200] md:group-hover:scale-x-100"
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => toggleIndex(idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-start py-7 sm:py-8 text-left touch-manipulation cursor-pointer"
                  >
                    {/* Col 1 (25% width): Index 01–05 */}
                    <div className="w-1/4 shrink-0 pr-3 pt-1">
                      <span
                        className={`inline-block font-construct-mono text-[13px] sm:text-[14px] tracking-[0.15em] transition-all duration-300 ${
                          isOpen
                            ? "translate-x-2 text-[#ff6200]"
                            : "text-[#ffffe3]/60 md:group-hover:translate-x-2 md:group-hover:text-[#ff6200]"
                        }`}
                      >
                        {numLabel}
                      </span>
                    </div>

                    {/* Cols 2–4 (75% width): Question + Far-Right + / - Toggle */}
                    <div className="flex w-3/4 items-start justify-between gap-4 sm:gap-8">
                      <span
                        className={`relative inline-block font-sans text-[19px] sm:text-[22px] lg:text-[24px] font-medium tracking-[-0.005em] leading-[1.2] transition-all duration-300 ${
                          isOpen
                            ? "text-[#ffffff]"
                            : "text-[#ffffe3] md:group-hover:translate-x-3 md:group-hover:text-[#ff6200]"
                        }`}
                      >
                        <span className="relative inline-block">
                          {item.question}
                          <span
                            aria-hidden="true"
                            className={`absolute -bottom-1 left-0 h-[2px] w-full origin-left bg-[#ff6200] transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                              isOpen ? "scale-x-0" : "scale-x-0 md:group-hover:scale-x-100"
                            }`}
                          />
                        </span>
                      </span>

                      {/* Linie Minimal + / - Bars */}
                      <span
                        aria-hidden="true"
                        className={`relative mt-1 flex h-6 w-6 shrink-0 items-center justify-center transition-transform duration-300 md:group-hover:scale-110 ${
                          isOpen ? "text-[#ff6200]" : "text-[#ffffe3] md:group-hover:text-[#ff6200]"
                        }`}
                      >
                        {/* Horizontal bar */}
                        <span className="absolute h-[1.5px] w-4 bg-current" />
                        {/* Vertical bar (collapses to 0 when open -> forms '-') */}
                        <span
                          className={`absolute h-4 w-[1.5px] bg-current transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                            isOpen ? "rotate-90 scale-y-0 opacity-0" : "rotate-0 scale-y-100 opacity-100"
                          }`}
                        />
                      </span>
                    </div>
                  </button>

                  {/* Expanded Answer Row: Starts at 25% line, spans Columns 2–3 (50% on Desktop) */}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{
                          height: "auto",
                          opacity: 1,
                          transition: {
                            height: { type: "spring", duration: 0.42, bounce: 0.12 },
                            opacity: { duration: 0.25, delay: 0.06 },
                          },
                        }}
                        exit={{
                          height: 0,
                          opacity: 0,
                          transition: {
                            height: { duration: 0.26, ease: [0.23, 1, 0.32, 1] },
                            opacity: { duration: 0.16 },
                          },
                        }}
                        className="overflow-hidden"
                      >
                        <div className="flex pb-8">
                          {/* Left 25% Spacer matching Linie grid alignment */}
                          <div className="w-1/4 shrink-0" aria-hidden="true" />
                          {/* Answer spans Columns 2–3 (50% desktop / 75% mobile) */}
                          <div className="w-3/4 md:w-1/2 pr-4">
                            <p className="font-sans text-[15px] sm:text-[16px] leading-[1.45] text-[#a3a3a3]">
                              {item.answer}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })
            )}
          </div>

          {/* 3. BOTTOM GRID CTA ROW (Inspired by Linie .framer-1bt2fsj inside same dashed columns) */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
            className="relative z-10 flex flex-col gap-8 pt-16 sm:pt-20 md:flex-row md:items-end"
          >
            {/* Left 50% (Columns 1–2) */}
            <div className="md:w-1/2 pr-6">
              <span className="font-construct-mono text-xs tracking-[0.18em] text-[#ff6200] uppercase">
                MASIH BINGUNG?
              </span>
              <h3
                data-cursor="cta"
                data-cursor-label="BANTUAN"
                className="group/faqhead relative mt-2 inline-block cursor-default font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] leading-[0.98] text-[#ffffe3] uppercase"
              >
                <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/faqhead:-translate-y-0.5 group-hover/faqhead:text-white">
                  TIDAK MENEMUKAN{" "}
                </span>
                <span className="relative inline-block text-[#ffffe3] transition-colors duration-300 group-hover/faqhead:text-[#ea301f]">
                  JAWABAN?
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-1 left-0 h-[2px] w-full origin-right scale-x-0 bg-[#ea301f] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/faqhead:origin-left group-hover/faqhead:scale-x-100"
                  />
                </span>
              </h3>
            </div>

            {/* Right 50% (Columns 3–4, aligned at 50% vertical dashed line) */}
            <div className="md:w-1/2 space-y-5">
              <p className="max-w-md text-sm sm:text-base text-[#a3a3a3] leading-relaxed">
                &ldquo;Konsultasikan langsung model potongan rambut, jeda sholat, atau ketersediaan
                pomade &amp; treatment bersama Khibran Hawari.&rdquo;
              </p>
              <div className="flex flex-wrap gap-3">
                  <a
                    href="https://wa.me/6282175066596"
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="cta"
                    data-cursor-label="CHAT ↗"
                    className="bh-diag-hover inline-flex min-h-[52px] items-center justify-center gap-2 border border-[#ffffe3]/30 bg-[#141416] px-6 font-construct-mono text-xs uppercase tracking-wider text-[#ffffe3] press-tactile"
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span>CHAT WHATSAPP</span>
                  </a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
