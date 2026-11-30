"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, CornerDownRight, ExternalLink } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

/**
 * 3D Isometric Block Letter "E"
 * Direkayasa dengan proyeksi aksonometrik 30 derajat murni SVG (tanpa 3D engine berat),
 * 7 bidang facet berbayang (highlight, mid-tone, shadow), garis kontur teknis,
 * dan overlay sketsa pensil gambar teknik CAD dengan garis proyeksi dan penanda sudut 30°.
 */
export function IsometricLetterE() {
  return (
    <div className="relative flex h-full min-h-[260px] w-full items-center justify-center overflow-hidden p-4">
      {/* Background CAD Construction Grid & Drafting Guides */}
      <svg
        viewBox="0 0 320 320"
        className="h-full w-full max-w-[280px] select-none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Isometric 3D Eigib Letter E CAD Blueprint"
      >
        <defs>
          {/* Gradients untuk bayangan bidang 3D */}
          <linearGradient id="facetTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff6b57" />
            <stop offset="100%" stopColor="#fa3600" />
          </linearGradient>
          <linearGradient id="facetFront" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ea301f" />
            <stop offset="100%" stopColor="#c41f11" />
          </linearGradient>
          <linearGradient id="facetSide" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#991b1b" />
            <stop offset="100%" stopColor="#540a0a" />
          </linearGradient>
          <linearGradient id="facetUnder" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#450a0a" />
            <stop offset="100%" stopColor="#2b0505" />
          </linearGradient>
        </defs>

        {/* --- DRAFTING PENCIL & PROJECTION GUIDELINES --- */}
        <g stroke="rgba(255, 255, 227, 0.22)" strokeWidth="0.8">
          {/* Sumbu Proyeksi 30 Derajat Isometrik */}
          <line x1="20" y1="235" x2="300" y2="72" strokeDasharray="3 3" />
          <line x1="300" y1="235" x2="20" y2="72" strokeDasharray="3 3" />
          <line x1="160" y1="20" x2="160" y2="300" strokeDasharray="3 3" />

          {/* Garis batas dimensi & tick marks */}
          <line x1="45" y1="85" x2="35" y2="85" />
          <line x1="45" y1="245" x2="35" y2="245" />
          <line x1="40" y1="85" x2="40" y2="245" strokeDasharray="2 2" />

          <line x1="90" y1="270" x2="230" y2="190" strokeDasharray="2 2" />
        </g>

        {/* Tanda Crosshair '+' Teknik CAD */}
        <g stroke="#ea301f" strokeWidth="1">
          <line x1="37" y1="40" x2="43" y2="40" />
          <line x1="40" y1="37" x2="40" y2="43" />

          <line x1="277" y1="40" x2="283" y2="40" />
          <line x1="280" y1="37" x2="280" y2="43" />

          <line x1="277" y1="280" x2="283" y2="280" />
          <line x1="280" y1="277" x2="280" y2="283" />

          <line x1="37" y1="280" x2="43" y2="280" />
          <line x1="40" y1="277" x2="40" y2="283" />
        </g>

        {/* Anotasi Dimensi Teks Monospaced */}
        <text
          x="44"
          y="168"
          fill="rgba(255, 255, 227, 0.45)"
          fontSize="8"
          fontFamily="monospace"
          letterSpacing="0.1em"
        >
          H: 160mm
        </text>
        <text
          x="175"
          y="282"
          fill="rgba(255, 255, 227, 0.45)"
          fontSize="8"
          fontFamily="monospace"
          letterSpacing="0.1em"
        >
          AXIS 30° ISO
        </text>

        {/* --- 3D ISOMETRIC "E" FACETED GEOMETRY --- */}
        {/*
            Koordinat isometrik presisi balok 'E':
            - Tiang vertikal: W: 36, D: 42, H: 140
            - Palang Atas: L: 80, W: 36
            - Palang Tengah: L: 62, W: 30
            - Palang Bawah: L: 80, W: 36
        */}
        <g id="isometric-E-solid" className="transition-transform duration-500 ease-out hover:scale-105">
          {/* 1. Muka Depan (Front Facets - Tone Sedang #ea301f) */}
          {/* Tiang Vertikal Depan */}
          <polygon
            points="100,105 130,122 130,232 100,215"
            fill="url(#facetFront)"
            stroke="#ffffe3"
            strokeWidth="0.8"
            strokeOpacity="0.4"
          />

          {/* Palang Atas Depan */}
          <polygon
            points="130,122 195,159 195,185 130,148"
            fill="url(#facetFront)"
            stroke="#ffffe3"
            strokeWidth="0.8"
            strokeOpacity="0.4"
          />

          {/* Palang Tengah Depan */}
          <polygon
            points="130,165 180,194 180,216 130,187"
            fill="url(#facetFront)"
            stroke="#ffffe3"
            strokeWidth="0.8"
            strokeOpacity="0.4"
          />

          {/* Palang Bawah Depan */}
          <polygon
            points="130,206 195,243 195,269 130,232"
            fill="url(#facetFront)"
            stroke="#ffffe3"
            strokeWidth="0.8"
            strokeOpacity="0.4"
          />

          {/* 2. Muka Atas (Top Facets - Highlight Cerah #fa3600) */}
          {/* Top Tiang Vertikal */}
          <polygon
            points="100,105 130,122 165,102 135,85"
            fill="url(#facetTop)"
            stroke="#ffffe3"
            strokeWidth="0.8"
            strokeOpacity="0.5"
          />

          {/* Top Palang Atas */}
          <polygon
            points="135,85 165,102 230,139 200,122"
            fill="url(#facetTop)"
            stroke="#ffffe3"
            strokeWidth="0.8"
            strokeOpacity="0.5"
          />

          {/* Top Palang Tengah */}
          <polygon
            points="130,165 160,147 210,176 180,194"
            fill="url(#facetTop)"
            stroke="#ffffe3"
            strokeWidth="0.8"
            strokeOpacity="0.5"
          />

          {/* Top Palang Bawah */}
          <polygon
            points="130,206 160,188 225,225 195,243"
            fill="url(#facetTop)"
            stroke="#ffffe3"
            strokeWidth="0.8"
            strokeOpacity="0.5"
          />

          {/* 3. Muka Samping Kanan (Right / End Faces - Shadow #991b1b) */}
          {/* Ujung Palang Atas */}
          <polygon
            points="195,159 230,139 230,165 195,185"
            fill="url(#facetSide)"
            stroke="#ffffe3"
            strokeWidth="0.8"
            strokeOpacity="0.4"
          />

          {/* Ujung Palang Tengah */}
          <polygon
            points="180,194 210,176 210,198 180,216"
            fill="url(#facetSide)"
            stroke="#ffffe3"
            strokeWidth="0.8"
            strokeOpacity="0.4"
          />

          {/* Ujung Palang Bawah */}
          <polygon
            points="195,243 225,225 225,251 195,269"
            fill="url(#facetSide)"
            stroke="#ffffe3"
            strokeWidth="0.8"
            strokeOpacity="0.4"
          />

          {/* 4. Muka Bawah / Rongga Celah (Underside Cutouts - Deep Dark Shadow) */}
          {/* Kolong Bawah Palang Atas */}
          <polygon
            points="130,148 195,185 165,202 130,165"
            fill="url(#facetUnder)"
          />

          {/* Kolong Bawah Palang Tengah */}
          <polygon
            points="130,187 180,216 150,233 130,206"
            fill="url(#facetUnder)"
          />

          {/* 5. Garis Luar Tegas & Rangka Isometrik */}
          <polyline
            points="135,85 100,105 100,215 130,232 195,269 225,251 225,225 195,243 180,216 210,198 210,176 180,194 195,185 230,165 230,139 135,85"
            fill="none"
            stroke="#ffffe3"
            strokeWidth="1.4"
          />
        </g>
      </svg>
    </div>
  );
}

