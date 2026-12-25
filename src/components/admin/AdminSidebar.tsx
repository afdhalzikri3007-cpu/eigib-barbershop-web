"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Clock,
  HelpCircle,
  Image as ImageIcon,
  LogOut,
  MessageSquareQuote,
  Scissors,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { LogoutConfirmModal } from "@/components/ui/LogoutConfirmModal";
import { NotificationCenter, type NotificationItem } from "@/components/layout/NotificationCenter";

export type AdminTabId =
  | "reservations"
  | "services"
  | "products"
  | "gallery"
  | "testimonials"
  | "faqs"
  | "settings"
  | "reports";

interface AdminSidebarProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  isShopOpen: boolean;
  onToggleShopOpen: () => void;
  onOpenWalkIn: () => void;
  onRefresh: () => void;
  pendingCount?: number;
  pendingTestimonialsCount?: number;
  onNotificationNavigate?: (actionUrl: string, item: NotificationItem) => void;
}

/** Organic Hand-Drawn Dashed SVG Divider (6 irregular rounded paths persis thisisfc88.com) */
function FcOrganicDashedDivider() {
  return (
    <svg
      viewBox="0 0 240 6"
      className="my-1 h-[5px] w-full text-[#00cf78]/55 select-none"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M2 2.2C9 1.6 19 2.4 26 2.8C27.5 2.9 28 4.4 26 4.5C18 4.9 9 4.2 2 4.1C0.4 4.1 0.5 2.3 2 2.2Z" />
      <path d="M40 2.5C49 2.1 59 1.7 68 2.4C69.4 2.5 69.2 4.3 67.5 4.4C58 4.8 49 4.5 40 4.3C38.4 4.2 38.5 2.6 40 2.5Z" />
      <path d="M81 1.9C91 1.8 102 2.6 111 2.2C112.6 2.1 112.8 4.1 111 4.3C101 4.9 90 4.2 81 4.1C79.4 4.1 79.4 1.9 81 1.9Z" />
      <path d="M124 2.4C134 2.1 144 2.8 154 2.1C155.5 2.0 155.8 4.1 154.1 4.3C144 4.8 134 4.4 124 4.3C122.4 4.3 122.5 2.5 124 2.4Z" />
      <path d="M167 2.1C177 1.8 188 2.3 197 2.6C198.4 2.7 198.3 4.5 196.8 4.5C187 4.7 177 4.4 167 4.2C165.4 4.2 165.5 2.2 167 2.1Z" />
      <path d="M210 2.3C219 1.9 229 2.2 238 2.6C239.4 2.7 239.3 4.5 237.8 4.5C228 4.7 219 4.5 210 4.2C208.5 4.1 208.5 2.4 210 2.3Z" />
    </svg>
  );
}

/**
 * Interactive Isometric 3D Barber Instrument Crest (Anatomy-crafted SVG)
 * - Auto-animating barber pole helical stripes & live studio LED
 * - Gentle idle shear breathing motion without hover/click
 * - Hover: 3D tilt, emerald rim glow, and speed-up indicator
 * - Click: Tactile scissor snip + pulse burst
 */
