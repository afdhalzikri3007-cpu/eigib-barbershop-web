"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import Link from "next/link";
import { ArrowUpRight, MessageSquare } from "lucide-react";
import { useRef, useState } from "react";

const EIGIB_FAQS = [
  {
    q: "Bagaimana jika saya memesan layanan 2 jam sebelum jam istirahat sholat?",
    a: "Sistem tetap mengizinkan (misal Cat Rambut atau Smoothing mulai jam 11:00). Pengerjaan dijeda saat istirahat sholat Zuhur (12:00) dan langsung dilanjutkan pada slot aktif 13:00 tanpa bentrok dengan pelanggan lain.",
  },
  {
    q: "Apakah slot terakhir jam 21:00 bisa untuk semua layanan?",
    a: "Bisa. Slot 21:00 adalah sesi terakhir yang bebas untuk layanan apa pun—pelanggan tetap dilayani hingga tuntas tanpa diburu-buru.",
  },
  {
    q: "Apakah produk hair care bisa dibeli online untuk dikirim kurir?",
    a: "Tidak. Katalog produk hair care (pomade, clay, hair powder, tonic, vitamin) hanya dipesan sebagai tambahan sesi booking atau dibeli langsung di toko dan diserahkan di tempat setelah cukur.",
  },
  {
    q: "Berapa lama batas waktu upload bukti transfer & aturan reschedule?",
    a: "Untuk metode Transfer/QRIS, batas unggah bukti pembayaran adalah 60 menit sebelum slot otomatis dibuka kembali. Pelanggan dapat reschedule mandiri minimal 1 jam sebelum jadwal kedatangan.",
  },
  {
    q: "Mengapa hanya ada 1 kursi dan wajib datang tepat waktu?",
    a: "Eigib dikelola secara solo langsung oleh Khibran Hawari untuk menjaga konsistensi kualitas setiap potongan. Satu slot berarti satu kursi eksklusif khusus untuk Anda tanpa antrean fisik.",
  },
];

/**
 * FAQ Accordion bergaya Swiss Architectural Dashed-Grid (100% inspirasi linie.framer.website/faq)
 * - Kontainer 4 kolom dengan 5 garis panduan vertikal putus-putus (2 kolom / 3 garis di mobile)
 * - Indeks 01–05 rata kiri (25%), pertanyaan 75%, jawaban melebar tepat dari garis 25% hingga 75% (50%)
 * - Mendukung pembukaan banyak item sekaligus (independen, default 01 terbuka)
 * - Animasi scroll: garis progress menyala di rel 25% + word-by-word H1 appear + staggered row reveal
 * - Animasi hover: sapuan hairline oranye #ff6200 di atas baris + indeks bergeser halus + ikon +/- kinetik
 */
export function LinieFaqSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [openIndices, setOpenIndices] = useState<number[]>([0]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 75%", "end 65%"],
  });
  const railScaleY = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 22,
    restDelta: 0.001,
  });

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
          <div className="relative z-10 pb-14 sm:pb-20 lg:pb-24 md:ml-[50%] md:w-1/2">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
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
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{
                      type: "spring",
                      duration: 1.1,
                      bounce: 0.18,
                      delay: 0.06 + i * 0.09,
                    }}
                    className="inline-block"
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </h2>
          </div>

          {/* 2. FAQ ACCORDION ROWS (4-Column Swiss Dashed Grid) */}
          <div className="relative z-10 border-b border-[#ffffe3]/15">
            {EIGIB_FAQS.map((item, idx) => {
              const isOpen = openIndices.includes(idx);
              const numLabel = String(idx + 1).padStart(2, "0");

              return (
                <motion.div
                  key={item.q}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    type: "spring",
                    duration: 0.7,
                    bounce: 0.1,
                    delay: idx * 0.06,
                  }}
                  data-cursor="cta"
                  data-cursor-label={isOpen ? "TUTUP -" : "BACA +"}
                  className="group relative border-t border-[#ffffe3]/15 transition-colors duration-300 md:hover:bg-[#ffffe3]/[0.03]"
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
                        className={`font-sans text-[19px] sm:text-[22px] lg:text-[24px] font-medium tracking-[-0.005em] leading-[1.2] transition-colors duration-200 ${
                          isOpen
                            ? "text-[#ffffff]"
                            : "text-[#ffffe3] md:group-hover:text-[#ffffff]"
                        }`}
                      >
                        {item.q}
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
                              {item.a}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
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
              <h3 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] leading-[0.98] text-[#ffffe3] uppercase">
                TIDAK MENEMUKAN JAWABAN?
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
                  <Link
                    href="/booking"
                    data-cursor="cta"
                    data-cursor-label="BOOK ↗"
                    className="cta-wipe relative overflow-hidden inline-flex min-h-[52px] items-center justify-center gap-2 bg-[#ffffe3] px-6 font-construct-mono text-xs font-semibold uppercase tracking-wider text-[#09080a] press-tactile"
                  >
                    <span className="cta-wipe-bg absolute inset-0 translate-y-full bg-[#ff6200] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]" />
                    <span className="relative z-10 flex items-center gap-2 transition-colors duration-200 hover:text-white">
                      <span>LANGSUNG BOOKING</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