/**
 * Monumental Blueprint CAD Letters "E I G I B"
 * Dilengkapi dengan filter SVG Displacement & Turbulence,
 * mengemulasikan efek rembesan tinta cair (organic liquid ink bleed) yang merekah
 * saat kursor digerakkan atau saat discroll ke area bawah.
 */
export function MonumentalEigibCad() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  // Spring animation untuk perluasan radius lingkaran masker tinta
  const targetRadius = isHovered ? 85 : 22;
  const radiusMotion = useMotionValue(22);
  const smoothRadius = useSpring(radiusMotion, {
    stiffness: 70,
    damping: 18,
    mass: 0.6,
  });

  useEffect(() => {
    radiusMotion.set(targetRadius);
  }, [targetRadius, radiusMotion]);

  const radiusPct = useTransform(smoothRadius, (val) => `${val}%`);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  }

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseMove={handleMouseMove}
      className="group relative h-[180px] sm:h-[260px] md:h-[340px] w-full overflow-hidden border-y border-[#ffffe3]/15 bg-[#09080a]"
    >
      {/* CAD Border Plus Crosshairs di 4 Sudut */}
      <span className="absolute left-2 top-2 z-20 font-mono-tech text-[10px] text-[#ea301f] select-none">
        +
      </span>
      <span className="absolute right-2 top-2 z-20 font-mono-tech text-[10px] text-[#ea301f] select-none">
        +
      </span>
      <span className="absolute left-2 bottom-2 z-20 font-mono-tech text-[10px] text-[#ea301f] select-none">
        +
      </span>
      <span className="absolute right-2 bottom-2 z-20 font-mono-tech text-[10px] text-[#ea301f] select-none">
        +
      </span>

      {/* Anotasi Teknis CAD Gambar Kerja */}
      <div className="absolute left-6 top-3 z-20 hidden sm:flex items-center gap-3 font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#a3a3a3]">
        <span className="text-[#ea301f]">CAD DWG 01.A</span>
        <span>·</span>
        <span>EIGIB BARBERSHOP SPEC 2026</span>
        <span>·</span>
        <span>SCALE: 1:1</span>
      </div>

      <div className="absolute right-6 top-3 z-20 hidden sm:flex items-center gap-3 font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#a3a3a3]">
        <span>TOLERANCE ±0.05MM</span>
        <span>·</span>
        <span className="text-[#ffffe3]">
          {isHovered ? "INK INJECTION ACTIVE" : "HOVER / DRAG TO BLEED"}
        </span>
      </div>

      {/* SVG Container: Layer 1 Wireframe + Layer 2 Ink Bleed Mask */}
      <svg
        viewBox="0 0 1400 360"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full select-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Organic Fluid Displacement Filter (Mirip 100% dengan heron AI sharedDisplacementFilter) */}
          <filter id="eigibDisplacementFilter" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.04 0.05"
              numOctaves="4"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="90"
              xChannelSelector="R"
              yChannelSelector="G"
              result="displaced"
            />
            <feGaussianBlur in="displaced" stdDeviation="1.5" result="blurred" />
            <feComponentTransfer in="blurred" result="contrast">
              <feFuncA type="linear" slope="2.4" intercept="-0.7" />
            </feComponentTransfer>
          </filter>

          {/* Mask Tinta Dinamis yang Merekah Mengikuti Posisi Kursor */}
          <mask id="eigibInkMask">
            <rect width="100%" height="100%" fill="black" />
            <motion.circle
              cx={`${mousePos.x}%`}
              cy={`${mousePos.y}%`}
              r={radiusPct}
              fill="white"
              style={{ filter: "url(#eigibDisplacementFilter)" }}
            />
          </mask>
        </defs>

        {/* --- LAYER 1: BASE WIREFRAME CAD OUTLINES DENGAN DIMENSI --- */}
        <g stroke="rgba(255, 255, 227, 0.35)" strokeWidth="1.2" fill="none">
          {/* Huruf 'E' Wireframe Outline */}
          <path d="M 120 70 L 290 70 L 290 115 L 180 115 L 180 155 L 265 155 L 265 200 L 180 200 L 180 245 L 295 245 L 295 290 L 120 290 Z" />
          {/* Garis Ukur E */}
          <line x1="105" y1="70" x2="105" y2="290" strokeDasharray="3 3" stroke="#ea301f" strokeOpacity="0.5" />
          <line x1="100" y1="70" x2="110" y2="70" stroke="#ea301f" />
          <line x1="100" y1="290" x2="110" y2="290" stroke="#ea301f" />

          {/* Huruf 'I' Wireframe Outline */}
          <path d="M 370 70 L 440 70 L 440 290 L 370 290 Z" />
          {/* Garis Ukur I */}
          <line x1="370" y1="55" x2="440" y2="55" strokeDasharray="3 3" stroke="#ea301f" strokeOpacity="0.5" />

          {/* Huruf 'G' Wireframe Outline */}
          <path d="M 680 115 L 680 70 L 520 70 L 520 290 L 685 290 L 685 175 L 595 175 L 595 215 L 630 215 L 630 245 L 575 245 L 575 115 Z" />
          {/* Crosshair di Pusat Busur G */}
          <line x1="598" y1="180" x2="602" y2="180" stroke="#ea301f" />
          <line x1="600" y1="178" x2="600" y2="182" stroke="#ea301f" />

          {/* Huruf 'I' Kedua Wireframe Outline */}
          <path d="M 765 70 L 835 70 L 835 290 L 765 290 Z" />

          {/* Huruf 'B' Wireframe Outline */}
          <path d="M 915 70 L 1055 70 C 1115 70 1115 155 1060 170 C 1120 185 1120 290 1055 290 L 915 290 Z M 980 115 L 1035 115 C 1055 115 1055 145 1035 145 L 980 145 Z M 980 185 L 1035 185 C 1055 185 1055 245 1035 245 L 980 245 Z" />
          {/* Crosshair di Pusat Loop B */}
          <line x1="1035" y1="130" x2="1035" y2="130" stroke="#ea301f" />
          <line x1="1035" y1="215" x2="1035" y2="215" stroke="#ea301f" />
        </g>

        {/* Garis Konstruksi Horizontal Lembar Kerja CAD */}
        <g stroke="rgba(255, 255, 227, 0.15)" strokeWidth="0.8">
          <line x1="80" y1="70" x2="1320" y2="70" strokeDasharray="4 4" />
          <line x1="80" y1="180" x2="1320" y2="180" strokeDasharray="2 4" />
          <line x1="80" y1="290" x2="1320" y2="290" strokeDasharray="4 4" />
        </g>

        {/* --- LAYER 2: SOLID INK FILL DENGAN DISPLACEMENT MASK ORGANIK --- */}
        <g mask="url(#eigibInkMask)" fill="#ffffe3">
          {/* Solid Glyphs 'E' */}
          <path d="M 120 70 L 290 70 L 290 115 L 180 115 L 180 155 L 265 155 L 265 200 L 180 200 L 180 245 L 295 245 L 295 290 L 120 290 Z" />
          {/* Solid Glyphs 'I' */}
          <path d="M 370 70 L 440 70 L 440 290 L 370 290 Z" />
          {/* Solid Glyphs 'G' */}
          <path d="M 680 115 L 680 70 L 520 70 L 520 290 L 685 290 L 685 175 L 595 175 L 595 215 L 630 215 L 630 245 L 575 245 L 575 115 Z" />
          {/* Solid Glyphs 'I' */}
          <path d="M 765 70 L 835 70 L 835 290 L 765 290 Z" />
          {/* Solid Glyphs 'B' */}
          <path d="M 915 70 L 1055 70 C 1115 70 1115 155 1060 170 C 1120 185 1120 290 1055 290 L 915 290 Z M 980 115 L 1035 115 C 1055 115 1055 145 1035 145 L 980 145 Z M 980 185 L 1035 185 C 1055 185 1055 245 1035 245 L 980 245 Z" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Komponen Heron AI-Style Blueprint CAD Footer untuk Eigib Barbershop
 * Mengadopsi arsitektur modular grid 1px, 3D Isometric Letter E, Form Subscribe dinamis,
 * Navigasi menu terstruktur, dan teks Monumental CAD "EIGIB" dengan rembesan tinta.
 */
