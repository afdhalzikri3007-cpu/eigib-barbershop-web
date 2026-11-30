"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  Lock,
  Plus,
  RefreshCw,
  Store,
  UserPlus,
  X,
} from "lucide-react";
import { Suspense, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { AdminSidebar, type AdminTabId } from "@/components/AdminSidebar";
import {
  ParallaxExposureRuler,
  RevealBlock,
  ScrollCounter,
  ScrollHairline,
  ViewfinderCrosshairs,
} from "@/components/MotionPrimitives";

type AdminTab = AdminTabId;

interface AdminReservation {
  id: number;
  booking_code: string;
  customer_name: string;
  customer_phone: string;
  booking_date: string;
  time_slot: string;
  locked_slots: string;
  haircut_description: string | null;
  status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
  source: "ONLINE" | "WALK_IN";
  total_amount: number;
  service: { id: number; name: string };
  products: Array<{ quantity: number; product: { name: string } }>;
  payment: {
    payment_method: "TRANSFER" | "QRIS" | "CASH";
    payment_status: "UNPAID" | "WAITING_APPROVAL" | "PAID" | "REJECTED";
    proof_image_url: string | null;
  } | null;
}

interface AdminService {
  id: number;
  name: string;
  description: string | null;
  price: number;
  duration_minutes: number;
  is_active: boolean;
}

interface AdminProduct {
  id: number;
  name: string;
  category: string;
  description: string | null;
  price: number;
  stock: number;
  is_active: boolean;
}

interface AdminSetting {
  is_open: boolean;
  announcement_message: string | null;
  open_time: string;
  close_time: string;
  break_slots: string[];
  blocked_slots: Array<{ date: string; timeSlot: string; reason?: string }>;
  bank_name: string | null;
  bank_account_number: string | null;
  bank_account_holder: string | null;
}

interface ReportData {
  total_completed_reservations: number;
  total_products_sold: number;
  service_revenue: number;
  product_revenue: number;
  total_revenue: number;
  payment_method_breakdown: Record<string, number>;
  daily_trend: Array<{
    date: string;
    reservations: number;
    service_revenue: number;
    product_revenue: number;
    total_revenue: number;
  }>;
}

function formatRupiah(val: number) {
  return `Rp ${val.toLocaleString("id-ID")}`;
}

function AdminDashboardContent() {
  const [tab, setTab] = useState<AdminTab>("reservations");
  const [reservations, setReservations] = useState<AdminReservation[]>([]);
  const [services, setServices] = useState<AdminService[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [setting, setSetting] = useState<AdminSetting | null>(null);
  const [report, setReport] = useState<ReportData | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>("");
  const [proofModalUrl, setProofModalUrl] = useState<string | null>(null);
  const [walkInOpen, setWalkInOpen] = useState(false);

  // Walk-In form state
  const [wiName, setWiName] = useState("");
  const [wiPhone, setWiPhone] = useState("");
  const [wiServiceId, setWiServiceId] = useState<number>(0);
  const [wiDate, setWiDate] = useState("");
  const [wiSlot, setWiSlot] = useState("10:00");

  // New Service / Product forms
  const [newSrvName, setNewSrvName] = useState("");
  const [newSrvPrice, setNewSrvPrice] = useState("35000");
  const [newSrvDuration, setNewSrvDuration] = useState("60");

  const [newPrdName, setNewPrdName] = useState("");
  const [newPrdCat, setNewPrdCat] = useState("Pomade");
  const [newPrdPrice, setNewPrdPrice] = useState("60000");
  const [newPrdStock, setNewPrdStock] = useState("10");

  // Settings edit state
  const [announcementDraft, setAnnouncementDraft] = useState("");
  const [blockDate, setBlockDate] = useState("");
  const [blockSlot, setBlockSlot] = useState("ALL");

  const loadAll = useCallback(async () => {
    try {
      const [resJson, srvJson, prdJson, setJson, repJson] = await Promise.all([
        fetch(`/api/admin/reservations${statusFilter ? `?status=${statusFilter}` : ""}`, {
          cache: "no-store",
        }).then((r) => r.json()),
        fetch("/api/admin/services", { cache: "no-store" }).then((r) => r.json()),
        fetch("/api/admin/products", { cache: "no-store" }).then((r) => r.json()),
        fetch("/api/admin/shop-setting", { cache: "no-store" }).then((r) => r.json()),
        fetch("/api/admin/reports", { cache: "no-store" }).then((r) => r.json()),
      ]);

      if (resJson.success) setReservations(resJson.data.reservations || []);
      if (srvJson.success) {
        const list: AdminService[] = srvJson.data.services || [];
        setServices(list);
        if (list.length > 0 && wiServiceId === 0) setWiServiceId(list[0].id);
      }
      if (prdJson.success) setProducts(prdJson.data.products || []);
      if (setJson.success) {
        setSetting(setJson.data.setting);
        setAnnouncementDraft(setJson.data.setting.announcement_message || "");
      }
      if (repJson.success) setReport(repJson.data.report);
    } catch {
      toast.error("Gagal memuat data dashboard Owner.");
    }
  }, [statusFilter, wiServiceId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const todayYmd = new Date(Date.now() + 7 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10);
      setWiDate((prev) => prev || todayYmd);
      setBlockDate((prev) => prev || todayYmd);
      void loadAll();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadAll]);

  async function toggleShopOpen() {
    if (!setting) return;
    const nextOpen = !setting.is_open;
    const res = await fetch("/api/admin/shop-setting", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        is_open: nextOpen,
        announcement_message: announcementDraft.trim() || null,
      }),
    });
    const json = await res.json();
    if (json.success) {
      setSetting(json.data.setting);
      toast.success(nextOpen ? "Toko kini berstatus BUKA." : "Toko ditutup sementara.");
    } else {
      toast.error(json?.error?.message || "Gagal mengubah status toko.");
    }
  }

  async function handleVerifyPayment(id: number, action: "APPROVE" | "REJECT") {
    let rejection_reason: string | undefined;
    if (action === "REJECT") {
      const reason = window.prompt("Masukkan alasan penolakan bukti transfer:");
      if (!reason || reason.trim().length < 3) return;
      rejection_reason = reason.trim();
    }
    const res = await fetch(`/api/admin/reservations/${id}/verify-payment`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, rejection_reason }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success(action === "APPROVE" ? "Pembayaran disetujui!" : "Pembayaran ditolak & stok dikembalikan.");
      loadAll();
    } else {
      toast.error(json?.error?.message || "Gagal memverifikasi.");
    }
  }

  async function handleComplete(id: number) {
    const res = await fetch(`/api/admin/reservations/${id}/complete`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const json = await res.json();
    if (json.success) {
      toast.success("Order selesai & tercatat di laporan omzet!");
      loadAll();
    } else {
      toast.error(json?.error?.message || "Gagal menyelesaikan order.");
    }
  }

  async function handleCancel(id: number) {
    if (!window.confirm("Batalkan reservasi ini dan kembalikan stok jika ada?")) return;
    const res = await fetch(`/api/admin/reservations/${id}/cancel`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: "Dibatalkan oleh Owner dari Dashboard" }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success("Reservasi dibatalkan.");
      loadAll();
    } else {
      toast.error(json?.error?.message || "Gagal membatalkan.");
    }
  }

  async function handleWalkInSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/reservations/walk-in", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer_name: wiName,
        customer_phone: wiPhone || "-",
        service_id: wiServiceId,
        booking_date: wiDate,
        time_slot: wiSlot,
        products: [],
      }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success(`Walk-in ${json.data.reservation.booking_code} berhasil dicatat!`);
      setWalkInOpen(false);
      setWiName("");
      setWiPhone("");
      loadAll();
    } else {
      toast.error(json?.error?.message || "Slot bentrok atau gagal mencatat walk-in.");
    }
  }

  async function handleCreateService(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newSrvName,
        price: Number(newSrvPrice),
        duration_minutes: Number(newSrvDuration),
      }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success("Layanan baru ditambahkan.");
      setNewSrvName("");
      loadAll();
    } else {
      toast.error(json?.error?.message || "Gagal menambah layanan.");
    }
  }

  async function handleUpdateServicePrice(srv: AdminService) {
    const input = window.prompt(`Ubah harga untuk "${srv.name}":`, String(srv.price));
    if (!input) return;
    const nextPrice = Number(input);
    if (!Number.isInteger(nextPrice) || nextPrice < 0) return;

    const res = await fetch(`/api/admin/services/${srv.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ price: nextPrice }),
    });
    if ((await res.json()).success) {
      toast.success("Harga layanan diperbarui.");
      loadAll();
    }
  }

  async function handleToggleServiceActive(srv: AdminService) {
    const res = await fetch(`/api/admin/services/${srv.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !srv.is_active }),
    });
    if ((await res.json()).success) {
      toast.success("Status layanan diperbarui.");
      loadAll();
    }
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newPrdName,
        category: newPrdCat,
        price: Number(newPrdPrice),
        stock: Number(newPrdStock),
      }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success("Produk hair care ditambahkan.");
      setNewPrdName("");
      loadAll();
    } else {
      toast.error(json?.error?.message || "Gagal menambah produk.");
    }
  }

  async function handleAdjustProductStock(prd: AdminProduct, delta: number) {
    const nextStock = Math.max(0, prd.stock + delta);
    const res = await fetch(`/api/admin/products/${prd.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: nextStock }),
    });
    if ((await res.json()).success) {
      loadAll();
    }
  }

  async function handleUpdateProductPrice(prd: AdminProduct) {
    const input = window.prompt(`Ubah harga untuk "${prd.name}":`, String(prd.price));
    if (!input) return;
    const nextPrice = Number(input);
    if (!Number.isInteger(nextPrice) || nextPrice < 0) return;
    const res = await fetch(`/api/admin/products/${prd.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ price: nextPrice }),
    });
    if ((await res.json()).success) {
      toast.success("Harga produk diperbarui.");
      loadAll();
    }
  }

  async function handleToggleSlotBlock(blocked: boolean) {
    const res = await fetch("/api/admin/slots/block", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: blockDate,
        time_slot: blockSlot,
        blocked,
        reason: blocked ? "Diblokir oleh Owner" : undefined,
      }),
    });
    const json = await res.json();
    if (json.success) {
      setSetting(json.data.setting);
      toast.success(blocked ? "Slot/tanggal diblokir." : "Blokir dibuka kembali.");
    } else {
      toast.error(json?.error?.message || "Gagal memperbarui blokir slot.");
    }
  }

  const pendingCount = reservations.filter((r) => r.status === "PENDING").length;
  const tabTitleMap: Record<AdminTab, string> = {
    reservations: "Antrean & Kasir",
    services: "Manajemen Layanan",
    products: "Produk Hair Care",
    settings: "Pengaturan Toko & Blokir Slot",
    reports: "Laporan Omzet & Statistik",
  };

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row bg-[#09080a]">
      {/* SIDEBAR KIRI ALA THISISFC88 (DARK THEME ADAPTATION) */}
      <AdminSidebar
        activeTab={tab}
        onSelectTab={setTab}
        isShopOpen={Boolean(setting?.is_open)}
        onToggleShopOpen={toggleShopOpen}
        onOpenWalkIn={() => setWalkInOpen(true)}
        onRefresh={loadAll}
        pendingCount={pendingCount}
      />

      {/* PANEL UTAMA OPERASIONAL KANAN */}
      <div className="flex-1 min-w-0 px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-[1200px]">
          <ParallaxExposureRuler label="ADMIN // CONSOLE" className="mb-5" />
          {/* Header + Quick Shop Status Toggle (Mobile-First Solo Operator) */}
          <RevealBlock className="relative mb-6 flex flex-col justify-between gap-4 border border-[#ffffe3]/15 bg-[#111111] p-5 sm:flex-row sm:items-center">
            <ViewfinderCrosshairs />
            <div>
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#00cf78]">
                [ PANEL OWNER · KHIBRAN HAWARI ]
              </span>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#ffffe3] uppercase">
                {tabTitleMap[tab]}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleShopOpen}
                className={`inline-flex min-h-[44px] items-center gap-2 px-4 py-2 font-mono-tech text-xs font-semibold uppercase press-tactile ${
                  setting?.is_open
                    ? "border border-[#00cf78] bg-[#00cf78]/15 text-[#00cf78]"
                    : "bg-[#ea301f] text-[#ffffe3]"
                }`}
              >
                <Store className="h-4 w-4" />
                {setting?.is_open ? "Status: BUKA" : "Status: TUTUP"}
              </button>

              <button
                type="button"
                onClick={() => setWalkInOpen(true)}
                className="inline-flex min-h-[44px] items-center gap-2 bg-[#ceeec6] px-4 py-2 font-mono-tech text-xs font-semibold uppercase text-[#0e1412] press-tactile hover:bg-[#00cf78]"
              >
                <UserPlus className="h-4 w-4" /> + Walk-In
              </button>

              <button
                type="button"
                onClick={loadAll}
                aria-label="Muat ulang data"
                className="flex h-11 w-11 items-center justify-center border border-[#ffffe3]/20 bg-[#09080a] text-[#ffffe3] press-tactile hover:border-[#00cf78] hover:text-[#00cf78]"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </RevealBlock>
          <ScrollHairline className="mb-6" color="bg-[#ffffe3]/15" />

          <AnimatePresence mode="wait">
          {/* TAB 1: ANTREAN & KASIR */}
      {tab === "reservations" && (
        <motion.div
          key="tab-reservations"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          className="space-y-4"
        >
          <div className="flex flex-wrap gap-2">
            {["", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"].map((st) => {
              const activeFilter = statusFilter === st;
              return (
                <motion.button
                  key={st || "ALL"}
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setStatusFilter(st)}
                  className={`relative min-h-[40px] overflow-hidden border px-3 py-1.5 font-mono-tech text-xs uppercase press-tactile ${
                    activeFilter
                      ? "border-[#ffffe3] text-[#09080a] font-semibold"
                      : "bh-diag-hover border-[#ffffe3]/20 bg-[#111111] text-[#a3a3a3]"
                  }`}
                >
                  {activeFilter && (
                    <motion.span
                      layoutId="admin-status-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                      className="absolute inset-0 bg-[#ffffe3]"
                    />
                  )}
                  <span className="relative z-10">{st || "Semua"}</span>
                </motion.button>
              );
            })}
          </div>

          <div className="space-y-3">
            {reservations.map((r, rIdx) => {
              const locked: string[] = (() => {
                try {
                  return JSON.parse(r.locked_slots);
                } catch {
                  return [r.time_slot];
                }
              })();
              const needsVerify =
                r.status === "PENDING" &&
                r.payment?.payment_status === "WAITING_APPROVAL";

              return (
                <RevealBlock key={r.id} delay={Math.min(rIdx * 0.04, 0.2)}>
                  <div className="mugen-card dg-glow-hover group relative overflow-hidden border border-[#ffffe3]/20 bg-[#111111] p-4 sm:p-5">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-[#00cf78] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-y-100"
                    />
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs">
                        <span className="font-bold text-[#ea301f]">
                          {r.booking_code}
                        </span>
                        <span className="border border-[#ffffe3]/20 px-2 py-0.5 text-[10px] uppercase text-[#a3a3a3]">
                          {r.source}
                        </span>
                        <span className="bg-[#ffffe3]/10 px-2 py-0.5 text-[10px] uppercase text-[#ffffe3]">
                          {r.status}
                        </span>
                        {r.payment && (
                          <span className="border border-[#4d4d4d] px-2 py-0.5 text-[10px] uppercase text-[#d4d4d4]">
                            {r.payment.payment_method} · {r.payment.payment_status}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-1.5 font-display text-lg font-bold text-[#ffffe3]">
                        {r.customer_name} — {r.service.name}
                      </h3>
                      <p className="font-mono-tech text-xs text-[#a3a3a3]">
                        {r.booking_date.slice(0, 10)} · {locked.join(" & ")} WIB · WA:{" "}
                        {r.customer_phone}
                      </p>
                      {r.haircut_description && (
                        <p className="mt-1.5 text-xs text-[#d4d4d4]">
                          Catatan: {r.haircut_description}
                        </p>
                      )}
                      {r.products.length > 0 && (
                        <p className="mt-1 font-mono-tech text-xs text-[#a3a3a3]">
                          Produk:{" "}
                          {r.products
                            .map((p) => `${p.product.name} ×${p.quantity}`)
                            .join(", ")}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col items-start gap-2 sm:items-end">
                      <span className="font-mono-tech text-base font-bold text-[#ffffe3]">
                        {formatRupiah(r.total_amount)}
                      </span>

                      <div className="flex flex-wrap gap-2">
                        {r.payment?.proof_image_url && (
                          <button
                            type="button"
                            onClick={() =>
                              setProofModalUrl(r.payment!.proof_image_url!)
                            }
                            className="min-h-[40px] border border-[#ffffe3]/25 bg-[#09080a] px-3 py-1.5 font-mono-tech text-xs text-[#ffffe3]"
                          >
                            Lihat Bukti
                          </button>
                        )}

                        {needsVerify && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleVerifyPayment(r.id, "APPROVE")}
                              className="inline-flex min-h-[40px] items-center gap-1 bg-emerald-600 px-3 py-1.5 font-mono-tech text-xs font-semibold text-white"
                            >
                              <Check className="h-3.5 w-3.5" /> Terima
                            </button>
                            <button
                              type="button"
                              onClick={() => handleVerifyPayment(r.id, "REJECT")}
                              className="inline-flex min-h-[40px] items-center gap-1 bg-[#ea301f] px-3 py-1.5 font-mono-tech text-xs font-semibold text-white"
                            >
                              <X className="h-3.5 w-3.5" /> Tolak
                            </button>
                          </>
                        )}

                        {r.status === "CONFIRMED" && (
                          <button
                            type="button"
                            onClick={() => handleComplete(r.id)}
                            className="min-h-[40px] bg-[#ffffe3] px-3 py-1.5 font-mono-tech text-xs font-semibold uppercase text-[#09080a]"
                          >
                            Tandai Selesai
                          </button>
                        )}

                        {(r.status === "PENDING" || r.status === "CONFIRMED") && (
                          <button
                            type="button"
                            onClick={() => handleCancel(r.id)}
                            className="min-h-[40px] border border-[#ea301f]/50 px-3 py-1.5 font-mono-tech text-xs text-[#ea301f]"
                          >
                            Batalkan
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </RevealBlock>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* TAB 2: CRUD LAYANAN */}
      {tab === "services" && (
        <motion.div
          key="tab-services"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          className="space-y-6"
        >
          <form
            onSubmit={handleCreateService}
            className="grid grid-cols-1 gap-3 border border-[#ffffe3]/20 bg-[#111111] p-5 sm:grid-cols-4"
          >
            <input
              type="text"
              required
              placeholder="Nama layanan baru"
              value={newSrvName}
              onChange={(e) => setNewSrvName(e.target.value)}
              className="min-h-[44px] border border-[#4d4d4d] bg-[#09080a] px-3 text-base text-[#ffffe3]"
            />
            <input
              type="number"
              required
              min={0}
              placeholder="Harga (Rp)"
              value={newSrvPrice}
              onChange={(e) => setNewSrvPrice(e.target.value)}
              className="min-h-[44px] border border-[#4d4d4d] bg-[#09080a] px-3 text-base text-[#ffffe3]"
            />
            <select
              value={newSrvDuration}
              onChange={(e) => setNewSrvDuration(e.target.value)}
              className="min-h-[44px] border border-[#4d4d4d] bg-[#09080a] px-3 text-base text-[#ffffe3]"
            >
              <option value="60">60 Menit (1 Slot)</option>
              <option value="120">120 Menit (2 Slot)</option>
            </select>
            <button
              type="submit"
              className="min-h-[44px] bg-[#ffffe3] font-mono-tech text-xs font-semibold uppercase text-[#09080a]"
            >
              + Tambah Layanan
            </button>
          </form>

          <div className="divide-y divide-[#ffffe3]/15 border border-[#ffffe3]/20 bg-[#111111]">
            {services.map((srv, sIdx) => (
              <RevealBlock key={srv.id} delay={Math.min(sIdx * 0.04, 0.2)}>
                <div className="group relative flex flex-col justify-between gap-3 overflow-hidden p-4 transition-colors duration-200 hover:bg-[#171717] sm:flex-row sm:items-center">
                  <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-[#00cf78] transition-transform duration-200 group-hover:scale-y-100" />
                  <div>
                    <p className="font-display text-lg font-bold text-[#ffffe3]">
                      {srv.name}{" "}
                      {!srv.is_active && (
                        <span className="ml-2 font-mono-tech text-xs text-[#ea301f]">
                          [NONAKTIF]
                        </span>
                      )}
                    </p>
                    <p className="font-mono-tech text-xs text-[#a3a3a3]">
                      <ScrollCounter value={srv.price} prefix="Rp " /> · {srv.duration_minutes} menit
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleUpdateServicePrice(srv)}
                      className="bh-diag-hover min-h-[40px] border border-[#4d4d4d] px-3 font-mono-tech text-xs text-[#ffffe3] press-tactile"
                    >
                      Ubah Harga
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleServiceActive(srv)}
                      className="bh-diag-hover min-h-[40px] border border-[#4d4d4d] px-3 font-mono-tech text-xs text-[#a3a3a3] press-tactile"
                    >
                      {srv.is_active ? "Nonaktifkan" : "Aktifkan"}
                    </button>
                  </div>
                </div>
              </RevealBlock>
            ))}
          </div>
        </motion.div>
      )}

      {/* TAB 3: CRUD PRODUK HAIR CARE */}
      {tab === "products" && (
        <motion.div
          key="tab-products"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          className="space-y-6"
        >
          <form
            onSubmit={handleCreateProduct}
            className="grid grid-cols-1 gap-3 border border-[#ffffe3]/20 bg-[#111111] p-5 sm:grid-cols-5"
          >
            <input
              type="text"
              required
              placeholder="Nama produk"
              value={newPrdName}
              onChange={(e) => setNewPrdName(e.target.value)}
              className="min-h-[44px] border border-[#4d4d4d] bg-[#09080a] px-3 text-base text-[#ffffe3]"
            />
            <input
              type="text"
              required
              placeholder="Kategori"
              value={newPrdCat}
              onChange={(e) => setNewPrdCat(e.target.value)}
              className="min-h-[44px] border border-[#4d4d4d] bg-[#09080a] px-3 text-base text-[#ffffe3]"
            />
            <input
              type="number"
              required
              min={0}
              placeholder="Harga"
              value={newPrdPrice}
              onChange={(e) => setNewPrdPrice(e.target.value)}
              className="min-h-[44px] border border-[#4d4d4d] bg-[#09080a] px-3 text-base text-[#ffffe3]"
            />
            <input
              type="number"
              required
              min={0}
              placeholder="Stok"
              value={newPrdStock}
              onChange={(e) => setNewPrdStock(e.target.value)}
              className="min-h-[44px] border border-[#4d4d4d] bg-[#09080a] px-3 text-base text-[#ffffe3]"
            />
            <button
              type="submit"
              className="min-h-[44px] bg-[#ffffe3] font-mono-tech text-xs font-semibold uppercase text-[#09080a]"
            >
              + Tambah Produk
            </button>
          </form>

          <div className="divide-y divide-[#ffffe3]/15 border border-[#ffffe3]/20 bg-[#111111]">
            {products.map((prd, pIdx) => (
              <RevealBlock key={prd.id} delay={Math.min(pIdx * 0.04, 0.2)}>
                <div className="group relative flex flex-col justify-between gap-3 overflow-hidden p-4 transition-colors duration-200 hover:bg-[#171717] sm:flex-row sm:items-center">
                  <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-[#00cf78] transition-transform duration-200 group-hover:scale-y-100" />
                  <div>
                    <span className="font-mono-tech text-[11px] uppercase text-[#ea301f]">
                      {prd.category}
                    </span>
                    <p className="font-display text-lg font-bold text-[#ffffe3]">
                      {prd.name}
                    </p>
                    <p className="font-mono-tech text-xs text-[#a3a3a3]">
                      <ScrollCounter value={prd.price} prefix="Rp " /> · Stok:{" "}
                      <ScrollCounter value={prd.stock} format="plain" />
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleAdjustProductStock(prd, -1)}
                      className="bh-diag-hover h-10 w-10 border border-[#4d4d4d] font-mono-tech text-sm text-[#ffffe3] press-tactile"
                    >
                      -1
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdjustProductStock(prd, 1)}
                      className="bh-diag-hover h-10 w-10 border border-[#4d4d4d] font-mono-tech text-sm text-[#ffffe3] press-tactile"
                    >
                      +1
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateProductPrice(prd)}
                      className="bh-diag-hover min-h-[40px] border border-[#4d4d4d] px-3 font-mono-tech text-xs text-[#ffffe3] press-tactile"
                    >
                      Ubah Harga
                    </button>
                  </div>
                </div>
              </RevealBlock>
            ))}
          </div>
        </motion.div>
      )}

      {/* TAB 4: PENGATURAN TOKO & BLOKIR SLOT */}
      {tab === "settings" && setting && (
        <motion.div
          key="tab-settings"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-2"
        >
          <RevealBlock delay={0} className="border border-[#ffffe3]/20 bg-[#111111] p-5 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#ffffe3] uppercase">
              Pesan Banner Tutup / Darurat
            </h2>
            <ScrollHairline color="bg-[#ffffe3]/15" />
            <textarea
              rows={3}
              value={announcementDraft}
              onChange={(e) => setAnnouncementDraft(e.target.value)}
              placeholder="Misal: Barbershop tutup sementara hari ini karena ada keperluan mendesak."
              className="w-full border border-[#4d4d4d] bg-[#09080a] p-3 text-base text-[#ffffe3]"
            />
            <button
              type="button"
              onClick={async () => {
                const res = await fetch("/api/admin/shop-setting", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    announcement_message: announcementDraft.trim() || null,
                  }),
                });
                if ((await res.json()).success) {
                  toast.success("Pesan pengumuman disimpan.");
                  loadAll();
                }
              }}
              className="min-h-[44px] bg-[#ffffe3] px-5 font-mono-tech text-xs font-semibold uppercase text-[#09080a]"
            >
              Simpan Pengumuman
            </button>
          </RevealBlock>

          <RevealBlock delay={0.08} className="border border-[#ffffe3]/20 bg-[#111111] p-5 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#ffffe3] uppercase">
              Blokir Slot / Tanggal Tertentu
            </h2>
            <ScrollHairline color="bg-[#ffffe3]/15" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="date"
                value={blockDate}
                onChange={(e) => setBlockDate(e.target.value)}
                className="min-h-[44px] border border-[#4d4d4d] bg-[#09080a] px-3 text-base text-[#ffffe3]"
              />
              <select
                value={blockSlot}
                onChange={(e) => setBlockSlot(e.target.value)}
                className="min-h-[44px] border border-[#4d4d4d] bg-[#09080a] px-3 text-base text-[#ffffe3]"
              >
                <option value="ALL">Seharian Penuh (ALL)</option>
                {["10:00", "11:00", "13:00", "14:00", "16:00", "17:00", "19:00", "20:00", "21:00"].map(
                  (s) => (
                    <option key={s} value={s}>
                      Slot {s} WIB
                    </option>
                  )
                )}
              </select>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleToggleSlotBlock(true)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 bg-[#ea301f] px-4 font-mono-tech text-xs font-semibold uppercase text-[#ffffe3]"
              >
                <Lock className="h-3.5 w-3.5" /> Blokir
              </button>
              <button
                type="button"
                onClick={() => handleToggleSlotBlock(false)}
                className="min-h-[44px] flex-1 border border-[#4d4d4d] px-4 font-mono-tech text-xs uppercase text-[#ffffe3]"
              >
                Buka Blokir
              </button>
            </div>

            {setting.blocked_slots.length > 0 && (
              <div className="border-t border-[#262626] pt-3 space-y-1 font-mono-tech text-xs text-[#a3a3a3]">
                <p className="text-[#ffffe3]">Daftar Blokir Aktif:</p>
                {setting.blocked_slots.map((b, i) => (
                  <p key={`${b.date}-${b.timeSlot}-${i}`}>
                    • {b.date} — {b.timeSlot}
                  </p>
                ))}
              </div>
            )}
          </RevealBlock>
        </motion.div>
      )}

      {/* TAB 5: LAPORAN OMZET */}
      {tab === "reports" && report && (
        <motion.div
          key="tab-reports"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <RevealBlock delay={0} className="mugen-card dg-glow-hover border border-[#ffffe3]/20 bg-[#111111] p-5">
              <span className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
                Total Omzet Bersih
              </span>
              <p className="mt-2 font-mono-tech text-2xl font-bold text-[#ea301f]">
                <ScrollCounter value={report.total_revenue} prefix="Rp " />
              </p>
            </RevealBlock>
            <RevealBlock delay={0.05} className="mugen-card dg-glow-hover border border-[#ffffe3]/20 bg-[#111111] p-5">
              <span className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
                Omzet Layanan Pangkas
              </span>
              <p className="mt-2 font-mono-tech text-2xl font-bold text-[#ffffe3]">
                <ScrollCounter value={report.service_revenue} prefix="Rp " />
              </p>
            </RevealBlock>
            <RevealBlock delay={0.1} className="mugen-card dg-glow-hover border border-[#ffffe3]/20 bg-[#111111] p-5">
              <span className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
                Omzet Produk Hair Care
              </span>
              <p className="mt-2 font-mono-tech text-2xl font-bold text-[#ffffe3]">
                <ScrollCounter value={report.product_revenue} prefix="Rp " />
              </p>
            </RevealBlock>
            <RevealBlock delay={0.15} className="mugen-card dg-glow-hover border border-[#ffffe3]/20 bg-[#111111] p-5">
              <span className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
                Order Selesai / Produk Terjual
              </span>
              <p className="mt-2 font-mono-tech text-2xl font-bold text-[#ffffe3]">
                <ScrollCounter value={report.total_completed_reservations} format="plain" /> /{" "}
                <ScrollCounter value={report.total_products_sold} format="plain" />
              </p>
            </RevealBlock>
          </div>

          <RevealBlock delay={0.1} className="border border-[#ffffe3]/20 bg-[#111111] p-5">
            <h3 className="mb-3 font-display text-lg font-bold text-[#ffffe3] uppercase">
              Rekap Harian
            </h3>
            <ScrollHairline className="mb-4" color="bg-[#ffffe3]/15" />
            {report.daily_trend.length === 0 ? (
              <p className="text-sm text-[#a3a3a3]">
                Belum ada transaksi selesai yang tercatat.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono-tech text-xs">
                  <thead className="border-b border-[#ffffe3]/15 text-[#a3a3a3] uppercase">
                    <tr>
                      <th className="py-2 pr-4">Tanggal</th>
                      <th className="py-2 pr-4">Order</th>
                      <th className="py-2 pr-4">Jasa</th>
                      <th className="py-2 pr-4">Produk</th>
                      <th className="py-2">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ffffe3]/10 text-[#ffffe3]">
                    {report.daily_trend.map((row) => (
                      <tr key={row.date}>
                        <td className="py-2.5 pr-4">{row.date}</td>
                        <td className="py-2.5 pr-4">{row.reservations}</td>
                        <td className="py-2.5 pr-4">{formatRupiah(row.service_revenue)}</td>
                        <td className="py-2.5 pr-4">{formatRupiah(row.product_revenue)}</td>
                        <td className="py-2.5 font-bold text-[#ea301f]">
                          {formatRupiah(row.total_revenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </RevealBlock>
        </motion.div>
      )}
          </AnimatePresence>

      {/* Modal Preview Bukti Transfer */}
      <AnimatePresence>
      {proofModalUrl && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setProofModalUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09080a]/85 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="viewfinder-hover relative max-w-lg border border-[#ffffe3]/25 bg-[#111111] p-4"
          >
            <ViewfinderCrosshairs />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={proofModalUrl}
              alt="Bukti Transfer Pelanggan"
              className="max-h-[75dvh] w-auto object-contain"
            />
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Modal Entri Tamu Walk-In */}
      <AnimatePresence>
      {walkInOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09080a]/85 p-4 backdrop-blur-sm"
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.93, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onSubmit={handleWalkInSubmit}
            className="viewfinder-hover relative w-full max-w-md border border-[#ffffe3]/25 bg-[#171717] p-6 space-y-4"
          >
            <ViewfinderCrosshairs />
            <div className="flex items-center justify-between border-b border-[#262626] pb-3">
              <h3 className="font-display text-xl font-bold text-[#ffffe3] uppercase">
                Entri Tamu Walk-In
              </h3>
              <button
                type="button"
                onClick={() => setWalkInOpen(false)}
                className="text-[#a3a3a3]"
              >
                <Plus className="h-5 w-5 rotate-45" />
              </button>
            </div>

            <input
              type="text"
              required
              placeholder="Nama Pelanggan"
              value={wiName}
              onChange={(e) => setWiName(e.target.value)}
              className="min-h-[44px] w-full border border-[#4d4d4d] bg-[#0f0f0f] px-3 text-base text-[#ffffe3]"
            />
            <input
              type="tel"
              placeholder="No. WhatsApp (opsional)"
              value={wiPhone}
              onChange={(e) => setWiPhone(e.target.value)}
              className="min-h-[44px] w-full border border-[#4d4d4d] bg-[#0f0f0f] px-3 text-base text-[#ffffe3]"
            />
            <select
              value={wiServiceId}
              onChange={(e) => setWiServiceId(Number(e.target.value))}
              className="min-h-[44px] w-full border border-[#4d4d4d] bg-[#0f0f0f] px-3 text-base text-[#ffffe3]"
            >
              {services
                .filter((s) => s.is_active)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({formatRupiah(s.price)})
                  </option>
                ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                required
                value={wiDate}
                onChange={(e) => setWiDate(e.target.value)}
                className="min-h-[44px] border border-[#4d4d4d] bg-[#0f0f0f] px-3 text-base text-[#ffffe3]"
              />
              <select
                value={wiSlot}
                onChange={(e) => setWiSlot(e.target.value)}
                className="min-h-[44px] border border-[#4d4d4d] bg-[#0f0f0f] px-3 text-base text-[#ffffe3]"
              >
                {["10:00", "11:00", "13:00", "14:00", "16:00", "17:00", "19:00", "20:00", "21:00"].map(
                  (s) => (
                    <option key={s} value={s}>
                      {s} WIB
                    </option>
                  )
                )}
              </select>
            </div>

            <motion.button
              type="submit"
              whileTap={{ scale: 0.97 }}
              className="cta-wipe relative overflow-hidden min-h-[48px] w-full bg-[#ea301f] font-mono-tech text-xs font-semibold uppercase text-[#ffffe3] press-tactile"
            >
              <span className="cta-wipe-bg absolute inset-0 translate-y-full bg-[#ffffe3] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]" />
              <span className="relative z-10 transition-colors duration-200 hover:text-[#09080a]">
                Kunci Kursi Walk-In
              </span>
            </motion.button>
          </motion.form>
        </motion.div>
      )}
      </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1400px] px-4 py-8">
          <div className="h-96 animate-pulse border border-[#ffffe3]/15 bg-[#111111]" />
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
