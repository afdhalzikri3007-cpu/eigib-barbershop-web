"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Home, LogOut, RefreshCw, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export type AdminTabId = "reservations" | "services" | "products" | "settings" | "reports";

interface AdminSidebarProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  isShopOpen: boolean;
  onToggleShopOpen: () => void;
  onOpenWalkIn: () => void;
  onRefresh: () => void;
  pendingCount?: number;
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

/** Perisai Crest "THIS IS EB 26" dengan Rotated Cutout Text-Stroke Halo (100% gaya FC88) */
function FcEigibCrest({ compact = false, strokeBg = "#0e1412" }: { compact?: boolean; strokeBg?: string }) {
  return (
    <div className={`relative inline-block select-none ${compact ? "w-[74px]" : "w-[116px]"}`}>
      {/* Overlapping Stacked Rotated Text ("THIS / IS") dengan halo stroke pemotong perisai */}
      <div
        className={`pointer-events-none absolute z-10 font-fc-hand font-bold uppercase leading-[0.74] -rotate-[2deg] ${
          compact ? "-top-1 -left-1.5 text-[18px]" : "-top-2 -left-2 text-[28px]"
        }`}
      >
        {/* Layer belakang: halo pemotong berwarna bg */}
        <p
          aria-hidden="true"
          style={{
            WebkitTextStrokeWidth: "0.24em",
            WebkitTextStrokeColor: strokeBg,
          }}
          className="text-transparent"
        >
          THIS
          <br />
          IS
        </p>
        {/* Layer depan: teks mint vibrant */}
        <p className="absolute inset-0 text-[#00cf78]">
          THIS
          <br />
          IS
        </p>
      </div>

      {/* Shield Crest SVG ("EB / 26") */}
      <svg
        viewBox="0 0 110 118"
        className="h-auto w-full text-[#00cf78]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Eigib Owner Club Crest"
      >
        {/* Outer Shield Frame dengan takik sisi kanan/kiri khas FC88 */}
        <path
          d="M12 16H98V52L93 57L98 62V90L55 111L12 90V62L17 57L12 52V16Z"
          stroke="currentColor"
          strokeWidth="4.2"
          strokeLinejoin="round"
        />
        {/* Inner Geometric Monogram "E B" di baris atas */}
        <path
          d="M27 28H50V36H35V40H48V47H35V51H50V58H27V28Z"
          fill="currentColor"
        />
        <path
          d="M58 28H81C83.5 28 85 29.8 85 32.5V39.5L81 42.5L85 45.5V53.5C85 56.2 83.5 58 81 58H58V28ZM66 35V40H77V35H66ZM66 46V51H77V46H66Z"
          fill="currentColor"
        />
        {/* Inner Bold "2 6" di baris bawah mengikuti kontur bawah perisai */}
        <path
          d="M27 65H51V77L37 83H51V92L27 83V74L42 68H27V65Z"
          fill="currentColor"
          opacity="0.92"
        />
        <path
          d="M58 65H83V72H67V76H83V84L58 93V65ZM67 82V86L75 83V82H67Z"
          fill="currentColor"
          opacity="0.92"
        />
      </svg>
    </div>
  );
}

/** Circle Right Arrow Icon (untuk item menu standar FC88) */
function FcCircleArrowIcon({ active }: { active: boolean }) {
  return (
    <span
      className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-200 ${
        active
          ? "bg-[#ceeec6] text-[#0e1412] ring-2 ring-[#ceeec6]"
          : "bg-[#00cf78] text-[#0e1412] group-hover/item:ring-2 group-hover/item:ring-[#ceeec6]"
      }`}
    >
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 10H15" />
        <path d="M11 6L15 10L11 14" />
      </svg>
    </span>
  );
}

/** Circle Outlined / Solid Bag Icon (untuk item PRODUK dengan badge NEW) */
function FcCircleBagIcon({ active }: { active: boolean }) {
  return (
    <span
      className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200 ${
        active
          ? "border-[#ceeec6] bg-[#00cf78] text-[#0e1412] ring-2 ring-[#ceeec6]"
          : "border-[#00cf78] bg-transparent text-[#00cf78] group-hover/item:border-[#ceeec6] group-hover/item:bg-[#00cf78] group-hover/item:text-[#0e1412] group-hover/item:ring-2 group-hover/item:ring-[#ceeec6]"
      }`}
    >
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 7H16L15 16H5L4 7Z" />
        <path d="M7.5 7V5.5C7.5 4.1 8.6 3 10 3C11.4 3 12.5 4.1 12.5 5.5V7" />
      </svg>
    </span>
  );
}