export function BlueprintCadFooter() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!isEmailValid) return;
    setLoading(true);

    // Simulasi penyimpanan newsletter / subscriber
    await new Promise((r) => setTimeout(r, 600));
    setLoading(false);
    setSubmitted(true);
    toast.success("Terima kasih! Anda akan menerima update jadwal & promo Eigib.");
  }

  return (
    <section className="relative w-full border-t border-[#ffffe3]/15 bg-[#09080a] text-[#ffffe3]">
      {/* 1. TOP HEADER & NEWSLETTER GRID */}
      <div className="grid grid-cols-1 border-b border-[#ffffe3]/15 lg:grid-cols-12">
        {/* Left Headline */}
        <div className="border-b border-[#ffffe3]/15 p-6 sm:p-10 lg:col-span-7 lg:border-b-0 lg:border-r">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#ea301f]">
            Arsitektur Grooming & Barbershop
          </span>
          <h2 className="mt-3 font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold uppercase tracking-[-0.03em] leading-[1.15] text-[#ffffe3]">
            Pengalaman Cukur Rambut Presisi &amp; Perawatan Eksklusif Pria di Padang.
          </h2>
        </div>

        {/* Right Subscribe Form */}
        <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-5 bg-[#111111]/40">
          <div>
            <div className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#a3a3a3]">
              Update Jadwal &amp; Slot Khusus
            </div>
            <p className="mt-2 text-sm text-[#a3a3a3] leading-relaxed">
              Dapatkan notifikasi hari libur, ketersediaan slot hari raya, dan informasi restock pomade &amp; vitamin rambut.
            </p>
          </div>

          <div className="mt-6">
            {submitted ? (
              <div className="flex items-center gap-2 border border-[#ea301f]/40 bg-[#ea301f]/10 p-3 font-mono-tech text-xs text-[#ffffe3]">
                <CheckCircle2 className="h-4 w-4 text-[#ea301f]" />
                <span>Email Anda telah terdaftar. Kami akan mengabari slot terbaru!</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="relative flex items-center">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Masukkan email Anda..."
                  className="min-h-[48px] w-full border border-[#ffffe3]/20 bg-[#09080a] px-4 pr-14 font-mono-tech text-xs text-[#ffffe3] placeholder:text-[#737373] focus:border-[#ea301f] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!isEmailValid || loading}
                  aria-label="Kirim langganan email"
                  className={`absolute right-1 top-1 bottom-1 flex h-10 w-11 items-center justify-center transition-colors duration-200 ${
                    isEmailValid
                      ? "bg-[#ea301f] text-[#ffffe3] cursor-pointer hover:bg-[#ff4b38]"
                      : "bg-[#222222] text-[#666666] cursor-not-allowed"
                  }`}
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* 2. BODY GRID: NAVIGATION (3 SUB-COLUMNS) + CONTACT (3 SUB-COLUMNS) + 3D ISOMETRIC LOGO (RIGHT COLUMN) */}
      <div className="grid grid-cols-1 border-b border-[#ffffe3]/15 lg:grid-cols-12">
        {/* Left Area (Spans 9 Columns) */}
        <div className="flex flex-col lg:col-span-9 lg:border-r border-[#ffffe3]/15">
          {/* Row A: Navigation Links (3 Columns) */}
          <div className="grid grid-cols-1 border-b border-[#ffffe3]/15 sm:grid-cols-3">
            {/* Col 1: Tentang Eigib */}
            <div className="border-b border-[#ffffe3]/15 p-6 sm:border-b-0 sm:border-r">
              <span className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#a3a3a3]">
                Tentang Eigib
              </span>
              <ul className="mt-4 space-y-2.5 font-display text-sm font-medium text-[#ffffe3]">
                <li>
                  <Link href="/" className="transition-colors hover:text-[#ea301f]">
                    Beranda Utama
                  </Link>
                </li>
                <li>
                  <Link href="/#layanan" className="transition-colors hover:text-[#ea301f]">
                    Khibran Hawari (Solo Barber)
                  </Link>
                </li>
                <li>
                  <Link href="/#produk" className="transition-colors hover:text-[#ea301f]">
                    Katalog Hair Care Resmi
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 2: Layanan & Tarif */}
            <div className="border-b border-[#ffffe3]/15 p-6 sm:border-b-0 sm:border-r">
              <span className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#a3a3a3]">
                Layanan Pilihan
              </span>
              <ul className="mt-4 space-y-2.5 font-display text-sm font-medium text-[#ffffe3]">
                <li>
                  <Link href="/#layanan" className="transition-colors hover:text-[#ea301f]">
                    Cukur Rambut Dewasa
                  </Link>
                </li>
                <li>
                  <Link href="/#layanan" className="transition-colors hover:text-[#ea301f]">
                    Cukur Anak-anak (-12 Th)
                  </Link>
                </li>
                <li>
                  <Link href="/#layanan" className="transition-colors hover:text-[#ea301f]">
                    Hair Color &amp; Smoothing
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 3: Akses Cepat */}
            <div className="p-6">
              <span className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#a3a3a3]">
                Akses Reservasi
              </span>
              <ul className="mt-4 space-y-2.5 font-display text-sm font-medium text-[#ffffe3]">
                <li>
                  <Link href="/booking" className="flex items-center gap-1.5 text-[#ea301f] hover:underline">
                    <span>Pesan Jadwal Kursi</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </li>
                <li>
                  <Link href="/reservations" className="transition-colors hover:text-[#ea301f]">
                    Cek Kode Tiket Reservasi
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="transition-colors hover:text-[#ea301f]">
                    Masuk Akun Owner / Pelanggan
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Row B: Contact Info & Address (3 Columns) */}
          <div className="grid grid-cols-1 sm:grid-cols-3">
            {/* Col 1: Alamat */}
            <div className="border-b border-[#ffffe3]/15 p-6 sm:border-b-0 sm:border-r">
              <span className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#a3a3a3]">
                Alamat Studio
              </span>
              <div className="mt-4 text-xs leading-relaxed text-[#ffffe3]">
                Jl. Simpang Pisang No. 12, Belimbing, Kec. Kuranji, Kota Padang, Sumatera Barat.
              </div>
              <a
                href="https://maps.google.com/?q=Eigib+Barbershop+Belimbing+Padang"
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#ea301f] hover:underline"
              >
                <span>Buka di Google Maps</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            {/* Col 2: Kontak Langsung */}
            <div className="border-b border-[#ffffe3]/15 p-6 sm:border-b-0 sm:border-r">
              <span className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#a3a3a3]">
                Kontak Langsung
              </span>
              <div className="mt-4 space-y-2">
                <div>
                  <span className="block font-mono-tech text-[10px] text-[#737373] uppercase">
                    WhatsApp Konsultasi
                  </span>
                  <a
                    href="https://wa.me/6282175066596"
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono-tech text-xs text-[#ffffe3] hover:text-[#ea301f]"
                  >
                    +62 821-7506-6596
                  </a>
                </div>
                <div>
                  <span className="block font-mono-tech text-[10px] text-[#737373] uppercase">
                    Email Resmi
                  </span>
                  <a
                    href="mailto:owner@eigibbarbershop.com"
                    className="font-mono-tech text-xs text-[#ffffe3] hover:text-[#ea301f]"
                  >
                    owner@eigibbarbershop.com
                  </a>
                </div>
              </div>
            </div>

            {/* Col 3: Media Sosial */}
            <div className="p-6">
              <span className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#a3a3a3]">
                Sosial Media
              </span>
              <div className="mt-4 grid grid-cols-2 gap-2 font-mono-tech text-xs">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#ffffe3] hover:text-[#ea301f]"
                >
                  Instagram ↗
                </a>
                <a
                  href="https://tiktok.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#ffffe3] hover:text-[#ea301f]"
                >
                  TikTok ↗
                </a>
                <a
                  href="https://wa.me/6282175066596"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#ffffe3] hover:text-[#ea301f]"
                >
                  WhatsApp ↗
                </a>
                <a
                  href="/booking"
                  className="text-[#ea301f] hover:underline"
                >
                  Booking ↗
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right Area: 3D Isometric "E" Logo (Spans 3 Columns) */}
        <div className="relative flex items-center justify-center bg-[#111111]/30 p-6 lg:col-span-3">
          <IsometricLetterE />
        </div>
      </div>

      {/* 3. MONUMENTAL CAD "E I G I B" DENGAN INK LIQUID BLEED */}
      <MonumentalEigibCad />

      {/* 4. BLUEPRINT METADATA STRIP */}
      <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-3 px-6 py-4 font-mono-tech text-[11px] text-[#a3a3a3] sm:flex-row">
        <div>
          ©2026 EIGIB BARBERSHOP · ALL RIGHTS RESERVED. SOLO-OPERATED BY KHIBRAN HAWARI.
        </div>
        <div className="flex items-center gap-4">
          <Link href="/booking" className="hover:text-[#ea301f]">
            Kebijakan DP &amp; Reservasi
          </Link>
          <span>·</span>
          <Link href="/login" className="hover:text-[#ea301f]">
            Akses Khusus Owner
          </Link>
        </div>
      </div>
    </section>
  );
}
