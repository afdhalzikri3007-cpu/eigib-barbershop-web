"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Bell,
  BellPlus,
  BellRing,
  CalendarClock,
  CheckCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  UserX,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export type NotificationType =
  | "NEW_BOOKING"
  | "PAYMENT_UPLOADED"
  | "BOOKING_RESCHEDULED"
  | "RESERVATION_APPROVED"
  | "PAYMENT_REJECTED"
  | "RESERVATION_COMPLETED"
  | "RESERVATION_CANCELLED"
  | "RESERVATION_NO_SHOW"
  | "RESERVATION_EXPIRED";

export interface NotificationItem {
  id: number;
  recipient_role: "CUSTOMER" | "OWNER";
  reservation_id: number | null;
  type: NotificationType;
  title: string;
  message: string;
  action_url: string;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

interface NotificationCenterProps {
  variant?: "brass" | "fc88";
  onNavigate?: (actionUrl: string, item: NotificationItem) => void;
  compact?: boolean;
  align?: "left" | "right";
}

function playNotificationChime() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq: number, start: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.09, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration);
    };

    playTone(659.25, now, 0.14); // E5
    playTone(880, now + 0.11, 0.22); // A5
    setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 500);
  } catch {
    // Abaikan jika browser memblokir AudioContext sebelum interaksi pengguna
  }
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 0) return "Baru saja";
  const sec = Math.floor(diffMs / 1000);
  if (sec < 45) return "Baru saja";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} mnt lalu`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs} jam lalu`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days} hari lalu`;
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
  });
}

function getTypeMeta(type: NotificationType, isFc88: boolean) {
  switch (type) {
    case "NEW_BOOKING":
      return {
        icon: Sparkles,
        tone: isFc88
          ? "border-[#00cf78]/45 bg-[#00cf78]/15 text-[#00cf78]"
          : "border-[#ff6200]/45 bg-[#ff6200]/15 text-[#ff6200]",
      };
    case "PAYMENT_UPLOADED":
      return {
        icon: Clock,
        tone: "border-amber-400/45 bg-amber-400/15 text-amber-300",
      };
    case "BOOKING_RESCHEDULED":
      return {
        icon: CalendarClock,
        tone: "border-sky-400/45 bg-sky-400/15 text-sky-300",
      };
    case "RESERVATION_APPROVED":
      return {
        icon: CheckCircle2,
        tone: "border-emerald-400/45 bg-emerald-400/15 text-emerald-300",
      };
    case "RESERVATION_COMPLETED":
      return {
        icon: CheckCircle2,
        tone: isFc88
          ? "border-[#c9f2d8]/45 bg-[#c9f2d8]/15 text-[#c9f2d8]"
          : "border-[#ffffe3]/45 bg-[#ffffe3]/15 text-[#ffffe3]",
      };
    case "PAYMENT_REJECTED":
      return {
        icon: AlertTriangle,
        tone: "border-[#ea301f]/50 bg-[#ea301f]/15 text-[#ff6b5b]",
      };
    case "RESERVATION_NO_SHOW":
      return {
        icon: UserX,
        tone: "border-[#ff6200]/50 bg-[#ff6200]/15 text-[#ff9d5c]",
      };
    case "RESERVATION_CANCELLED":
    case "RESERVATION_EXPIRED":
      return {
        icon: XCircle,
        tone: "border-[#ea301f]/50 bg-[#ea301f]/15 text-[#ea301f]",
      };
    default:
      return {
        icon: Bell,
        tone: isFc88
          ? "border-[#00cf78]/35 bg-[#00cf78]/10 text-[#00cf78]"
          : "border-[#ff6200]/35 bg-[#ff6200]/10 text-[#ff6200]",
      };
  }
}

export function NotificationCenter({
  variant = "brass",
  onNavigate,
  compact = false,
  align = "right",
}: NotificationCenterProps) {
  const router = useRouter();
  const isFc88 = variant === "fc88";

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);
  const [muted, setMuted] = useState(false);
  const [browserPerm, setBrowserPerm] = useState<NotificationPermission | "unsupported">(
    "default"
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const seenIdsRef = useRef<Set<number>>(new Set());
  const initializedRef = useRef(false);
  const mutedRef = useRef(false);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const savedMute = window.localStorage.getItem("eigib_notif_muted");
        if (savedMute === "1") {
          setMuted(true);
          mutedRef.current = true;
        }
      } catch {
        // Ignore storage access errors
      }

      if (typeof window !== "undefined" && "Notification" in window) {
        setBrowserPerm(window.Notification.permission);
      } else {
        setBrowserPerm("unsupported");
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const fetchNotifications = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/notifications?limit=25", {
        cache: "no-store",
      });
      if (!res.ok) return;
      const json = await res.json();
      if (!json?.success || !json.data) return;

      const list: NotificationItem[] = json.data.notifications || [];
      const nextUnread: number = json.data.unreadCount ?? 0;

      if (!initializedRef.current) {
        for (const n of list) {
          seenIdsRef.current.add(n.id);
        }
        initializedRef.current = true;
      } else {
        const newlyArrived = list.filter(
          (n) => !n.is_read && !seenIdsRef.current.has(n.id)
        );
        for (const n of list) {
          seenIdsRef.current.add(n.id);
        }

        if (newlyArrived.length > 0) {
          const latest = newlyArrived[0];
          if (latest.type === "RESERVATION_APPROVED" || latest.type === "RESERVATION_COMPLETED") {
            toast.success(`${latest.title}: ${latest.message}`);
          } else if (
            latest.type === "PAYMENT_REJECTED" ||
            latest.type === "RESERVATION_CANCELLED" ||
            latest.type === "RESERVATION_EXPIRED"
          ) {
            toast.warning(`${latest.title}: ${latest.message}`);
          } else {
            toast.info(`${latest.title}: ${latest.message}`);
          }

          if (!mutedRef.current) {
            playNotificationChime();
          }

          if (
            typeof window !== "undefined" &&
            "Notification" in window &&
            window.Notification.permission === "granted" &&
            document.visibilityState !== "visible"
          ) {
            try {
              new window.Notification(latest.title, {
                body: latest.message,
                tag: `eigib-notif-${latest.id}`,
              });
            } catch {
              // Abaikan jika OS memblokir Notification constructor
            }
          }

          window.dispatchEvent(
            new CustomEvent("eigib:notifications-arrived", {
              detail: { items: newlyArrived },
            })
          );
        }
      }

      setItems(list);
      setUnreadCount(nextUnread);
    } catch {
      // Abaikan error polling sementara
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initTimer = setTimeout(() => {
      void fetchNotifications(false);
    }, 0);

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchNotifications(true);
      }
    }, 10000);

    const handleWakeup = () => {
      if (document.visibilityState === "visible") {
        void fetchNotifications(true);
      }
    };

    const handleManualSync = () => {
      void fetchNotifications(true);
    };

    window.addEventListener("focus", handleWakeup);
    document.addEventListener("visibilitychange", handleWakeup);
    window.addEventListener("eigib:notifications-sync", handleManualSync);

    return () => {
      clearTimeout(initTimer);
      clearInterval(interval);
      window.removeEventListener("focus", handleWakeup);
      document.removeEventListener("visibilitychange", handleWakeup);
      window.removeEventListener("eigib:notifications-sync", handleManualSync);
    };
  }, [fetchNotifications]);

  useEffect(() => {
    const handleOutside = (e: PointerEvent) => {
      if (
        open &&
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("pointerdown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    mutedRef.current = next;
    try {
      window.localStorage.setItem("eigib_notif_muted", next ? "1" : "0");
    } catch {
      // Ignore storage errors
    }
    if (!next) {
      playNotificationChime();
    }
  }

  async function requestBrowserPermission() {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    try {
      const result = await window.Notification.requestPermission();
      setBrowserPerm(result);
      if (result === "granted") {
        toast.success("Notifikasi desktop browser diaktifkan.");
      } else if (result === "denied") {
        toast.error("Izin notifikasi ditolak oleh browser.");
      }
    } catch {
      toast.error("Browser tidak mendukung notifikasi desktop.");
    }
  }

  async function handleItemClick(item: NotificationItem) {
    if (!item.is_read) {
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      fetch(`/api/notifications/${item.id}/read`, { method: "PATCH" }).catch(
        () => {}
      );
    }

    setOpen(false);

    if (onNavigate) {
      onNavigate(item.action_url, item);
      return;
    }

    router.push(item.action_url || "/reservations");
    if (item.action_url === "/reservations") {
      window.dispatchEvent(new CustomEvent("eigib:reservations-refresh"));
    }
  }

  async function handleMarkAllRead() {
    if (unreadCount === 0 || markingAll) return;
    setMarkingAll(true);
    try {
      const res = await fetch("/api/notifications/read-all", { method: "PATCH" });
      if (res.ok) {
        setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
        setUnreadCount(0);
        toast.success("Semua notifikasi ditandai sudah dibaca.");
      }
    } finally {
      setMarkingAll(false);
    }
  }

  const buttonTheme = isFc88
    ? open || unreadCount > 0
      ? "border-[#00cf78] bg-[#00cf78]/15 text-[#00cf78] hover:bg-[#00cf78] hover:text-[#091510]"
      : "border-[#00cf78]/30 bg-[#090b0a] text-[#f4f3e8] hover:border-[#00cf78] hover:text-[#00cf78]"
    : open
    ? "border-[#ff6200] bg-[#ff6200] text-[#141416]"
    : unreadCount > 0
    ? "border-[#ff6200]/75 bg-[#ff6200]/15 text-[#ff6200] hover:border-[#ff6200] hover:bg-[#ff6200] hover:text-[#141416]"
    : "border-[#c4c9cd]/30 bg-transparent text-[#c4c9cd] hover:border-[#ff6200] hover:text-[#ff6200]";

  const panelTheme = isFc88
    ? "border-[#00cf78]/45 bg-[#0d1210] text-[#f4f3e8] shadow-[0_24px_60px_rgba(0,0,0,0.8)]"
    : "border-[#ff6200]/60 bg-[#141416] text-[#ffffe3] shadow-[0_24px_60px_rgba(0,0,0,0.85)]";

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      <motion.button
        type="button"
        whileHover={{ y: -1, scale: 1.03 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => {
          const nextOpen = !open;
          setOpen(nextOpen);
          if (nextOpen) {
            void fetchNotifications(true);
          }
        }}
        aria-label={`Notifikasi (${unreadCount} belum dibaca)`}
        aria-expanded={open}
        data-cursor="cta"
        data-cursor-label={unreadCount > 0 ? `${unreadCount} BARU` : "NOTIFIKASI"}
        className={`relative inline-flex items-center justify-center border transition-colors duration-150 press-tactile ${
          compact ? "h-9 w-9" : isFc88 ? "h-11 px-3.5 gap-2" : "h-8 w-8"
        } ${buttonTheme}`}
      >
        {unreadCount > 0 ? (
          <BellRing className="h-4 w-4 animate-pulse" />
        ) : (
          <Bell className="h-4 w-4" />
        )}

        {isFc88 && !compact && (
          <span className="hidden sm:inline font-mono-tech text-xs font-semibold uppercase tracking-wider">
            Notifikasi
          </span>
        )}

        {unreadCount > 0 && (
          <span
            className={`absolute -top-1.5 -right-1.5 flex min-w-[18px] h-[18px] items-center justify-center px-1 font-mono-tech text-[10px] font-bold leading-none ${
              isFc88
                ? "bg-[#ea301f] text-[#f4f3e8] shadow-[0_0_12px_rgba(234,48,31,0.65)]"
                : "bg-[#ea301f] text-[#ffffe3] shadow-[0_0_10px_rgba(234,48,31,0.75)]"
            }`}
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Pusat Notifikasi"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed inset-x-3 top-[72px] z-[80] sm:absolute sm:inset-x-auto sm:top-full sm:mt-2 sm:w-[390px] border ${
              align === "left" ? "sm:left-0" : "sm:right-0"
            } ${panelTheme}`}
          >
            {/* Header Panel */}
            <div
              className={`flex items-center justify-between gap-2 border-b px-4 py-3 ${
                isFc88 ? "border-[#00cf78]/25 bg-[#090d0b]" : "border-[#c4c9cd]/20 bg-[#0e0e10]"
              }`}
            >
              <div>
                <p
                  className={`font-mono-tech text-[10px] uppercase tracking-[0.16em] ${
                    isFc88 ? "text-[#00cf78]" : "text-[#ff6200]"
                  }`}
                >
                  [ LIVE NOTIFICATIONS ]
                </p>
                <p className="font-display text-sm font-bold uppercase tracking-wide">
                  {unreadCount > 0 ? `${unreadCount} Belum Dibaca` : "Semua Terbaca"}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleMute}
                  title={muted ? "Aktifkan suara notifikasi" : "Bisukan suara notifikasi"}
                  aria-label={muted ? "Aktifkan suara" : "Bisukan suara"}
                  className={`flex h-8 w-8 items-center justify-center border transition-colors ${
                    isFc88
                      ? "border-[#00cf78]/25 text-[#b8c0ba] hover:border-[#00cf78] hover:text-[#00cf78]"
                      : "border-[#c4c9cd]/25 text-[#c4c9cd] hover:border-[#ff6200] hover:text-[#ff6200]"
                  }`}
                >
                  {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                </button>

                {browserPerm === "default" && (
                  <button
                    type="button"
                    onClick={requestBrowserPermission}
                    title="Aktifkan pop-up notifikasi browser"
                    aria-label="Aktifkan notifikasi browser"
                    className={`flex h-8 w-8 items-center justify-center border transition-colors ${
                      isFc88
                        ? "border-[#00cf78]/25 text-[#00cf78] hover:bg-[#00cf78] hover:text-[#091510]"
                        : "border-[#ff6200]/35 text-[#ff6200] hover:bg-[#ff6200] hover:text-[#141416]"
                    }`}
                  >
                    <BellPlus className="h-3.5 w-3.5" />
                  </button>
                )}

                {unreadCount > 0 && (
                  <button
                    type="button"
                    disabled={markingAll}
                    onClick={handleMarkAllRead}
                    title="Tandai semua sudah dibaca"
                    className={`inline-flex h-8 items-center gap-1 border px-2 font-mono-tech text-[10px] uppercase transition-colors disabled:opacity-50 ${
                      isFc88
                        ? "border-[#00cf78]/35 text-[#c9f2d8] hover:bg-[#00cf78] hover:text-[#091510]"
                        : "border-[#ff6200]/45 text-[#ff6200] hover:bg-[#ff6200] hover:text-[#141416]"
                    }`}
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span>Baca Semua</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Tutup panel notifikasi"
                  className="flex h-8 w-8 items-center justify-center border border-transparent text-[#8b938e] hover:text-white sm:hidden"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Daftar Notifikasi */}
            <div className="max-h-[62dvh] sm:max-h-[420px] overflow-y-auto divide-y divide-white/10">
              {loading && items.length === 0 ? (
                <div className="space-y-2 p-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-16 animate-pulse bg-white/5" />
                  ))}
                </div>
              ) : items.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <Bell className="mx-auto h-7 w-7 opacity-35" />
                  <p className="mt-2 font-display text-sm font-semibold">
                    Belum Ada Notifikasi
                  </p>
                  <p className="mt-1 font-mono-tech text-[11px] opacity-65">
                    Pembaruan booking & status pembayaran akan muncul di sini.
                  </p>
                </div>
              ) : (
                items.map((item) => {
                  const meta = getTypeMeta(item.type, isFc88);
                  const Icon = meta.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => void handleItemClick(item)}
                      className={`group flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                        item.is_read
                          ? "opacity-75 hover:bg-white/[0.04] hover:opacity-100"
                          : isFc88
                          ? "bg-[#00cf78]/[0.07] hover:bg-[#00cf78]/[0.14]"
                          : "bg-[#ff6200]/[0.08] hover:bg-[#ff6200]/[0.16]"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border ${meta.tone}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate font-display text-xs font-bold uppercase tracking-wide">
                            {item.title}
                          </p>
                          <span className="shrink-0 font-mono-tech text-[10px] opacity-65">
                            {formatRelativeTime(item.created_at)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed opacity-85 line-clamp-3">
                          {item.message}
                        </p>
                        {!item.is_read && (
                          <span
                            className={`mt-1.5 inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider ${
                              isFc88 ? "text-[#00cf78]" : "text-[#ff6200]"
                            }`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            Baru
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
