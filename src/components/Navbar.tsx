"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, LogOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: "CUSTOMER" | "OWNER";
}

/** 64x64px Emblem Kotak Oranye #ff6200 dengan Cutout Huruf "E" Tajam (100% gaya Brass Hands) */
function BrassEigibEmblem({ size = 64 }: { size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="flex shrink-0 items-center justify-center bg-[#ff6200]"
    >
      <svg
        viewBox="0 0 64 64"
        className="h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Blocky industrial stenciled "E" cutout ala Brass Hands emblem */}
        <path
          d="M16 14H48L44.5 23.5H27.5V28H42.5L40 36H27.5V40.5H48L44.5 50H16V14Z"
          fill="#141416"
        />
      </svg>
    </div>
  );
}

/** Wordmark Bertumpuk 2 Baris ("EIGIB / BARBER") ala Brass Hands lockup */
function BrassEigibWordmark() {
  return (
    <div
      className="flex h-[56px] xl:h-[64px] flex-col justify-center font-fc-condensed text-[28px] xl:text-[32px] leading-[0.84] tracking-[0.02em] text-[#d3d8dc] uppercase select-none"
      aria-label="Eigib Barbershop"
    >
      <span>EIGIB</span>
      <span>BARBER</span>
    </div>
  );
}

/** 4 Corner L-Brackets + Animated Diagonal Stripe Hatch CTA Button (100% Brass Hands CTA) */
function BrassTacticalCta({
  href = "/booking",
  label = "PESAN JADWAL",
  fullWidth = false,
  onClick,
}: {
  href?: string;
  label?: string;
  fullWidth?: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`bh-cta-btn relative flex items-center justify-center overflow-hidden bg-[#ff781e]/24 transition-colors duration-300 press-tactile ${
        fullWidth ? "w-full h-[72px]" : "w-[193px] h-[64px] xl:h-[72px] px-[22px]"
      }`}
    >
      {/* Animated 135deg Diagonal Hatch Background Layer */}
      <span
        aria-hidden="true"
        className="bh-cta-stripes pointer-events-none absolute inset-0 z-0 transition-opacity duration-200"
      />

      {/* 4 Sudut L-Bracket SVGs (10x10px, #ff781e) */}
      <svg
        viewBox="0 0 10 10"
        className="pointer-events-none absolute top-0 left-0 z-10 h-2.5 w-2.5 text-[#ff781e]"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M0 0H10V1.5H1.5V10H0V0Z" />
      </svg>
      <svg
        viewBox="0 0 10 10"
        className="pointer-events-none absolute top-0 right-0 z-10 h-2.5 w-2.5 text-[#ff781e]"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M10 0V10H8.5V1.5H0V0H10Z" />
      </svg>
      <svg
        viewBox="0 0 10 10"
        className="pointer-events-none absolute bottom-0 left-0 z-10 h-2.5 w-2.5 text-[#ff781e]"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M0 10V0H1.5V8.5H10V10H0Z" />
      </svg>
      <svg
        viewBox="0 0 10 10"
        className="pointer-events-none absolute bottom-0 right-0 z-10 h-2.5 w-2.5 text-[#ff781e]"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M10 10H0V8.5H8.5V0H10V10Z" />
      </svg>

      {/* Button Text */}
      <span className="bh-cta-label relative z-20 font-construct-mono text-[15px] tracking-[-0.02em] text-[#ff7235] uppercase whitespace-nowrap transition-colors duration-200">
        {label}
      </span>
    </Link>
  );
}