/** Organic Rounded Pill CTA Container (untuk 2 tombol bawah rotated -1deg) */
function FcOrganicPillButton({
  variant,
  label,
  icon,
  onClick,
}: {
  variant: "primary" | "light";
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  const isPrimary = variant === "primary";
  return (
    <button
      type="button"
      onClick={onClick}
      className={`fc-btn-pill group/pill relative flex h-[54px] w-full -rotate-[1deg] items-center justify-center gap-2.5 px-5 transition-transform duration-150 active:scale-[0.98] ${
        isPrimary
          ? "text-[#0e1412]"
          : "text-[#0e1412]"
      }`}
    >
      {/* Organic Slightly Irregular SVG Pill Fill + Outer Hover Outline */}
      <svg
        viewBox="0 0 260 54"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M12 3.5C75 1.5 185 1.8 248 3.8C255 4 258 9.5 258 27C258 44.5 254.5 50 247.5 50.5C182 52.5 78 52 12.5 50.2C5.2 49.8 2 44.5 2 27C2 9.5 5.5 3.7 12 3.5Z"
          fill={isPrimary ? "#00cf78" : "#ceeec6"}
        />
        <path
          d="M12 3.5C75 1.5 185 1.8 248 3.8C255 4 258 9.5 258 27C258 44.5 254.5 50 247.5 50.5C182 52.5 78 52 12.5 50.2C5.2 49.8 2 44.5 2 27C2 9.5 5.5 3.7 12 3.5Z"
          fill="none"
          stroke={isPrimary ? "#ceeec6" : "#00cf78"}
          strokeWidth="2.5"
          className="opacity-0 transition-opacity duration-150 group-hover/pill:opacity-100"
        />
      </svg>

      <span className="relative z-10 flex items-center justify-center">{icon}</span>
      <span className="fc-wiggle-target-2 relative z-10 font-fc-hand text-[21px] font-bold tracking-[-0.01em] uppercase whitespace-nowrap">
        {label}
      </span>
    </button>
  );
}

export function AdminSidebar({
  activeTab,
  onSelectTab,
  isShopOpen,
  onToggleShopOpen,
  onOpenWalkIn,
  onRefresh,
  pendingCount = 0,
}: AdminSidebarProps) {
  const router = useRouter();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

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
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Keluar dari portal Owner.");
    router.push("/");
    router.refresh();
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
    { id: "settings", label: "ATUR TOKO" },
    { id: "reports", label: "LAPORAN" },
  ];

  const renderSidebarBody = (isDrawer = false) => (
    <div className="flex h-full flex-col justify-between gap-6">
      {/* 1. TOP CREST OR DRAWER HEADER */}
      <div>
        {isDrawer ? (
          <div className="mb-6 flex items-center justify-between">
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
          <div className="mb-7 pt-2 pl-2">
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
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    onSelectTab(item.id);
                    if (isDrawer) setMobileDrawerOpen(false);
                  }}
                  data-cursor="cta"
                  data-cursor-label={item.label}
                  className={`fc-nav-item group/item relative flex w-full items-center justify-between gap-3 py-2.5 text-left transition-opacity duration-100 press-tactile ${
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
                      className={`fc-wiggle-target font-fc-condensed text-[46px] xl:text-[54px] uppercase leading-[0.88] tracking-[0.01em] transition-colors ${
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

                  {item.isShopStyle ? (
                    <FcCircleBagIcon active={active} />
                  ) : (
                    <FcCircleArrowIcon active={active} />
                  )}
                </motion.button>
              </div>
            );
          })}
        </nav>
      </div>

      {/* 3. BOTTOM CTA PILL STACK + FOOTER LINKS */}
      <div className="space-y-4">
        <div className="space-y-2.5">
          <FcOrganicPillButton
            variant="primary"
            label={isShopOpen ? "TOKO: BUKA" : "TOKO: TUTUP"}
            onClick={() => {
              onToggleShopOpen();
              if (isDrawer) setMobileDrawerOpen(false);
            }}
            icon={
              <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 3V14" />
                <path d="M6 10L10 14L14 10" />
                <path d="M4 17H16" />
              </svg>
            }
          />

          <FcOrganicPillButton
            variant="light"
            label="+ TAMU WALK-IN"
            onClick={() => {
              onOpenWalkIn();
              if (isDrawer) setMobileDrawerOpen(false);
            }}
            icon={
              <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="10" cy="10" r="8" />
                <path d="M7 10.2L9.2 12.5L13.5 8" />
              </svg>
            }
          />

          <p className="pt-0.5 text-center font-sans text-[12px] font-bold tracking-tight text-[#ceeec6]/85">
            khibran hawari · solo barber
          </p>
        </div>

        {/* Footer Strip inside Sidebar */}
        <div className="flex items-center justify-between border-t border-[#00cf78]/20 pt-3">
          <p className="font-sans text-[11px] font-medium text-[#00cf78]/75">
            Copyright © Eigib 2026
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onRefresh}
              title="Muat ulang data"
              aria-label="Muat ulang data"
              className="flex h-8 w-8 items-center justify-center rounded border border-[#00cf78]/30 bg-[#00cf78]/10 text-[#00cf78] transition-colors hover:border-[#ceeec6] hover:text-[#ceeec6]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <Link
              href="/"
              title="Ke Web Pelanggan"
              aria-label="Ke Web Pelanggan"
              className="flex h-8 w-8 items-center justify-center rounded border border-[#00cf78]/30 bg-[#00cf78]/10 text-[#00cf78] transition-colors hover:border-[#ceeec6] hover:text-[#ceeec6]"
            >
              <Home className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              title="Keluar Portal"
              aria-label="Keluar Portal"
              className="flex h-8 w-8 items-center justify-center rounded border border-[#ea301f]/40 bg-[#ea301f]/15 text-[#ea301f] transition-colors hover:bg-[#ea301f] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* DESKTOP STICKY LEFT SIDEBAR (>= 1024px) — 100% thisisfc88 dark adapted */}
      <aside className="hidden lg:flex lg:sticky lg:top-0 lg:h-dvh lg:w-[320px] xl:w-[360px] shrink-0 flex-col overflow-y-auto border-r border-[#00cf78]/25 bg-[#0e1412] px-8 py-7">
        {renderSidebarBody(false)}
      </aside>

      {/* MOBILE & TABLET FLOATING TOP HEADER (< 1024px, Persis thisisfc88.com header.header) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#00cf78]/20 bg-[#09080a]/90 px-4 py-3 backdrop-blur-md lg:hidden">
        <Link href="/" aria-label="Beranda Eigib">
          <FcEigibCrest compact strokeBg="#09080a" />
        </Link>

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
    </>
  );
}