function FcEigibCrest({ compact = false, strokeBg = "#0e1412" }: { compact?: boolean; strokeBg?: string }) {
  const [snipCount, setSnipCount] = useState(0);
  const [hovered, setHovered] = useState(false);

  const handleSnip = () => {
    setSnipCount((c) => c + 1);
  };

  return (
    <motion.button
      type="button"
      onClick={handleSnip}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={{ scale: 1.04, y: -2 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 360, damping: 24 }}
      aria-label="Eigib Barbershop Interactive Instrument Crest (Klik untuk aksi gunting)"
      data-cursor="cta"
      data-cursor-label="KLIK: SNIP!"
      className={`group/crest relative inline-block cursor-pointer select-none text-left focus:outline-none ${
        compact ? "w-[82px] pt-2" : "w-[124px] pt-4"
      }`}
    >
      {/* Overlapping Stacked Rotated Cutout Text ("EIGIB") */}
      <div
        className={`pointer-events-none absolute z-20 font-fc-hand font-bold uppercase leading-[0.76] -rotate-[3deg] transition-transform duration-300 group-hover/crest:-rotate-[1deg] ${
          compact ? "top-0 -left-0.5 text-[15px]" : "top-0 -left-1 text-[23px]"
        }`}
      >
        <p
          aria-hidden="true"
          style={{
            WebkitTextStrokeWidth: "0.24em",
            WebkitTextStrokeColor: strokeBg,
          }}
          className="text-transparent"
        >
          EIGIB
        </p>
        <p className="absolute inset-0 text-[#00cf78] transition-colors duration-200 group-hover/crest:text-[#c9f2d8]">
          EIGIB
        </p>
      </div>

      {/* Ambient Isometric Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 -z-10 rounded-full bg-[#00cf78]/15 blur-xl transition-opacity duration-300 group-hover/crest:bg-[#00cf78]/30"
      />

      {/* Isometric Physical Barber Instrument SVG (4-tone shading, plinth, rotating pole, articulated shears) */}
      <svg
        viewBox="0 0 140 136"
        className="h-auto w-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <clipPath id={compact ? "pole-clip-compact" : "pole-clip-desk"}>
            <rect x="61" y="25" width="18" height="48" rx="3" />
          </clipPath>
        </defs>

        {/* 1. BASE: Isometric Octagonal Plinth (lo + mid tones) */}
        <path
          d="M70 124L22 100V88L70 112L118 88V100L70 124Z"
          fill="#0a2419"
          stroke="#00cf78"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M70 112L22 88L70 64L118 88L70 112Z"
          fill="#103626"
          stroke="#00cf78"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Inset Groove & Corner Hex Rivets */}
        <path
          d="M70 105L33 86.5L70 68L107 86.5L70 105Z"
          stroke="#00cf78"
          strokeWidth="0.9"
          strokeDasharray="3 2.5"
          opacity="0.6"
        />
        <circle cx="34" cy="88" r="1.6" fill="#c9f2d8" />
        <circle cx="106" cy="88" r="1.6" fill="#c9f2d8" />
        <circle cx="70" cy="106" r="1.6" fill="#c9f2d8" />

        {/* Live Pulsing Status LED on Plinth Front */}
        <motion.circle
          cx="46"
          cy="104"
          r="2.4"
          fill="#00cf78"
          animate={{ opacity: [0.4, 1, 0.4], scale: [0.9, 1.25, 0.9] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* 2. STRUCTURE: Vertical Barber Pole Housing */}
        {/* Bottom & Top Metallic Finial Caps */}
        <ellipse cx="70" cy="75" rx="13" ry="5.5" fill="#174d36" stroke="#00cf78" strokeWidth="1.5" />
        <rect x="61" y="25" width="18" height="48" rx="3" fill="#091510" stroke="#00cf78" strokeWidth="2" />

        {/* Auto-Animating Helical Barber Pole Stripes */}
        <g clipPath={`url(#${compact ? "pole-clip-compact" : "pole-clip-desk"})`}>
          <motion.g
            animate={{ y: [0, -16] }}
            transition={{
              duration: hovered ? 0.9 : 2.1,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            {[-16, 0, 16, 32, 48, 64, 80].map((yPos) => (
              <path
                key={yPos}
                d={`M57 ${yPos + 12}L83 ${yPos}`}
                stroke={yPos % 32 === 0 ? "#c9f2d8" : "#00cf78"}
                strokeWidth="4.2"
                strokeLinecap="round"
              />
            ))}
          </motion.g>
          {/* Specular Glass Highlight */}
          <rect x="64" y="26" width="3" height="46" fill="#c9f2d8" opacity="0.22" />
        </g>

        <ellipse cx="70" cy="25" rx="13" ry="5" fill="#1c5e42" stroke="#c9f2d8" strokeWidth="1.5" />
        <motion.circle
          cx="70"
          cy="17"
          r="3.2"
          fill="#c9f2d8"
          animate={{ scale: [1, 1.18, 1] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* 3. SUBJECT (LIT): Articulated Precision Barber Shears */}
        <g transform="translate(70, 52)">
          {/* Upper Blade (auto-breathes + snips on click) */}
          <motion.g
            animate={{
              rotate: snipCount > 0 ? [0, -18, 4, 0] : [0, -6, 0],
            }}
            transition={
              snipCount > 0
                ? { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
                : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
            }
            key={`upper-${snipCount}`}
          >
            <path
              d="M-34 -18L26 15L22 19L-36 -12Z"
              fill="#c9f2d8"
              stroke="#091510"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <circle cx="-39" cy="-16" r="6.5" fill="#0e1412" stroke="#c9f2d8" strokeWidth="2.8" />
          </motion.g>

          {/* Lower Blade (counter-rotates on auto-breath + click snip) */}
          <motion.g
            animate={{
              rotate: snipCount > 0 ? [0, 18, -4, 0] : [0, 6, 0],
            }}
            transition={
              snipCount > 0
                ? { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
                : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
            }
            key={`lower-${snipCount}`}
          >
            <path
              d="M34 -18L-26 15L-22 19L36 -12Z"
              fill="#00cf78"
              stroke="#091510"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <circle cx="39" cy="-16" r="6.5" fill="#0e1412" stroke="#00cf78" strokeWidth="2.8" />
          </motion.g>

          {/* Center Pivot Screw */}
          <circle cx="0" cy="0" r="4.2" fill="#0e1412" stroke="#c9f2d8" strokeWidth="2" />
          <circle cx="0" cy="0" r="1.4" fill="#00cf78" />
        </g>

        {/* 4. ENGRAVED LABEL PLATE */}
        <rect x="43" y="114" width="54" height="14" rx="2" fill="#00cf78" />
        <text
          x="70"
          y="124"
          textAnchor="middle"
          fill="#091510"
          fontSize="8.5"
          fontWeight="800"
          letterSpacing="1.6"
          fontFamily="monospace"
        >
          BARBER
        </text>
      </svg>
    </motion.button>
  );
}

/** Circle Right Arrow Icon (untuk item menu standar FC88) */
/** Circle Nav Badge Icon — Ikon unik konsisten untuk setiap menu sidebar */
function FcNavBadgeIcon({
  id,
  active,
}: {
  id: AdminTabId;
  active: boolean;
}) {
  const iconClass = "h-4 w-4 transition-transform duration-200 group-hover/item:scale-110";
  const renderIcon = () => {
    switch (id) {
      case "reservations":
        return <Clock className={iconClass} />;
      case "services":
        return <Scissors className={iconClass} />;
      case "products":
        return <ShoppingBag className={iconClass} />;
      case "gallery":
        return <ImageIcon className={iconClass} />;
      case "testimonials":
        return <MessageSquareQuote className={iconClass} />;
      case "faqs":
        return <HelpCircle className={iconClass} />;
      case "settings":
        return <SlidersHorizontal className={iconClass} />;
      case "reports":
        return <BarChart3 className={iconClass} />;
    }
  };

  return (
    <span
      className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
        active
          ? "border-[#ceeec6] bg-[#ceeec6] text-[#0e1412] ring-2 ring-[#ceeec6]/70 shadow-[0_0_16px_rgba(0,207,120,0.4)]"
          : "border-[#00cf78]/65 bg-[#00cf78]/15 text-[#00cf78] group-hover/item:border-[#ceeec6] group-hover/item:bg-[#00cf78] group-hover/item:text-[#0e1412] group-hover/item:ring-2 group-hover/item:ring-[#ceeec6]/50"
      }`}
    >
      {renderIcon()}
    </span>
  );
}

// Organic pill CTA helper removed (actions moved exclusively to main header to avoid duplicates)

export function AdminSidebar({
  activeTab,
  onSelectTab,
  pendingCount = 0,
  pendingTestimonialsCount = 0,
  onNotificationNavigate,
}: AdminSidebarProps) {
  const router = useRouter();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  useEffect(() => {
    if (mobileDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileDrawerOpen]);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setLogoutModalOpen(false);
      setMobileDrawerOpen(false);
      toast.success("Keluar dari portal Owner.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Gagal logout. Coba lagi.");
    }
  }

  const navItems: Array<{
    id: AdminTabId;
    label: string;
    isNew?: boolean;
    isShopStyle?: boolean;
    badge?: number;
  }> = [
    { id: "reservations", label: "ANTREAN", badge: pendingCount },
    { id: "services", label: "LAYANAN" },
    { id: "products", label: "PRODUK", isNew: true, isShopStyle: true },
    { id: "gallery", label: "GALLERY" },
    { id: "testimonials", label: "TESTIMONI", badge: pendingTestimonialsCount },
    { id: "faqs", label: "FAQ" },
    { id: "settings", label: "ATUR TOKO" },
    { id: "reports", label: "LAPORAN" },
  ];

  const renderSidebarBody = (isDrawer = false) => (
    <div className="flex h-full flex-col justify-between gap-2">
      {/* 1. TOP CREST OR DRAWER HEADER */}
      <div>
        {isDrawer ? (
          <div className="mb-5 flex items-center justify-between">
            <p className="font-fc-hand text-[26px] font-bold leading-[0.9] text-[#00cf78] -rotate-[0.77deg]">
              ↓ KE MENU MANA?
            </p>
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              aria-label="Tutup menu admin"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#00cf78] text-[#0e1412] press-tactile"
            >
              <X className="h-6 w-6 stroke-[2.5]" />
            </button>
          </div>
        ) : (
          <div className="mb-2 pt-0 pl-1">
            <FcEigibCrest />
          </div>
        )}

        {/* 2. HUGE CONDENSED NAV ITEMS + ORGANIC DASHED SVG DIVIDERS */}
        <nav aria-label="Navigasi Owner Admin" className="fc-nav-list flex flex-col">
          {navItems.map((item, idx) => {
            const active = activeTab === item.id;
            return (
              <div key={item.id}>
                {idx > 0 && <FcOrganicDashedDivider />}
                <motion.button
                  type="button"
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 420, damping: 26 }}
                  onClick={() => {
                    onSelectTab(item.id);
                    if (isDrawer) setMobileDrawerOpen(false);
                  }}
                  data-cursor="cta"
                  data-cursor-label={item.label}
                  className={`fc-nav-item group/item relative flex w-full items-center justify-between gap-3 py-1 xl:py-1.5 text-left transition-opacity duration-100 press-tactile ${
                    active ? "opacity-100" : "opacity-90"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={isDrawer ? "fc88-active-drawer" : "fc88-active-desktop"}
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                      className="pointer-events-none absolute -left-3 top-1/2 h-6 w-1 -translate-y-1/2 bg-[#ceeec6]"
                    />
                  )}
                  <div className="relative inline-flex items-baseline gap-2">
                    {/* Rotated "NEW" Cutout Badge overlapping P on PRODUK */}
                    {item.isNew && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-2 -left-2 z-10 -rotate-[15deg] font-fc-hand text-[14px] font-bold uppercase leading-[0.7]"
                      >
                        <span
                          style={{
                            WebkitTextStrokeWidth: "0.26em",
                            WebkitTextStrokeColor: "#0e1412",
                          }}
                          className="text-transparent"
                        >
                          NEW
                        </span>
                        <span className="absolute inset-0 text-[#ceeec6]">NEW</span>
                      </span>
                    )}

                    <span
                      className={`fc-wiggle-target font-fc-condensed text-[32px] xl:text-[38px] uppercase leading-[0.86] tracking-[0.01em] transition-colors ${
                        active
                          ? "text-[#ceeec6]"
                          : "text-[#00cf78] group-hover/item:text-[#ceeec6]"
                      }`}
                    >
                      {item.label}
                    </span>

                    {typeof item.badge === "number" && item.badge > 0 && (
                      <span className="font-fc-hand text-xs font-bold text-[#ceeec6]">
                        ({item.badge})
                      </span>
                    )}
                  </div>

                  <FcNavBadgeIcon id={item.id} active={active} />
                </motion.button>
              </div>
            );
          })}
        </nav>
      </div>

      {/* 3. STUDIO FOOTER & LOGOUT (Tanpa tombol duplikat header) */}
      <div className="space-y-3 pt-2 pb-3">
        <p className="text-center font-sans text-xs font-bold tracking-tight text-[#c9f2d8]/80">
          khibran hawari · solo barber
        </p>

        <div className="flex items-center justify-between gap-3 border-t border-[#00cf78]/20 pt-3.5">
          <p className="font-sans text-[11px] font-medium text-[#00cf78]/75">
            Copyright © Eigib 2026
          </p>

          <motion.button
            type="button"
            whileHover={{ scale: 1.04, y: -1 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
            onClick={() => setLogoutModalOpen(true)}
            title="Keluar Portal"
            aria-label="Keluar Portal"
            data-cursor="cta"
            data-cursor-label="KELUAR"
            className="group/logout relative inline-flex h-9 items-center gap-2 overflow-hidden rounded border border-[#ea301f]/55 bg-[#ea301f]/12 px-3.5 font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#ff6b5b] transition-all duration-200 hover:border-[#ea301f] hover:text-[#f4f3e8] hover:shadow-[0_0_20px_rgba(234,48,31,0.5)] press-tactile"
          >
            {/* Sliding crimson fill on hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-[#ea301f] transition-transform duration-300 ease-out group-hover/logout:translate-x-0"
            />
            <span className="relative z-10 inline-flex items-center gap-2">
              <LogOut className="h-3.5 w-3.5 transition-transform duration-200 group-hover/logout:-translate-x-0.5 group-hover/logout:scale-110" />
              <span>Keluar</span>
            </span>
          </motion.button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* DESKTOP STICKY LEFT SIDEBAR (>= 1024px) — 100% thisisfc88 dark adapted */}
      <aside className="hidden lg:flex lg:sticky lg:top-0 lg:h-dvh lg:w-[300px] xl:w-[340px] shrink-0 flex-col overflow-hidden border-r border-[#00cf78]/25 bg-[#0e1412] px-7 pt-4 pb-5">
        {renderSidebarBody(false)}
      </aside>

      {/* MOBILE & TABLET FLOATING TOP HEADER (< 1024px, Persis thisisfc88.com header.header) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#00cf78]/20 bg-[#09080a]/90 px-4 py-3 backdrop-blur-md lg:hidden">
        <Link href="/" aria-label="Beranda Eigib">
          <FcEigibCrest compact strokeBg="#09080a" />
        </Link>

        <div className="flex items-center gap-2.5">
          <NotificationCenter
            variant="fc88"
            compact
            onNavigate={onNotificationNavigate}
          />
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="relative flex h-[44px] items-center gap-2 rounded-full bg-[#00cf78] px-4 font-fc-hand text-[18px] font-bold text-[#0e1412] shadow-lg press-tactile"
          >
            <svg viewBox="0 0 20 14" className="h-3.5 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M2 2H18" />
              <path d="M2 7H18" />
              <path d="M2 12H18" />
            </svg>
            <span>MENU</span>
          </button>
        </div>
      </header>

      {/* MOBILE & TABLET FULL-SCREEN FC88 DRAWER */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
            className="fixed inset-0 z-50 overflow-y-auto bg-[#0e1412] px-6 py-6 lg:hidden"
          >
            {renderSidebarBody(true)}
          </motion.div>
        )}
      </AnimatePresence>

      <LogoutConfirmModal
        open={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        onConfirm={handleLogout}
        userName="KHIBRAN HAWARI"
        variant="fc88"
      />
    </>
  );
}