/** Dual Orange Dashed Marquee Ticker Strip (persis Brass Hands Client Strip) */
function BrassTickerStrip() {
  const items = [
    "CUKUR DEWASA RP 35K",
    "ANAK -12 TH RP 20K",
    "CUKUR + CUCI + VITAMIN",
    "SHAVING / KUMIS & JENGGOT",
    "HIGHLIGHT / CAT WARNA",
    "KERATIN SMOOTHING",
    "PERMING",
    "POMADE & HAIR CARE",
    "SIMPANG PISANG · PADANG",
    "1 KURSI EKSKLUSIF KHIBRAN",
  ];

  return (
    <section
      aria-label="Layanan & Informasi Studio"
      className="relative z-10 flex h-[40px] md:h-[52px] w-full flex-col justify-center overflow-hidden border-y border-dashed border-[#ff6200]/75 bh-carbon-bg"
    >
      <div className="animate-marquee flex items-center gap-10 whitespace-nowrap font-construct-mono text-[12px] md:text-[13px] tracking-[0.06em] text-[#c4c9cd] uppercase">
        {[...items, ...items].map((label, idx) => (
          <span key={idx} className="inline-flex items-center gap-10">
            <span>{label}</span>
            <span className="text-[#ff6200]/80" aria-hidden="true">
              {"///"}
            </span>
          </span>
        ))}
      </div>
    </section>
  );
}

