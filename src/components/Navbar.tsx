"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Calendar, Home, LogOut, Menu, Scissors, ShieldCheck, Ticket, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { RollingLink } from "./MotionPrimitives";

interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: "CUSTOMER" | "OWNER";
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [wibTime, setWibTime] = useState("--:--");

  // Jam live WIB Padang (ala Mugen Studio clock)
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

  // Cek sesi aktif saat navigasi berubah
  useEffect(() => {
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
  }, [pathname]);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      setDrawerOpen(false);
      toast.success("Berhasil keluar dari akun.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Gagal logout. Coba lagi.");
    }
  }

  return (
    <>
      {/* Top Architectural Navbar */}
      <header className="fixed top-0 left-0 right-0 z-40 h-16 border-b border-[#ffffe3]/15 bg-[#09080a]/85 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between px-4 sm:px-8 lg:px-12">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 touch-manipulation press-tactile"
          >
            <div className="relative h-9 w-9 overflow-hidden border border-[#ffffe3]/30">
              <Image
                src="/images/logo.jpg"
                alt="Eigib Barbershop"
                fill
                sizes="36px"
                className="object-cover"
                priority
              />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display text-base font-bold tracking-[-0.04em] text-[#ffffe3] uppercase">
                EIGIB<span className="text-[#ea301f]">©</span>
              </span>
              <span className="font-mono-tech text-[10px] tracking-[0.14em] text-[#a3a3a3] uppercase">
                Belimbing · Padang
              </span>
            </div>
          </Link>

          {/* Center Live WIB Clock (Desktop) */}
          <div className="hidden lg:flex items-center gap-2 font-mono-tech text-xs text-[#a3a3a3]">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#ea301f]" />
            <span>PADANG (WIB)</span>
            <span className="text-[#ffffe3]">{wibTime}</span>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 font-mono-tech text-xs uppercase tracking-[0.06em] text-[#ffffe3]">
            <RollingLink href="/#layanan" label="Layanan" />
            <RollingLink href="/#produk" label="Produk" />
            <RollingLink href="/booking" label="Booking" />
            <RollingLink href="/reservations" label="Tiket Saya" />
            {user?.role === "OWNER" && (
              <RollingLink
                href="/admin"
                label="Dashboard"
                className="text-[#ea301f]"
              />
            )}
          </nav>

          {/* Right Action / Auth + Mobile Drawer Button */}
          <div className="flex items-center gap-2">
            {user ? (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  href={user.role === "OWNER" ? "/admin" : "/reservations"}
                  className="flex items-center gap-2 border border-[#ffffe3]/20 bg-[#111111] px-3 py-2 font-mono-tech text-xs text-[#ffffe3] press-tactile hover:border-[#ffffe3]"
                >
                  {user.role === "OWNER" ? (
                    <ShieldCheck className="h-3.5 w-3.5 text-[#ea301f]" />
                  ) : (
                    <User className="h-3.5 w-3.5 text-[#a3a3a3]" />
                  )}
                  <span className="max-w-[110px] truncate">{user.name}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Keluar akun"
                  className="flex h-9 w-9 items-center justify-center border border-[#ffffe3]/20 bg-[#111111] text-[#a3a3a3] press-tactile hover:border-[#ea301f] hover:text-[#ea301f]"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden md:inline-flex items-center gap-2 border border-[#ffffe3]/25 px-4 py-2 font-mono-tech text-xs uppercase tracking-wider text-[#ffffe3] press-tactile hover:border-[#ea301f] hover:bg-[#ea301f]"
              >
                Masuk
              </Link>
            )}

            <Link
              href="/booking"
              className="hidden sm:inline-flex cta-wipe relative overflow-hidden items-center gap-2 bg-[#ffffe3] px-4 py-2.5 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#09080a] press-tactile"
            >
              <span className="cta-wipe-bg absolute inset-0 translate-y-full bg-[#ea301f] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]" />
              <span className="relative z-10 flex items-center gap-1.5">
                Pesan Jadwal <span aria-hidden="true">↗</span>
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu navigasi"
              className="flex h-11 w-11 items-center justify-center border border-[#ffffe3]/25 bg-[#111111] text-[#ffffe3] md:hidden press-tactile"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-in Mobile Drawer (Mugen Studio split drawer style) */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setDrawerOpen(false)}
              className="absolute inset-0 bg-[#09080a]/75 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
              className="absolute top-0 right-0 bottom-0 flex w-[82%] max-w-[340px] flex-col justify-between border-l border-[#ffffe3]/20 bg-[#09080a] p-6 pb-8"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#ffffe3]/15 pb-4">
                  <span className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#a3a3a3]">
                    Navigasi · {wibTime} WIB
                  </span>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Tutup menu"
                    className="flex h-11 w-11 items-center justify-center border border-[#ffffe3]/20 text-[#ffffe3] press-tactile"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-6 flex flex-col gap-2 font-display text-2xl font-bold tracking-[-0.03em] text-[#ffffe3]">
                  <Link
                    href="/"
                    onClick={() => setDrawerOpen(false)}
                    className="border-b border-[#ffffe3]/10 py-3 press-tactile"
                  >
                    Beranda
                  </Link>
                  <Link
                    href="/#layanan"
                    onClick={() => setDrawerOpen(false)}
                    className="border-b border-[#ffffe3]/10 py-3 press-tactile"
                  >
                    Layanan & Tarif
                  </Link>
                  <Link
                    href="/#produk"
                    onClick={() => setDrawerOpen(false)}
                    className="border-b border-[#ffffe3]/10 py-3 press-tactile"
                  >
                    Produk Hair Care
                  </Link>
                  <Link
                    href="/booking"
                    onClick={() => setDrawerOpen(false)}
                    className="border-b border-[#ffffe3]/10 py-3 text-[#ea301f] press-tactile"
                  >
                    Booking Jadwal ↗
                  </Link>
                  <Link
                    href="/reservations"
                    onClick={() => setDrawerOpen(false)}
                    className="border-b border-[#ffffe3]/10 py-3 press-tactile"
                  >
                    Tiket & Riwayat
                  </Link>
                  {user?.role === "OWNER" && (
                    <Link
                      href="/admin"
                      onClick={() => setDrawerOpen(false)}
                      className="border-b border-[#ffffe3]/10 py-3 text-[#ea301f] press-tactile"
                    >
                      Dashboard Owner
                    </Link>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-[#ffffe3]/15 pt-5">
                {user ? (
                  <>
                    <div className="font-mono-tech text-xs text-[#a3a3a3]">
                      Login sebagai{" "}
                      <span className="text-[#ffffe3]">{user.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex h-12 w-full items-center justify-center gap-2 border border-[#ea301f]/60 bg-[#111111] font-mono-tech text-xs uppercase text-[#ea301f] press-tactile"
                    >
                      <LogOut className="h-4 w-4" /> Keluar Akun
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/login"
                      onClick={() => setDrawerOpen(false)}
                      className="flex h-12 items-center justify-center border border-[#ffffe3]/25 font-mono-tech text-xs uppercase text-[#ffffe3] press-tactile"
                    >
                      Masuk
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setDrawerOpen(false)}
                      className="flex h-12 items-center justify-center bg-[#ffffe3] font-mono-tech text-xs font-semibold uppercase text-[#09080a] press-tactile"
                    >
                      Daftar
                    </Link>
                  </div>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Android Bottom Thumb Dock (inspired by Poch Studio, >= 44px touch targets) */}
      <nav
        aria-label="Navigasi cepat mobile"
        className="fixed bottom-3 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1.5 border border-[#ffffe3]/25 bg-[#111111]/90 p-1.5 backdrop-blur-md md:hidden pb-[calc(0.375rem+env(safe-area-inset-bottom))]"
      >
        <Link
          href="/"
          className={`flex h-11 min-w-[54px] flex-col items-center justify-center gap-0.5 px-2.5 text-[10px] font-mono-tech press-tactile ${
            pathname === "/" ? "bg-[#ffffe3]/10 text-[#ffffe3]" : "text-[#a3a3a3]"
          }`}
        >
          <Home className="h-4 w-4" />
          <span>Home</span>
        </Link>
        <Link
          href="/#layanan"
          className="flex h-11 min-w-[54px] flex-col items-center justify-center gap-0.5 px-2.5 text-[10px] font-mono-tech text-[#a3a3a3] press-tactile"
        >
          <Scissors className="h-4 w-4" />
          <span>Layanan</span>
        </Link>
        <Link
          href="/booking"
          className="flex h-11 items-center gap-1.5 bg-[#ea301f] px-4 font-mono-tech text-xs font-semibold uppercase text-[#ffffe3] press-tactile"
        >
          <Calendar className="h-4 w-4" />
          <span>Booking</span>
        </Link>
        <Link
          href={user?.role === "OWNER" ? "/admin" : "/reservations"}
          className={`flex h-11 min-w-[54px] flex-col items-center justify-center gap-0.5 px-2.5 text-[10px] font-mono-tech press-tactile ${
            pathname.startsWith("/reservations") || pathname.startsWith("/admin")
              ? "bg-[#ffffe3]/10 text-[#ffffe3]"
              : "text-[#a3a3a3]"
          }`}
        >
          {user?.role === "OWNER" ? (
            <ShieldCheck className="h-4 w-4 text-[#ea301f]" />
          ) : (
            <Ticket className="h-4 w-4" />
          )}
          <span>{user?.role === "OWNER" ? "Admin" : "Tiket"}</span>
        </Link>
      </nav>
    </>
  );
}