const DROPDOWN_SERVICES = [
  { label: "CUKUR RAMBUT", href: "/#layanan" },
  { label: "HAIR TREATMENT", href: "/#layanan" },
  { label: "KATALOG PRODUK", href: "/#produk" },
  { label: "TIKET RESERVASI", href: "/reservations" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileSubOpen, setMobileSubOpen] = useState(true);
  const [wibTime, setWibTime] = useState("--:--");
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sembunyikan Navbar User ketika berada di halaman Admin (/admin memakai sidebar FC88)
  const isAdminRoute = pathname?.startsWith("/admin");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(now);
      setWibTime(formatted);
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isAdminRoute) return;
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active) return;
        setUser(json?.success ? json.data.user : null);
      })
      .catch(() => {
        if (active) setUser(null);
      });
    return () => {
      active = false;
    };
  }, [pathname, isAdminRoute]);

  // Tutup dropdown saat klik di luar atau tekan Escape
  useEffect(() => {
    const handleOutside = (e: PointerEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setDrawerOpen(false);
      }
    };
    window.addEventListener("pointerdown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("pointerdown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, []);

  // Lock body scroll saat overlay modal terbuka
  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      setDrawerOpen(false);
      setDropdownOpen(false);
      toast.success("Berhasil keluar dari akun.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Gagal logout. Coba lagi.");
    }
  }

  function handleDropdownEnter() {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setDropdownOpen(true);
  }

  function handleDropdownLeave() {
    closeTimeoutRef.current = setTimeout(() => setDropdownOpen(false), 120);
  }

  if (isAdminRoute) {
    return null;
  }

  const portalTarget = user?.role === "OWNER" ? "/admin" : user ? "/reservations" : "/login";
  const portalLabel = user?.role === "OWNER" ? "PORTAL" : user ? "TIKET" : "MASUK";

  return (
    <header role="banner" className="relative z-40 w-full bh-carbon-bg">
      {/* 1. TOP INDUSTRIAL HUD BAR (Normal flow: tidak menempel saat discroll) */}
      <div className="relative z-40 h-[64px] md:h-[104px] 2xl:h-[136px] bh-carbon-bg">
        {/* LARGE & SMALL DESKTOP (>= 1280px) */}
        <div className="hidden xl:grid h-full w-full grid-cols-12 items-center gap-5 2xl:gap-10 px-5 2xl:px-10">
          {/* Col 1–2: 64x64 Orange Square Emblem */}
          <div className="col-span-2 flex items-center">
            <Link href="/" aria-label="Beranda Eigib Barbershop" className="press-tactile">
              <BrassEigibEmblem size={64} />
            </Link>
          </div>

          {/* Col 3–6: Wordmark + 3-Line Telemetry Stack */}
          <div className="col-span-4 flex items-center gap-7 2xl:gap-12">
            <Link href="/" className="shrink-0">
              <BrassEigibWordmark />
            </Link>
            <div className="font-construct-mono text-[12.5px] 2xl:text-[15px] leading-[1.52] text-[#c4c9cd] uppercase whitespace-nowrap">
              <p>DESIGNED FOR MEN&apos;S GROOMING</p>
              <p>STATUS: KHIBRAN SOLO-OPERATED</p>
              <p>CUKUR / TREATMENT / HAIR CARE</p>
            </div>
          </div>

          {/* Col 7–9: Nav Row + Live Location Telemetry Row */}
          <div className="col-span-3 flex flex-col justify-center gap-4 2xl:gap-5">
            <nav
              aria-label="Navigasi Utama"
              className="flex w-full items-center justify-between gap-4 font-construct-mono text-[15px] leading-[1.5] uppercase text-[#ff6200]"
            >
              {/* Dropdown LAYANAN v */}
              <div
                ref={dropdownRef}
                className="relative"
                onMouseEnter={handleDropdownEnter}
                onMouseLeave={handleDropdownLeave}
              >
                <button
                  type="button"
                  aria-expanded={dropdownOpen}
                  aria-haspopup="menu"
                  data-cursor="cta"
                  data-cursor-label="MENU ▾"
                  onClick={() => setDropdownOpen((v) => !v)}
                  className={`relative z-[51] -ml-3.5 -my-2 flex h-[40px] items-center gap-2 px-3.5 uppercase transition-colors duration-150 press-tactile ${
                    dropdownOpen
                      ? "bg-[#ff6200] text-[#141416]"
                      : "bg-transparent text-[#ff6200]"
                  }`}
                >
                  <span className="whitespace-nowrap">LAYANAN</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-150 ${
                      dropdownOpen ? "rotate-180 text-[#141416]" : "text-[#ff6200]"
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      role="menu"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.14 }}
                      className="absolute top-[32px] left-[-14px] z-[50] w-[230px] border border-[#c4c9cd] bg-[#141416]"
                    >
                      {DROPDOWN_SERVICES.map((item, idx) => (
                        <Link
                          key={item.label}
                          href={item.href}
                          role="menuitem"
                          onClick={() => setDropdownOpen(false)}
                          className={`bh-menu-item flex h-[44px] items-center justify-between px-4 font-construct-mono text-[14px] leading-none text-[#c4c9cd] uppercase transition-colors duration-150 ${
                            idx > 0 ? "border-t border-[#c4c9cd]/50" : ""
                          }`}
                        >
                          <span>{item.label}</span>
                          <span className="bh-menu-arrows opacity-0 text-xs text-[#ff6200] transition-opacity">
                            &gt;&gt;&gt;
                          </span>
                        </Link>
                      ))}
                      {user?.role === "OWNER" && (
                        <Link
                          href="/admin"
                          role="menuitem"
                          onClick={() => setDropdownOpen(false)}
                          className="bh-menu-item flex h-[44px] items-center justify-between border-t border-[#c4c9cd]/50 px-4 font-construct-mono text-[14px] leading-none text-[#ff6200] uppercase transition-colors duration-150"
                        >
                          <span>DASHBOARD OWNER</span>
                          <span className="bh-menu-arrows opacity-0 text-xs text-[#ff6200] transition-opacity">
                            &gt;&gt;&gt;
                          </span>
                        </Link>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* PRODUK dengan [ PRODUK ] Bracket Hover */}
              <Link
                href="/#produk"
                data-cursor="cta"
                data-cursor-label="PRODUK"
                className="bh-link-brackets relative inline-flex items-center whitespace-nowrap press-tactile"
              >
                <span
                  aria-hidden="true"
                  className="bh-bracket pointer-events-none absolute right-full top-0 pr-0.5 opacity-0 transition-opacity duration-150"
                >
                  [
                </span>
                <span>PRODUK</span>
                <span
                  aria-hidden="true"
                  className="bh-bracket pointer-events-none absolute left-full top-0 pl-0.5 opacity-0 transition-opacity duration-150"
                >
                  ]
                </span>
              </Link>

              {/* PORTAL / TIKET / MASUK + Logout jika aktif */}
              <div className="flex items-center gap-3">
                <Link
                  href={portalTarget}
                  data-cursor="cta"
                  data-cursor-label={portalLabel}
                  className="bh-link-brackets relative inline-flex items-center whitespace-nowrap press-tactile"
                >
                  <span
                    aria-hidden="true"
                    className="bh-bracket pointer-events-none absolute right-full top-0 pr-0.5 opacity-0 transition-opacity duration-150"
                  >
                    [
                  </span>
                  <span>{portalLabel}</span>
                  <span
                    aria-hidden="true"
                    className="bh-bracket pointer-events-none absolute left-full top-0 pl-0.5 opacity-0 transition-opacity duration-150"
                  >
                    ]
                  </span>
                </Link>
                {user && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    title="Keluar akun"
                    aria-label="Keluar akun"
                    className="text-[#c4c9cd] transition-colors hover:text-[#ff6200]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </nav>

            {/* Telemetry Location Row */}
            <div className="flex w-full items-center justify-between gap-2 font-construct-mono text-[13px] 2xl:text-[14px] text-[#c4c9cd] uppercase whitespace-nowrap">
              <span>STUDIO: ACTIVE</span>
              <span>/</span>
              <span>PADANG {wibTime} WIB</span>
            </div>
          </div>

          {/* Col 10–12: Tactical CTA */}
          <div className="col-span-3 flex justify-end">
            <BrassTacticalCta />
          </div>
        </div>

        {/* TABLET HEADER (768px – 1279px) */}
        <div className="hidden md:flex xl:hidden h-full w-full items-center justify-between gap-6 px-5">
          <div className="flex items-center gap-6">
            <Link href="/" aria-label="Beranda Eigib Barbershop" className="press-tactile">
              <BrassEigibEmblem size={64} />
            </Link>
            <Link href="/">
              <BrassEigibWordmark />
            </Link>
          </div>

          <div className="flex items-center gap-6">
            <BrassTacticalCta />
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-[64px] items-center px-2 font-construct-mono text-[16px] uppercase text-[#ff6200] press-tactile"
            >
              MENU
            </button>
          </div>
        </div>

        {/* MOBILE 3-COLUMN GRID HEADER (< 768px, Persis Brass Hands 1fr 64px 1fr) */}
        <div className="grid md:hidden h-[64px] w-full grid-cols-[1fr_64px_1fr] items-center">
          <Link
            href="/booking"
            className="flex h-full items-center justify-center font-construct-mono text-[15px] uppercase text-[#ff6200] press-tactile"
          >
            BOOKING
          </Link>
          <Link href="/" aria-label="Beranda Eigib Barbershop" className="flex items-center justify-center">
            <BrassEigibEmblem size={64} />
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex h-full items-center justify-center font-construct-mono text-[15px] uppercase text-[#ff6200] press-tactile"
          >
            MENU
          </button>
        </div>
      </div>

      {/* 2. CLIENT / STUDIO DUAL-DASHED MARQUEE STRIP */}
      <BrassTickerStrip />

      {/* 3. TABLET & MOBILE FULL-SCREEN MODAL MENU (Brass Hands Dialog Style) */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Menu Navigasi Eigib"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bh-carbon-bg xl:hidden"
          >
            <div>
              {/* Repeated Top Bar with CLOSE */}
              <div className="grid md:hidden h-[64px] w-full grid-cols-[1fr_64px_1fr] items-center">
                <Link
                  href="/booking"
                  onClick={() => setDrawerOpen(false)}
                  className="flex h-full items-center justify-center font-construct-mono text-[15px] uppercase text-[#ff6200]"
                >
                  BOOKING
                </Link>
                <Link
                  href="/"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center justify-center"
                >
                  <BrassEigibEmblem size={64} />
                </Link>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="flex h-full items-center justify-center font-construct-mono text-[15px] uppercase text-[#ff6200]"
                >
                  CLOSE
                </button>
              </div>

              <div className="hidden md:flex xl:hidden h-[104px] w-full items-center justify-between px-5">
                <div className="flex items-center gap-6">
                  <Link href="/" onClick={() => setDrawerOpen(false)}>
                    <BrassEigibEmblem size={64} />
                  </Link>
                  <BrassEigibWordmark />
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="flex h-[64px] items-center px-2 font-construct-mono text-[16px] uppercase text-[#ff6200]"
                >
                  CLOSE
                </button>
              </div>

              {/* Keep Marquee Strip Visible inside Modal */}
              <BrassTickerStrip />

              {/* Vertical Full-Width Nav Rows */}
              <nav aria-label="Menu Mobile" className="px-5 pt-4 font-construct-mono uppercase">
                <div className="border-b border-[#c4c9cd]/40">
                  <button
                    type="button"
                    onClick={() => setMobileSubOpen((v) => !v)}
                    className="flex h-[64px] w-full items-center justify-between text-[16px] text-[#ff6200]"
                  >
                    <span>LAYANAN &amp; PROSEDUR</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        mobileSubOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {mobileSubOpen && (
                    <div className="border-t border-[#c4c9cd]/25 pb-2">
                      {DROPDOWN_SERVICES.map((item) => (
                        <Link
                          key={item.label}
                          href={item.href}
                          onClick={() => setDrawerOpen(false)}
                          className="flex h-[48px] items-center justify-between pl-4 text-[14px] text-[#c4c9cd] hover:text-[#ff6200]"
                        >
                          <span>{item.label}</span>
                          <span className="text-xs text-[#ff6200]">&gt;&gt;&gt;</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <Link
                  href="/#produk"
                  onClick={() => setDrawerOpen(false)}
                  className="flex h-[64px] items-center justify-between border-b border-[#c4c9cd]/40 text-[16px] text-[#ff6200]"
                >
                  <span>KATALOG PRODUK</span>
                </Link>

                <Link
                  href="/reservations"
                  onClick={() => setDrawerOpen(false)}
                  className="flex h-[64px] items-center justify-between border-b border-[#c4c9cd]/40 text-[16px] text-[#ff6200]"
                >
                  <span>TIKET RESERVASI</span>
                </Link>

                {user?.role === "OWNER" && (
                  <Link
                    href="/admin"
                    onClick={() => setDrawerOpen(false)}
                    className="flex h-[64px] items-center justify-between border-b border-[#c4c9cd]/40 text-[16px] text-[#00cf78]"
                  >
                    <span>PORTAL OWNER ADMIN</span>
                  </Link>
                )}

                {user ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex h-[64px] w-full items-center justify-between border-b border-[#c4c9cd]/40 text-[16px] text-[#c4c9cd] hover:text-[#ff6200]"
                  >
                    <span>KELUAR ({user.name})</span>
                    <LogOut className="h-4 w-4" />
                  </button>
                ) : (
                  <div className="grid grid-cols-2 border-b border-[#c4c9cd]/40">
                    <Link
                      href="/login"
                      onClick={() => setDrawerOpen(false)}
                      className="flex h-[64px] items-center justify-center border-r border-[#c4c9cd]/40 text-[15px] text-[#ff6200]"
                    >
                      MASUK
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setDrawerOpen(false)}
                      className="flex h-[64px] items-center justify-center text-[15px] text-[#c4c9cd]"
                    >
                      DAFTAR
                    </Link>
                  </div>
                )}
              </nav>
            </div>

            {/* Bottom Telemetry & Full-Width CTA */}
            <div className="p-5 pt-8 space-y-5">
              <div className="font-construct-mono text-[13px] leading-[1.6] text-[#c4c9cd] uppercase">
                <p>PRECISION GROOMING · KHIBRAN HAWARI</p>
                <p>STUDIO: BELIMBING, PADANG</p>
                <p>LIVE TIME: {wibTime} WIB (10:00–21:00)</p>
              </div>
              <BrassTacticalCta fullWidth onClick={() => setDrawerOpen(false)} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
