"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  CornerRightDown,
  Home,
  Lock,
  RefreshCw,
  Store,
  UserPlus,
  X,
} from "lucide-react";
import { Suspense, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { AdminSidebar, type AdminTabId } from "@/components/AdminSidebar";
import { KineticInput, KineticTextarea } from "@/components/KineticTypingField";
import {
  KalaFieldLabel,
  KalaSelect,
  KalaTogglePill,
} from "@/components/KalaSelect";
import {
  AdminClickBurst,
  ParallaxExposureRuler,
  RevealBlock,
  ScrollCounter,
  ScrollHairline,
  ScrollMorphCard,
  ViewfinderCrosshairs,
} from "@/components/MotionPrimitives";

const ADMIN_TAB_MOTION = {
  initial: { opacity: 0, y: 14, scale: 0.984, filter: "blur(6px)" },
  animate: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" },
  exit: { opacity: 0, y: -10, scale: 0.988, filter: "blur(4px)" },
  transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const },
};

const KALA_INPUT_CLASS =
  "mt-1.5 min-h-[44px] w-full rounded-none border-0 border-b border-[#767676] bg-transparent py-2 px-0 font-mono-tech text-sm sm:text-base text-[#dfdfdf] placeholder:text-[#767676]/60 transition-colors focus:border-[#EB0004] focus:outline-none";

const KALA_TEXTAREA_CLASS =
  "mt-1.5 w-full resize-none rounded-none border-0 border-b border-[#767676] bg-transparent py-2 px-0 font-mono-tech text-sm sm:text-base text-[#dfdfdf] placeholder:text-[#767676]/60 transition-colors focus:border-[#EB0004] focus:outline-none";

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
  image_url: string | null;
  is_active: boolean;
}

interface AdminGalleryItem {
  id: number;
  title: string;
  category: string;
  style_notes: string | null;
  image_url: string;
  before_image_url: string | null;
  service_id: number | null;
  is_featured: boolean;
  is_active: boolean;
}

interface AdminTestimonial {
  id: number;
  user_id: number | null;
  author_name: string;
  service_name: string | null;
  headline: string;
  quote: string;
  rating: number;
  avatar_url: string | null;
  is_approved: boolean;
  is_featured: boolean;
  created_at: string;
  user?: {
    id: number;
    name: string;
    email: string;
  } | null;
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
  qris_image_url: string | null;
}

interface AdminFaqItem {
  id: number;
  question: string;
  answer: string;
  sort_order: number;
  is_active: boolean;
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
  const [galleryItems, setGalleryItems] = useState<AdminGalleryItem[]>([]);
  const [testimonials, setTestimonials] = useState<AdminTestimonial[]>([]);
  const [faqs, setFaqs] = useState<AdminFaqItem[]>([]);
  const [testimonialFilter, setTestimonialFilter] = useState<"all" | "pending" | "approved">("all");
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
  const [wiSlots, setWiSlots] = useState<Array<{ time_slot: string; available: boolean; reason?: string | null }>>([]);
  const [wiSlotsLoading, setWiSlotsLoading] = useState(false);

  // Sinkronisasi slot Walk-In real-time dengan booking/reservation & slot terblokir
  useEffect(() => {
    if (!walkInOpen || !wiDate || !wiServiceId) return;
    let cancelled = false;
    fetch(`/api/slots?date=${encodeURIComponent(wiDate)}&serviceId=${encodeURIComponent(String(wiServiceId))}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        const rawSlots = data?.data?.slots ?? data?.slots;
        const list: Array<{ time_slot: string; available: boolean; reason?: string | null }> = Array.isArray(rawSlots)
          ? rawSlots
          : [];
        setWiSlots(list);
        const stillAvailable = list.some((s) => s.time_slot === wiSlot && s.available);
        if (!stillAvailable) {
          const firstOpen = list.find((s) => s.available);
          setWiSlot(firstOpen ? firstOpen.time_slot : "");
        }
      })
      .catch(() => {
        if (!cancelled) setWiSlots([]);
      })
      .finally(() => {
        if (!cancelled) setWiSlotsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [walkInOpen, wiDate, wiServiceId, wiSlot]);

  function handleExportReportCsv() {
    if (!report) return;
    const today = new Date().toISOString().slice(0, 10);
    const lines = [
      ["LAPORAN OMZET & STATISTIK - EIGIB BARBERSHOP"],
      ["Tanggal Ekspor", today],
      [],
      ["RINGKASAN", "NILAI"],
      ["Total Omzet Bersih", String(report.total_revenue)],
      ["Omzet Layanan Pangkas", String(report.service_revenue)],
      ["Omzet Produk Hair Care", String(report.product_revenue)],
      ["Order Selesai", String(report.total_completed_reservations)],
      ["Produk Terjual", String(report.total_products_sold)],
      [],
      ["REKAP HARIAN"],
      ["Tanggal", "Order", "Omzet Jasa (Rp)", "Omzet Produk (Rp)", "Total Omzet (Rp)"],
      ...report.daily_trend.map((r) => [
        r.date,
        String(r.reservations),
        String(r.service_revenue),
        String(r.product_revenue),
        String(r.total_revenue),
      ]),
    ];
    const csvContent = "\uFEFF" + lines.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-eigib-barbershop-${today}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function handlePrintReportPdf() {
    if (!report) return;
    const today = new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" });
    const rowsHtml =
      report.daily_trend.length === 0
        ? `<tr><td colspan="5" style="text-align:center;padding:12px;color:#666;">Belum ada transaksi selesai.</td></tr>`
        : report.daily_trend
            .map(
              (r) => `
          <tr>
            <td>${r.date}</td>
            <td style="text-align:center;">${r.reservations}</td>
            <td style="text-align:right;">${formatRupiah(r.service_revenue)}</td>
            <td style="text-align:right;">${formatRupiah(r.product_revenue)}</td>
            <td style="text-align:right;font-weight:700;">${formatRupiah(r.total_revenue)}</td>
          </tr>`
            )
            .join("");

    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) return;
    win.document.write(`<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Laporan Omzet — Eigib Barbershop</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; color: #141413; margin: 0; padding: 32px; background: #fff; }
    .sheet { max-width: 820px; margin: 0 auto; border: 1px solid #e5e5e0; padding: 28px 32px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #141413; padding-bottom: 16px; margin-bottom: 22px; }
    .brand { display: flex; align-items: center; gap: 12px; }
    .logo-box { width: 40px; height: 40px; background: #ea301f; color: #fff; font-weight: 900; font-size: 22px; display: flex; align-items: center; justify-content: center; letter-spacing: -0.04em; }
    .brand h1 { margin: 0; font-size: 20px; text-transform: uppercase; letter-spacing: 0.04em; }
    .brand p { margin: 2px 0 0; font-size: 11px; color: #666; text-transform: uppercase; letter-spacing: 0.08em; }
    .meta { text-align: right; font-size: 11px; color: #555; line-height: 1.5; }
    .meta strong { color: #141413; text-transform: uppercase; display: block; font-size: 12px; }
    .kpi { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
    .card { border: 1px solid #e2e2dc; border-left: 4px solid #141413; padding: 12px 14px; background: #fafaf8; }
    .card.accent { border-left-color: #ea301f; background: #fff7f6; }
    .card span { display: block; font-size: 10px; text-transform: uppercase; letter-spacing: 0.06em; color: #666; }
    .card strong { display: block; font-size: 16px; margin-top: 6px; font-variant-numeric: tabular-nums; }
    .card.accent strong { color: #ea301f; }
    .section-title { font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #141413; margin: 0 0 10px; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border-bottom: 1px solid #e5e5e0; padding: 9px 10px; font-variant-numeric: tabular-nums; }
    th { background: #141413; color: #ffffe3; text-transform: uppercase; font-size: 10px; letter-spacing: 0.08em; text-align: left; }
    tbody tr:nth-child(even) { background: #fafaf8; }
    tfoot td { border-top: 2px solid #141413; border-bottom: none; font-weight: 700; background: #f3f3ef; }
    .footer { margin-top: 28px; padding-top: 14px; border-top: 1px dashed #ccc; display: flex; justify-content: space-between; font-size: 11px; color: #666; }
    @media print {
      body { padding: 0; }
      .sheet { border: none; padding: 0; }
      .card, th, tbody tr:nth-child(even), tfoot td { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div class="brand">
        <div class="logo-box">E</div>
        <div>
          <h1>Eigib Barbershop</h1>
          <p>Laporan Omzet &amp; Statistik Operasional</p>
        </div>
      </div>
      <div class="meta">
        <strong>Dokumen Resmi Owner</strong>
        Dicetak: ${today}<br/>
        Belimbing, Padang · Solo Barber
      </div>
    </div>

    <div class="kpi">
      <div class="card accent"><span>Total Omzet Bersih</span><strong>${formatRupiah(report.total_revenue)}</strong></div>
      <div class="card"><span>Omzet Layanan Pangkas</span><strong>${formatRupiah(report.service_revenue)}</strong></div>
      <div class="card"><span>Omzet Produk Hair Care</span><strong>${formatRupiah(report.product_revenue)}</strong></div>
      <div class="card"><span>Order / Produk Terjual</span><strong>${report.total_completed_reservations} / ${report.total_products_sold}</strong></div>
    </div>

    <h2 class="section-title">Rekapitulasi Harian</h2>
    <table>
      <thead>
        <tr>
          <th>Tanggal</th>
          <th style="text-align:center;">Order</th>
          <th style="text-align:right;">Omzet Jasa</th>
          <th style="text-align:right;">Omzet Produk</th>
          <th style="text-align:right;">Total</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
      <tfoot>
        <tr>
          <td>Total Keseluruhan</td>
          <td style="text-align:center;">${report.total_completed_reservations}</td>
          <td style="text-align:right;">${formatRupiah(report.service_revenue)}</td>
          <td style="text-align:right;">${formatRupiah(report.product_revenue)}</td>
          <td style="text-align:right;color:#ea301f;">${formatRupiah(report.total_revenue)}</td>
        </tr>
      </tfoot>
    </table>

    <div class="footer">
      <span>Eigib Barbershop · Sistem Manajemen Antrean &amp; Kasir</span>
      <span>Owner: Khibran Hawari</span>
    </div>
  </div>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`);
    win.document.close();
  }

  // New Service / Product forms
  const [newSrvName, setNewSrvName] = useState("");
  const [newSrvPrice, setNewSrvPrice] = useState("35000");
  const [newSrvDuration, setNewSrvDuration] = useState("60");

  const [newPrdName, setNewPrdName] = useState("");
  const [newPrdCat, setNewPrdCat] = useState("Pomade");
  const [newPrdPrice, setNewPrdPrice] = useState("60000");
  const [newPrdStock, setNewPrdStock] = useState("10");
  const [newPrdImageFile, setNewPrdImageFile] = useState<File | null>(null);

  // Edit Service modal state
  const [editingService, setEditingService] = useState<AdminService | null>(null);
  const [editSrvName, setEditSrvName] = useState("");
  const [editSrvDesc, setEditSrvDesc] = useState("");
  const [editSrvPrice, setEditSrvPrice] = useState("0");
  const [editSrvDuration, setEditSrvDuration] = useState("60");
  const [editSrvActive, setEditSrvActive] = useState(true);
  const [savingService, setSavingService] = useState(false);

  // Edit Product modal state
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [editPrdName, setEditPrdName] = useState("");
  const [editPrdCat, setEditPrdCat] = useState("");
  const [editPrdDesc, setEditPrdDesc] = useState("");
  const [editPrdPrice, setEditPrdPrice] = useState("0");
  const [editPrdStock, setEditPrdStock] = useState("0");
  const [editPrdActive, setEditPrdActive] = useState(true);
  const [editPrdImageFile, setEditPrdImageFile] = useState<File | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);

  // Settings edit state
  const [announcementDraft, setAnnouncementDraft] = useState("");
  const [blockDate, setBlockDate] = useState("");
  const [blockSlot, setBlockSlot] = useState("ALL");
  const [bankNameDraft, setBankNameDraft] = useState("");
  const [bankAccountNumberDraft, setBankAccountNumberDraft] = useState("");
  const [bankAccountHolderDraft, setBankAccountHolderDraft] = useState("");
  const [qrisUploading, setQrisUploading] = useState(false);

  // Gallery CRUD state
  const [newGalTitle, setNewGalTitle] = useState("");
  const [newGalCat, setNewGalCat] = useState("Skin Fade");
  const [newGalNotes, setNewGalNotes] = useState("");
  const [newGalServiceId, setNewGalServiceId] = useState<string>("");
  const [newGalFeatured, setNewGalFeatured] = useState(true);
  const [newGalMainFile, setNewGalMainFile] = useState<File | null>(null);
  const [newGalBeforeFile, setNewGalBeforeFile] = useState<File | null>(null);
  const [savingNewGallery, setSavingNewGallery] = useState(false);

  const [editingGallery, setEditingGallery] = useState<AdminGalleryItem | null>(null);
  const [editGalTitle, setEditGalTitle] = useState("");
  const [editGalCat, setEditGalCat] = useState("Skin Fade");
  const [editGalNotes, setEditGalNotes] = useState("");
  const [editGalServiceId, setEditGalServiceId] = useState<string>("");
  const [editGalFeatured, setEditGalFeatured] = useState(false);
  const [editGalActive, setEditGalActive] = useState(true);
  const [editGalMainFile, setEditGalMainFile] = useState<File | null>(null);
  const [editGalBeforeFile, setEditGalBeforeFile] = useState<File | null>(null);
  const [savingGalleryEdit, setSavingGalleryEdit] = useState(false);

  // FAQ CRUD state
  const [newFaqQuestion, setNewFaqQuestion] = useState("");
  const [newFaqAnswer, setNewFaqAnswer] = useState("");
  const [newFaqOrder, setNewFaqOrder] = useState("1");
  const [savingNewFaq, setSavingNewFaq] = useState(false);

  const [editingFaq, setEditingFaq] = useState<AdminFaqItem | null>(null);
  const [editFaqQuestion, setEditFaqQuestion] = useState("");
  const [editFaqAnswer, setEditFaqAnswer] = useState("");
  const [editFaqOrder, setEditFaqOrder] = useState("1");
  const [editFaqActive, setEditFaqActive] = useState(true);
  const [savingFaqEdit, setSavingFaqEdit] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [resJson, srvJson, prdJson, galJson, testiJson, faqJson, setJson, repJson] = await Promise.all([
        fetch(`/api/admin/reservations${statusFilter ? `?status=${statusFilter}` : ""}`, {
          cache: "no-store",
        }).then((r) => r.json()),
        fetch("/api/admin/services", { cache: "no-store" }).then((r) => r.json()),
        fetch("/api/admin/products", { cache: "no-store" }).then((r) => r.json()),
        fetch("/api/admin/gallery", { cache: "no-store" }).then((r) => r.json()),
        fetch("/api/admin/testimonials", { cache: "no-store" }).then((r) => r.json()),
        fetch("/api/admin/faqs", { cache: "no-store" }).then((r) => r.json()),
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
      if (galJson.success) setGalleryItems(galJson.data.items || []);
      if (testiJson.success) setTestimonials(testiJson.data.items || []);
      if (faqJson.success) setFaqs(faqJson.data.items || []);
      if (setJson.success) {
        setSetting(setJson.data.setting);
        setAnnouncementDraft(setJson.data.setting.announcement_message || "");
        setBankNameDraft(setJson.data.setting.bank_name || "");
        setBankAccountNumberDraft(setJson.data.setting.bank_account_number || "");
        setBankAccountHolderDraft(setJson.data.setting.bank_account_holder || "");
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

  function openEditServiceModal(srv: AdminService) {
    setEditingService(srv);
    setEditSrvName(srv.name);
    setEditSrvDesc(srv.description || "");
    setEditSrvPrice(String(srv.price));
    setEditSrvDuration(String(srv.duration_minutes));
    setEditSrvActive(srv.is_active);
  }

  async function handleSaveServiceEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingService) return;
    setSavingService(true);
    try {
      const res = await fetch(`/api/admin/services/${editingService.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editSrvName.trim(),
          description: editSrvDesc.trim() || null,
          price: Number(editSrvPrice),
          duration_minutes: Number(editSrvDuration),
          is_active: editSrvActive,
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Layanan berhasil diperbarui.");
        setEditingService(null);
        loadAll();
      } else {
        toast.error(json?.error?.message || "Gagal memperbarui layanan.");
      }
    } finally {
      setSavingService(false);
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
      const createdId = json.data?.product?.id;
      if (createdId && newPrdImageFile) {
        const fd = new FormData();
        fd.append("file", newPrdImageFile);
        await fetch(`/api/admin/products/${createdId}/image`, {
          method: "POST",
          body: fd,
        });
      }
      toast.success("Produk hair care ditambahkan.");
      setNewPrdName("");
      setNewPrdImageFile(null);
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

  function openEditProductModal(prd: AdminProduct) {
    setEditingProduct(prd);
    setEditPrdName(prd.name);
    setEditPrdCat(prd.category);
    setEditPrdDesc(prd.description || "");
    setEditPrdPrice(String(prd.price));
    setEditPrdStock(String(prd.stock));
    setEditPrdActive(prd.is_active);
    setEditPrdImageFile(null);
  }

  async function handleSaveProductEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingProduct) return;
    setSavingProduct(true);
    try {
      const res = await fetch(`/api/admin/products/${editingProduct.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editPrdName.trim(),
          category: editPrdCat.trim(),
          description: editPrdDesc.trim() || null,
          price: Number(editPrdPrice),
          stock: Number(editPrdStock),
          is_active: editPrdActive,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json?.error?.message || "Gagal memperbarui produk.");
        return;
      }

      if (editPrdImageFile) {
        const fd = new FormData();
        fd.append("file", editPrdImageFile);
        const imgRes = await fetch(`/api/admin/products/${editingProduct.id}/image`, {
          method: "POST",
          body: fd,
        });
        const imgJson = await imgRes.json();
        if (!imgJson.success) {
          toast.error(imgJson?.error?.message || "Produk tersimpan, tetapi gagal unggah foto.");
          setEditingProduct(null);
          loadAll();
          return;
        }
      }

      toast.success("Produk berhasil diperbarui.");
      setEditingProduct(null);
      loadAll();
    } finally {
      setSavingProduct(false);
    }
  }

  async function handleUploadQris(file: File) {
    setQrisUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/shop-setting/qris", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Gambar QRIS berhasil diperbarui.");
        loadAll();
      } else {
        toast.error(json?.error?.message || "Gagal mengunggah QRIS.");
      }
    } finally {
      setQrisUploading(false);
    }
  }

  async function handleSaveBankSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/shop-setting", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bank_name: bankNameDraft.trim() || null,
        bank_account_number: bankAccountNumberDraft.trim() || null,
        bank_account_holder: bankAccountHolderDraft.trim() || null,
      }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success("Info rekening bank disimpan.");
      loadAll();
    } else {
      toast.error(json?.error?.message || "Gagal menyimpan rekening bank.");
    }
  }

  async function handleCreateGalleryItem(e: React.FormEvent) {
    e.preventDefault();
    if (!newGalMainFile) {
      toast.error("Pilih foto utama terlebih dahulu (JPG / PNG).");
      return;
    }
    setSavingNewGallery(true);
    try {
      const res = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newGalTitle.trim(),
          category: newGalCat,
          style_notes: newGalNotes.trim() || null,
          service_id: newGalServiceId ? Number(newGalServiceId) : null,
          is_featured: newGalFeatured,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message || "Gagal menambah item gallery.");
        return;
      }

      const itemId = json.data?.item?.id;
      if (itemId) {
        const fdMain = new FormData();
        fdMain.append("file", newGalMainFile);
        const upMain = await fetch(`/api/admin/gallery/${itemId}/image`, {
          method: "POST",
          body: fdMain,
        });
        if (!upMain.ok) {
          toast.error("Item tersimpan, tetapi foto utama gagal diunggah.");
        }

        if (newGalBeforeFile) {
          const fdBefore = new FormData();
          fdBefore.append("file", newGalBeforeFile);
          await fetch(`/api/admin/gallery/${itemId}/image?kind=before`, {
            method: "POST",
            body: fdBefore,
          });
        }
      }

      toast.success("Foto berhasil ditambahkan ke Gallery.");
      setNewGalTitle("");
      setNewGalNotes("");
      setNewGalMainFile(null);
      setNewGalBeforeFile(null);
      loadAll();
    } finally {
      setSavingNewGallery(false);
    }
  }

  function openEditGalleryModal(item: AdminGalleryItem) {
    setEditingGallery(item);
    setEditGalTitle(item.title);
    setEditGalCat(item.category);
    setEditGalNotes(item.style_notes || "");
    setEditGalServiceId(item.service_id ? String(item.service_id) : "");
    setEditGalFeatured(item.is_featured);
    setEditGalActive(item.is_active);
    setEditGalMainFile(null);
    setEditGalBeforeFile(null);
  }

  async function handleSaveGalleryEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingGallery) return;
    setSavingGalleryEdit(true);
    try {
      const res = await fetch(`/api/admin/gallery/${editingGallery.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editGalTitle.trim(),
          category: editGalCat,
          style_notes: editGalNotes.trim() || null,
          service_id: editGalServiceId ? Number(editGalServiceId) : null,
          is_featured: editGalFeatured,
          is_active: editGalActive,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json?.error?.message || "Gagal memperbarui gallery.");
        return;
      }

      if (editGalMainFile) {
        const fd = new FormData();
        fd.append("file", editGalMainFile);
        await fetch(`/api/admin/gallery/${editingGallery.id}/image`, {
          method: "POST",
          body: fd,
        });
      }
      if (editGalBeforeFile) {
        const fd = new FormData();
        fd.append("file", editGalBeforeFile);
        await fetch(`/api/admin/gallery/${editingGallery.id}/image?kind=before`, {
          method: "POST",
          body: fd,
        });
      }

      toast.success("Item gallery diperbarui.");
      setEditingGallery(null);
      loadAll();
    } finally {
      setSavingGalleryEdit(false);
    }
  }

  async function handleDeleteGalleryItem(item: AdminGalleryItem) {
    if (!window.confirm(`Hapus foto "${item.title}" dari Gallery?`)) return;
    const res = await fetch(`/api/admin/gallery/${item.id}`, { method: "DELETE" });
    if ((await res.json()).success) {
      toast.success("Item gallery dihapus.");
      loadAll();
    }
  }

  async function handleToggleTestimonialApprove(item: AdminTestimonial) {
    const nextApproved = !item.is_approved;
    const res = await fetch(`/api/admin/testimonials/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_approved: nextApproved }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success(
        nextApproved
          ? "Testimoni disetujui & tampil di beranda."
          : "Testimoni disembunyikan dari beranda."
      );
      loadAll();
    } else {
      toast.error(json?.error?.message || "Gagal memperbarui status testimoni.");
    }
  }

  async function handleToggleTestimonialFeature(item: AdminTestimonial) {
    const nextFeatured = !item.is_featured;
    const res = await fetch(`/api/admin/testimonials/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_featured: nextFeatured }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success(
        nextFeatured ? "Ditandai sebagai testimoni unggulan." : "Status unggulan dilepas."
      );
      loadAll();
    }
  }

  async function handleDeleteTestimonial(item: AdminTestimonial) {
    if (!window.confirm(`Hapus testimoni dari "${item.author_name}"?`)) return;
    const res = await fetch(`/api/admin/testimonials/${item.id}`, {
      method: "DELETE",
    });
    if ((await res.json()).success) {
      toast.success("Testimoni dihapus.");
      loadAll();
    }
  }

  async function handleCreateFaq(e: React.FormEvent) {
    e.preventDefault();
    setSavingNewFaq(true);
    try {
      const res = await fetch("/api/admin/faqs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: newFaqQuestion.trim(),
          answer: newFaqAnswer.trim(),
          sort_order: Number(newFaqOrder) || 0,
          is_active: true,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message || "Gagal menambah FAQ.");
        return;
      }
      toast.success("FAQ berhasil ditambahkan.");
      setNewFaqQuestion("");
      setNewFaqAnswer("");
      setNewFaqOrder(String(faqs.length + 2));
      loadAll();
    } finally {
      setSavingNewFaq(false);
    }
  }

  function openEditFaqModal(item: AdminFaqItem) {
    setEditingFaq(item);
    setEditFaqQuestion(item.question);
    setEditFaqAnswer(item.answer);
    setEditFaqOrder(String(item.sort_order));
    setEditFaqActive(item.is_active);
  }

  async function handleSaveFaqEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingFaq) return;
    setSavingFaqEdit(true);
    try {
      const res = await fetch(`/api/admin/faqs/${editingFaq.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: editFaqQuestion.trim(),
          answer: editFaqAnswer.trim(),
          sort_order: Number(editFaqOrder) || 0,
          is_active: editFaqActive,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message || "Gagal memperbarui FAQ.");
        return;
      }
      toast.success("FAQ diperbarui.");
      setEditingFaq(null);
      loadAll();
    } finally {
      setSavingFaqEdit(false);
    }
  }

  async function handleToggleFaqActive(item: AdminFaqItem) {
    const res = await fetch(`/api/admin/faqs/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !item.is_active }),
    });
    if ((await res.json()).success) {
      toast.success(item.is_active ? "FAQ dinonaktifkan." : "FAQ diaktifkan.");
      loadAll();
    }
  }

  async function handleDeleteFaq(item: AdminFaqItem) {
    if (!window.confirm(`Hapus FAQ "${item.question}"?`)) return;
    const res = await fetch(`/api/admin/faqs/${item.id}`, {
      method: "DELETE",
    });
    if ((await res.json()).success) {
      toast.success("FAQ dihapus.");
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
  const pendingTestimonialsCount = testimonials.filter((t) => !t.is_approved).length;
  const filteredTestimonials = testimonials.filter((t) => {
    if (testimonialFilter === "pending") return !t.is_approved;
    if (testimonialFilter === "approved") return t.is_approved;
    return true;
  });

  const tabTitleMap: Record<AdminTab, string> = {
    reservations: "Antrean & Kasir",
    services: "Manajemen Layanan",
    products: "Produk Hair Care",
    gallery: "Manajemen Gallery & Before/After",
    testimonials: "Kurasi & Moderasi Testimoni",
    faqs: "Manajemen FAQ Studio",
    settings: "Pengaturan Toko & Blokir Slot",
    reports: "Laporan Omzet & Statistik",
  };

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row bg-[#09080a]">
      <AdminClickBurst />
      {/* SIDEBAR KIRI ALA THISISFC88 (DARK THEME ADAPTATION) */}
      <AdminSidebar
        activeTab={tab}
        onSelectTab={setTab}
        isShopOpen={Boolean(setting?.is_open)}
        onToggleShopOpen={toggleShopOpen}
        onOpenWalkIn={() => setWalkInOpen(true)}
        onRefresh={loadAll}
        pendingCount={pendingCount}
        pendingTestimonialsCount={pendingTestimonialsCount}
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

              <Link
                href="/"
                className="group inline-flex min-h-[44px] items-center gap-2 border border-dashed border-[#767676] bg-black/70 px-4 py-2 font-mono-tech text-xs font-semibold uppercase text-[#dfdfdf] transition-colors hover:border-[#00cf78] hover:text-[#00cf78] press-tactile"
              >
                <Home className="h-3.5 w-3.5" />
                <span>Halaman Awal</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>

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
          {...ADMIN_TAB_MOTION}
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
                <ScrollMorphCard key={r.id} delay={Math.min(rIdx * 0.04, 0.2)}>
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
                            className="bh-diag-hover min-h-[40px] border border-[#ffffe3]/25 bg-[#09080a] px-3 py-1.5 font-mono-tech text-xs text-[#ffffe3] press-tactile"
                          >
                            Lihat Bukti
                          </button>
                        )}

                        {needsVerify && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleVerifyPayment(r.id, "APPROVE")}
                              className="inline-flex min-h-[40px] items-center gap-1 bg-emerald-600 px-3 py-1.5 font-mono-tech text-xs font-semibold text-white hover:bg-emerald-500 press-tactile"
                            >
                              <Check className="h-3.5 w-3.5" /> Terima
                            </button>
                            <button
                              type="button"
                              onClick={() => handleVerifyPayment(r.id, "REJECT")}
                              className="inline-flex min-h-[40px] items-center gap-1 bg-[#ea301f] px-3 py-1.5 font-mono-tech text-xs font-semibold text-white hover:bg-[#d62818] press-tactile"
                            >
                              <X className="h-3.5 w-3.5" /> Tolak
                            </button>
                          </>
                        )}

                        {r.status === "CONFIRMED" && (
                          <button
                            type="button"
                            onClick={() => handleComplete(r.id)}
                            className="min-h-[40px] bg-[#ffffe3] px-3 py-1.5 font-mono-tech text-xs font-semibold uppercase text-[#09080a] hover:bg-[#00cf78] hover:text-[#0e1412] press-tactile"
                          >
                            Tandai Selesai
                          </button>
                        )}

                        {(r.status === "PENDING" || r.status === "CONFIRMED") && (
                          <button
                            type="button"
                            onClick={() => handleCancel(r.id)}
                            className="min-h-[40px] border border-[#ea301f]/50 px-3 py-1.5 font-mono-tech text-xs text-[#ea301f] hover:bg-[#ea301f] hover:text-[#ffffe3] press-tactile"
                          >
                            Batalkan
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollMorphCard>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* TAB 2: CRUD LAYANAN */}
      {tab === "services" && (
        <motion.div
          key="tab-services"
          {...ADMIN_TAB_MOTION}
          className="space-y-6"
        >
          <ScrollMorphCard>
          <form
            onSubmit={handleCreateService}
            className="border border-dashed border-[#767676] bg-black/85 p-5 sm:p-6 backdrop-blur-[2px] space-y-5"
          >
            <div className="flex items-center justify-between border-b border-dashed border-[#767676]/45 pb-3">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#767676]">
                Tambah Layanan Baru // Studio
              </span>
              <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#EB0004]">
                <span>Input</span>
                <CornerRightDown className="h-3.5 w-3.5 translate-y-0.5" />
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 items-end">
              <div>
                <KalaFieldLabel htmlFor="srv-name" label="Nama Layanan" required />
                <KineticInput
                  id="srv-name"
                  variant="circuit-pulse"
                  accent="mint"
                  maxExpectedLength={40}
                  type="text"
                  required
                  placeholder="cth: Skin Fade + Beard"
                  value={newSrvName}
                  onChange={(e) => setNewSrvName(e.target.value)}
                  className={KALA_INPUT_CLASS}
                />
              </div>
              <div>
                <KalaFieldLabel htmlFor="srv-price" label="Tarif (Rp)" required />
                <KineticInput
                  id="srv-price"
                  variant="brass-hatch"
                  accent="mint"
                  maxExpectedLength={8}
                  type="number"
                  required
                  min={0}
                  placeholder="35000"
                  value={newSrvPrice}
                  onChange={(e) => setNewSrvPrice(e.target.value)}
                  className={KALA_INPUT_CLASS}
                />
              </div>
              <KalaSelect
                id="srv-duration"
                label="Durasi Pengerjaan"
                required
                value={newSrvDuration}
                onChange={setNewSrvDuration}
                options={[
                  { value: "60", label: "60 Menit", hint: "1 Slot" },
                  { value: "120", label: "120 Menit", hint: "2 Slot" },
                ]}
              />
              <button
                type="submit"
                className="group inline-flex min-h-[46px] items-center justify-center gap-2 border border-dashed border-[#dfdfdf] bg-transparent px-5 font-mono-tech text-xs font-semibold uppercase tracking-[0.08em] text-[#dfdfdf] transition-colors hover:border-[#EB0004] hover:bg-[#EB0004]/10 hover:text-white press-tactile"
              >
                <span>+ Tambah Layanan</span>
                <span className="text-[#EB0004] transition-transform duration-200 group-hover:translate-x-1">
                  →
                </span>
              </button>
            </div>
          </form>
          </ScrollMorphCard>

          <div className="divide-y divide-[#ffffe3]/15 border border-[#ffffe3]/20 bg-[#111111]">
            {services.map((srv, sIdx) => (
              <ScrollMorphCard key={srv.id} delay={Math.min(sIdx * 0.04, 0.2)}>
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
                      onClick={() => openEditServiceModal(srv)}
                      className="bh-diag-hover min-h-[40px] border border-[#4d4d4d] px-3 font-mono-tech text-xs text-[#ffffe3] press-tactile"
                    >
                      Edit Layanan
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
              </ScrollMorphCard>
            ))}
          </div>
        </motion.div>
      )}

      {/* TAB 3: CRUD PRODUK HAIR CARE */}
      {tab === "products" && (
        <motion.div
          key="tab-products"
          {...ADMIN_TAB_MOTION}
          className="space-y-6"
        >
          <ScrollMorphCard>
          <form
            onSubmit={handleCreateProduct}
            className="border border-dashed border-[#767676] bg-black/85 p-5 sm:p-6 backdrop-blur-[2px] space-y-5"
          >
            <div className="flex items-center justify-between border-b border-dashed border-[#767676]/45 pb-3">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#767676]">
                Etalase Hair Care Baru // Inventaris
              </span>
              <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#EB0004]">
                <span>Produk</span>
                <CornerRightDown className="h-3.5 w-3.5 translate-y-0.5" />
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-6 items-end">
              <div className="lg:col-span-2">
                <KalaFieldLabel htmlFor="prd-name" label="Nama Produk" required />
                <KineticInput
                  id="prd-name"
                  variant="matrix-scramble"
                  accent="mint"
                  maxExpectedLength={40}
                  type="text"
                  required
                  placeholder="cth: Waterbased Hold Pomade"
                  value={newPrdName}
                  onChange={(e) => setNewPrdName(e.target.value)}
                  className={`${KALA_INPUT_CLASS} pr-16`}
                />
              </div>
              <div>
                <KalaFieldLabel htmlFor="prd-cat" label="Kategori" required />
                <KineticInput
                  id="prd-cat"
                  variant="brass-hatch"
                  accent="orange"
                  maxExpectedLength={20}
                  type="text"
                  required
                  placeholder="Pomade / Clay"
                  value={newPrdCat}
                  onChange={(e) => setNewPrdCat(e.target.value)}
                  className={KALA_INPUT_CLASS}
                />
              </div>
              <div>
                <KalaFieldLabel htmlFor="prd-price" label="Harga (Rp)" required />
                <KineticInput
                  id="prd-price"
                  variant="kala-needle"
                  accent="mint"
                  maxExpectedLength={8}
                  type="number"
                  required
                  min={0}
                  placeholder="60000"
                  value={newPrdPrice}
                  onChange={(e) => setNewPrdPrice(e.target.value)}
                  className={KALA_INPUT_CLASS}
                />
              </div>
              <div>
                <KalaFieldLabel htmlFor="prd-stock" label="Stok Awal" required />
                <KineticInput
                  id="prd-stock"
                  variant="crt-typewriter"
                  accent="mint"
                  maxExpectedLength={5}
                  type="number"
                  required
                  min={0}
                  placeholder="10"
                  value={newPrdStock}
                  onChange={(e) => setNewPrdStock(e.target.value)}
                  className={KALA_INPUT_CLASS}
                />
              </div>
              <div>
                <KalaFieldLabel label="Foto" optional />
                <label className="mt-1.5 flex min-h-[44px] cursor-pointer items-center justify-between gap-2 border border-dashed border-[#767676] bg-transparent px-3 font-mono-tech text-xs text-[#a3a3a3] transition-colors hover:border-[#EB0004] hover:text-[#dfdfdf]">
                  <span className="truncate">
                    {newPrdImageFile ? newPrdImageFile.name : "Pilih JPG/PNG"}
                  </span>
                  <span className="text-[#EB0004]">↗</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setNewPrdImageFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end border-t border-dashed border-[#767676]/40 pt-4">
              <button
                type="submit"
                className="group inline-flex min-h-[44px] items-center justify-center gap-2 border border-dashed border-[#dfdfdf] bg-transparent px-6 font-mono-tech text-xs font-semibold uppercase tracking-[0.08em] text-[#dfdfdf] transition-colors hover:border-[#EB0004] hover:bg-[#EB0004]/10 hover:text-white press-tactile"
              >
                <span>+ Tambah Produk</span>
                <span className="text-[#EB0004] transition-transform duration-200 group-hover:translate-x-1">
                  →
                </span>
              </button>
            </div>
          </form>
          </ScrollMorphCard>

          <div className="divide-y divide-[#ffffe3]/15 border border-[#ffffe3]/20 bg-[#111111]">
            {products.map((prd, pIdx) => (
              <ScrollMorphCard key={prd.id} delay={Math.min(pIdx * 0.04, 0.2)}>
                <div className="group relative flex flex-col justify-between gap-3 overflow-hidden p-4 transition-colors duration-200 hover:bg-[#171717] sm:flex-row sm:items-center">
                  <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-[#00cf78] transition-transform duration-200 group-hover:scale-y-100" />
                  <div className="flex items-center gap-3">
                    {prd.image_url && (
                      <img
                        src={prd.image_url}
                        alt={prd.name}
                        className="h-12 w-12 shrink-0 border border-[#4d4d4d] object-cover"
                      />
                    )}
                    <div>
                      <span className="font-mono-tech text-[11px] uppercase text-[#ea301f]">
                        {prd.category}
                      </span>
                      <p className="font-display text-lg font-bold text-[#ffffe3]">
                        {prd.name}{" "}
                        {!prd.is_active && (
                          <span className="ml-2 font-mono-tech text-xs text-[#ea301f]">
                            [NONAKTIF]
                          </span>
                        )}
                      </p>
                      <p className="font-mono-tech text-xs text-[#a3a3a3]">
                        <ScrollCounter value={prd.price} prefix="Rp " /> · Stok:{" "}
                        <ScrollCounter value={prd.stock} format="plain" />
                      </p>
                    </div>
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
                      onClick={() => openEditProductModal(prd)}
                      className="bh-diag-hover min-h-[40px] border border-[#4d4d4d] px-3 font-mono-tech text-xs text-[#ffffe3] press-tactile"
                    >
                      Edit Produk
                    </button>
                  </div>
                </div>
              </ScrollMorphCard>
            ))}
          </div>
        </motion.div>
      )}

      {/* TAB 4: PENGATURAN TOKO & BLOKIR SLOT */}
      {tab === "settings" && setting && (
        <motion.div
          key="tab-settings"
          {...ADMIN_TAB_MOTION}
          className="grid grid-cols-1 gap-6 lg:grid-cols-2"
        >
          <ScrollMorphCard delay={0} className="mugen-card border border-dashed border-[#767676] bg-black/85 p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-dashed border-[#767676]/45 pb-3">
              <h2 className="font-display text-xl font-bold text-[#ffffe3] uppercase">
                Pesan Banner Tutup / Darurat
              </h2>
              <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#EB0004]">
                <span>Banner</span>
                <CornerRightDown className="h-3.5 w-3.5 translate-y-0.5" />
              </span>
            </div>
            <div>
              <KalaFieldLabel htmlFor="announcement-draft" label="Pesan Pengumuman Pelanggan" optional />
              <KineticTextarea
                id="announcement-draft"
                variant="crt-typewriter"
                accent="mint"
                maxExpectedLength={180}
                rows={3}
                value={announcementDraft}
                onChange={(e) => setAnnouncementDraft(e.target.value)}
                placeholder="Misal: Barbershop tutup sementara hari ini karena ada keperluan mendesak."
                className={`${KALA_TEXTAREA_CLASS} pr-12`}
              />
            </div>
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
              className="group inline-flex min-h-[44px] items-center gap-2 border border-dashed border-[#dfdfdf] bg-transparent px-5 font-mono-tech text-xs font-semibold uppercase tracking-[0.08em] text-[#dfdfdf] transition-colors hover:border-[#EB0004] hover:bg-[#EB0004]/10 hover:text-white press-tactile"
            >
              <span>Simpan Pengumuman</span>
              <span className="text-[#EB0004] transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </button>
          </ScrollMorphCard>

          <ScrollMorphCard delay={0.08} className="mugen-card border border-dashed border-[#767676] bg-black/85 p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-dashed border-[#767676]/45 pb-3">
              <h2 className="font-display text-xl font-bold text-[#ffffe3] uppercase">
                Blokir Slot / Tanggal Tertentu
              </h2>
              <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#EB0004]">
                <span>Jadwal</span>
                <CornerRightDown className="h-3.5 w-3.5 translate-y-0.5" />
              </span>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <KalaFieldLabel htmlFor="block-date" label="Tanggal Target" required />
                <KineticInput
                  id="block-date"
                  variant="blueprint-ink"
                  accent="mint"
                  maxExpectedLength={10}
                  type="date"
                  value={blockDate}
                  onChange={(e) => setBlockDate(e.target.value)}
                  className={`${KALA_INPUT_CLASS} [color-scheme:dark]`}
                />
              </div>
              <KalaSelect
                id="block-slot"
                label="Pilihan Slot Waktu"
                required
                value={blockSlot}
                onChange={setBlockSlot}
                options={[
                  { value: "ALL", label: "Seharian Penuh (ALL)", hint: "Semua Slot" },
                  ...["10:00", "11:00", "13:00", "14:00", "16:00", "17:00", "19:00", "20:00", "21:00"].map(
                    (s) => ({
                      value: s,
                      label: `Slot ${s} WIB`,
                      hint: "1 Jam",
                    })
                  ),
                ]}
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleToggleSlotBlock(true)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 border border-dashed border-[#EB0004] bg-[#EB0004]/15 px-4 font-mono-tech text-xs font-semibold uppercase tracking-[0.06em] text-[#dfdfdf] transition-colors hover:bg-[#EB0004] hover:text-white press-tactile"
              >
                <Lock className="h-3.5 w-3.5" /> Blokir Slot →
              </button>
              <button
                type="button"
                onClick={() => handleToggleSlotBlock(false)}
                className="min-h-[44px] flex-1 border border-dashed border-[#767676] px-4 font-mono-tech text-xs uppercase tracking-[0.06em] text-[#a3a3a3] transition-colors hover:border-[#dfdfdf] hover:text-[#dfdfdf] press-tactile"
              >
                Buka Blokir
              </button>
            </div>

            {setting.blocked_slots.length > 0 && (
              <div className="border-t border-dashed border-[#767676]/45 pt-3 space-y-1 font-mono-tech text-xs text-[#a3a3a3]">
                <p className="text-[#dfdfdf]">Daftar Blokir Aktif:</p>
                {setting.blocked_slots.map((b, i) => (
                  <p key={`${b.date}-${b.timeSlot}-${i}`}>
                    • {b.date} — {b.timeSlot}
                  </p>
                ))}
              </div>
            )}
          </ScrollMorphCard>

          {/* QRIS BARCODE PEMBAYARAN */}
          <ScrollMorphCard delay={0.12} className="mugen-card border border-dashed border-[#767676] bg-black/85 p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-dashed border-[#767676]/45 pb-3">
              <h2 className="font-display text-xl font-bold text-[#ffffe3] uppercase">
                QRIS Barcode Pembayaran
              </h2>
              <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#EB0004]">
                <span>QRIS</span>
                <CornerRightDown className="h-3.5 w-3.5 translate-y-0.5" />
              </span>
            </div>
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <img
                src={setting.qris_image_url || "/images/qris-draft.svg"}
                alt="QRIS Eigib Barbershop"
                className="h-36 w-36 border border-dashed border-[#767676] bg-white object-contain p-1.5"
              />
              <div className="space-y-3">
                <p className="font-mono-tech text-xs leading-relaxed text-[#a3a3a3]">
                  {setting.qris_image_url
                    ? "QRIS aktif terpasang dan tampil di halaman booking."
                    : "Menggunakan draft/placeholder QRIS. Unggah gambar QRIS resmi (JPG/PNG/WebP)."}
                </p>
                <label className="group inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-dashed border-[#dfdfdf] bg-transparent px-4 font-mono-tech text-xs font-semibold uppercase tracking-[0.06em] text-[#dfdfdf] transition-colors hover:border-[#EB0004] hover:bg-[#EB0004]/10 hover:text-white">
                  <span>{qrisUploading ? "Mengunggah..." : "Unggah / Ganti QRIS"}</span>
                  <span className="text-[#EB0004] transition-transform duration-200 group-hover:translate-x-1">
                    →
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={qrisUploading}
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleUploadQris(file);
                    }}
                  />
                </label>
              </div>
            </div>
          </ScrollMorphCard>

          {/* REKENING BANK TRANSFER */}
          <ScrollMorphCard delay={0.16} className="mugen-card border border-dashed border-[#767676] bg-black/85 p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-dashed border-[#767676]/45 pb-3">
              <h2 className="font-display text-xl font-bold text-[#ffffe3] uppercase">
                Rekening Bank Transfer
              </h2>
              <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#EB0004]">
                <span>Bank</span>
                <CornerRightDown className="h-3.5 w-3.5 translate-y-0.5" />
              </span>
            </div>
            <form onSubmit={handleSaveBankSettings} className="space-y-4">
              <div>
                <KalaFieldLabel htmlFor="bank-name" label="Nama Bank" required />
                <KineticInput
                  id="bank-name"
                  variant="scanner-sweep"
                  accent="mint"
                  maxExpectedLength={25}
                  type="text"
                  placeholder="cth: BCA / BRI / Mandiri"
                  value={bankNameDraft}
                  onChange={(e) => setBankNameDraft(e.target.value)}
                  className={KALA_INPUT_CLASS}
                />
              </div>
              <div>
                <KalaFieldLabel htmlFor="bank-acc-num" label="Nomor Rekening" required />
                <KineticInput
                  id="bank-acc-num"
                  variant="waveform-equalizer"
                  accent="mint"
                  maxExpectedLength={20}
                  type="text"
                  placeholder="Nomor rekening transfer aktif"
                  value={bankAccountNumberDraft}
                  onChange={(e) => setBankAccountNumberDraft(e.target.value)}
                  className={`${KALA_INPUT_CLASS} pr-14`}
                />
              </div>
              <div>
                <KalaFieldLabel htmlFor="bank-acc-holder" label="Atas Nama Pemilik Rekening" required />
                <KineticInput
                  id="bank-acc-holder"
                  variant="brass-hatch"
                  accent="mint"
                  maxExpectedLength={35}
                  type="text"
                  placeholder="Nama pemilik rekening"
                  value={bankAccountHolderDraft}
                  onChange={(e) => setBankAccountHolderDraft(e.target.value)}
                  className={KALA_INPUT_CLASS}
                />
              </div>
              <button
                type="submit"
                className="group inline-flex min-h-[44px] items-center gap-2 border border-dashed border-[#dfdfdf] bg-transparent px-5 font-mono-tech text-xs font-semibold uppercase tracking-[0.08em] text-[#dfdfdf] transition-colors hover:border-[#EB0004] hover:bg-[#EB0004]/10 hover:text-white press-tactile"
              >
                <span>Simpan Rekening Bank</span>
                <span className="text-[#EB0004] transition-transform duration-200 group-hover:translate-x-1">
                  →
                </span>
              </button>
            </form>
          </ScrollMorphCard>
        </motion.div>
      )}

      {/* TAB 6: CRUD GALLERY PORTOFOLIO */}
      {tab === "gallery" && (
        <motion.div
          key="tab-gallery"
          {...ADMIN_TAB_MOTION}
          className="space-y-6"
        >
          <ScrollMorphCard>
          <form
            onSubmit={handleCreateGalleryItem}
            className="border border-dashed border-[#767676] bg-black/85 p-5 sm:p-6 backdrop-blur-[2px] space-y-5"
          >
            <div className="flex items-center justify-between border-b border-dashed border-[#767676]/45 pb-3">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#767676]">
                Tambah Portofolio Gaya // Gallery
              </span>
              <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#EB0004]">
                <span>Galeri</span>
                <CornerRightDown className="h-3.5 w-3.5 translate-y-0.5" />
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <KalaFieldLabel htmlFor="gal-title" label="Judul Gaya Potongan" required />
                <KineticInput
                  id="gal-title"
                  variant="matrix-scramble"
                  accent="mint"
                  maxExpectedLength={40}
                  type="text"
                  required
                  placeholder="cth: Mid Skin Fade"
                  value={newGalTitle}
                  onChange={(e) => setNewGalTitle(e.target.value)}
                  className={`${KALA_INPUT_CLASS} pr-16`}
                />
              </div>

              <KalaSelect
                id="gal-cat"
                label="Kategori Gaya"
                required
                value={newGalCat}
                onChange={setNewGalCat}
                options={[
                  "Skin Fade",
                  "Two-Block & Comma",
                  "Perm & Smoothing",
                  "Coloring",
                  "Studio",
                ].map((cat) => ({ value: cat, label: cat }))}
              />

              <KalaSelect
                id="gal-service"
                label="Tautkan Layanan"
                optional
                value={newGalServiceId}
                onChange={setNewGalServiceId}
                options={[
                  { value: "", label: "Tidak ditautkan" },
                  ...services.map((srv) => ({
                    value: String(srv.id),
                    label: srv.name,
                    hint: `${srv.duration_minutes}m`,
                  })),
                ]}
              />

              <div className="lg:col-span-2">
                <KalaFieldLabel htmlFor="gal-notes" label="Catatan Detail Potongan" optional />
                <KineticInput
                  id="gal-notes"
                  variant="waveform-equalizer"
                  accent="orange"
                  maxExpectedLength={80}
                  type="text"
                  placeholder="cth: Clipper #0.5 gradasi halus + matte clay"
                  value={newGalNotes}
                  onChange={(e) => setNewGalNotes(e.target.value)}
                  className={`${KALA_INPUT_CLASS} pr-14`}
                />
              </div>

              <div className="flex items-end">
                <KalaTogglePill
                  checked={newGalFeatured}
                  onChange={setNewGalFeatured}
                  label="Tampilkan di Strip Unggulan 3D"
                />
              </div>

              <div>
                <KalaFieldLabel label="Foto Utama (JPG/PNG)" required />
                <label className="mt-1.5 flex min-h-[44px] cursor-pointer items-center justify-between gap-2 border border-dashed border-[#767676] bg-transparent px-3 font-mono-tech text-xs text-[#a3a3a3] transition-colors hover:border-[#EB0004] hover:text-[#dfdfdf]">
                  <span className="truncate">
                    {newGalMainFile ? newGalMainFile.name : "Pilih foto hasil utama..."}
                  </span>
                  <span className="text-[#EB0004]">↗</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    className="hidden"
                    onChange={(e) => setNewGalMainFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <div>
                <KalaFieldLabel label="Foto Before" optional />
                <label className="mt-1.5 flex min-h-[44px] cursor-pointer items-center justify-between gap-2 border border-dashed border-[#767676] bg-transparent px-3 font-mono-tech text-xs text-[#a3a3a3] transition-colors hover:border-[#EB0004] hover:text-[#dfdfdf]">
                  <span className="truncate">
                    {newGalBeforeFile ? newGalBeforeFile.name : "Pilih foto sebelum potong..."}
                  </span>
                  <span className="text-[#EB0004]">↗</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    className="hidden"
                    onChange={(e) => setNewGalBeforeFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={savingNewGallery}
                  className="group inline-flex min-h-[46px] w-full items-center justify-center gap-2 border border-dashed border-[#00cf78] bg-[#00cf78]/10 px-5 font-mono-tech text-xs font-semibold uppercase tracking-[0.08em] text-[#00cf78] transition-colors hover:bg-[#00cf78] hover:text-[#0e1412] disabled:opacity-50 press-tactile"
                >
                  <span>{savingNewGallery ? "Mengunggah..." : "+ Tambah ke Gallery"}</span>
                  <span className="transition-transform duration-200 group-hover:translate-x-1">
                    →
                  </span>
                </button>
              </div>
            </div>
          </form>
          </ScrollMorphCard>

          <div className="divide-y divide-[#ffffe3]/15 border border-[#ffffe3]/20 bg-[#111111]">
            {galleryItems.map((item, gIdx) => (
              <ScrollMorphCard key={item.id} delay={Math.min(gIdx * 0.04, 0.2)}>
                <div className="group relative flex flex-col justify-between gap-3 overflow-hidden p-4 transition-colors duration-200 hover:bg-[#171717] sm:flex-row sm:items-center">
                  <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-[#00cf78] transition-transform duration-200 group-hover:scale-y-100" />
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="h-16 w-14 shrink-0 border border-[#4d4d4d] object-cover"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[10px] uppercase">
                        <span className="text-[#00cf78]">{item.category}</span>
                        {item.is_featured && (
                          <span className="bg-[#ff6200]/20 px-1.5 py-0.5 text-[#ff6200]">
                            UNGGULAN
                          </span>
                        )}
                        {item.before_image_url && (
                          <span className="bg-[#ffffe3]/10 px-1.5 py-0.5 text-[#ffffe3]">
                            BEFORE/AFTER
                          </span>
                        )}
                        {!item.is_active && (
                          <span className="text-[#ea301f]">[NONAKTIF]</span>
                        )}
                      </div>
                      <p className="mt-1 font-display text-lg font-bold text-[#ffffe3]">
                        {item.title}
                      </p>
                      {item.style_notes && (
                        <p className="text-xs text-[#a3a3a3] line-clamp-1">{item.style_notes}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => openEditGalleryModal(item)}
                      className="bh-diag-hover min-h-[40px] border border-[#4d4d4d] px-3 font-mono-tech text-xs text-[#ffffe3] press-tactile"
                    >
                      Edit Foto
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteGalleryItem(item)}
                      className="min-h-[40px] border border-[#ea301f]/50 px-3 font-mono-tech text-xs text-[#ea301f] hover:bg-[#ea301f] hover:text-[#ffffe3] press-tactile"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </ScrollMorphCard>
            ))}
          </div>
        </motion.div>
      )}

      {/* TAB 4B: KURASI & MODERASI TESTIMONI PELANGGAN */}
      {tab === "testimonials" && (
        <motion.div
          key="tab-testimonials"
          {...ADMIN_TAB_MOTION}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <ScrollMorphCard delay={0} className="mugen-card dg-glow-hover border border-[#ffffe3]/20 bg-[#111111] p-4">
              <span className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
                Menunggu Kurasi
              </span>
              <p className="mt-1 font-mono-tech text-2xl font-bold text-[#ff6200]">
                {pendingTestimonialsCount}
              </p>
            </ScrollMorphCard>
            <ScrollMorphCard delay={0.05} className="mugen-card dg-glow-hover border border-[#ffffe3]/20 bg-[#111111] p-4">
              <span className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
                Tayang di Beranda
              </span>
              <p className="mt-1 font-mono-tech text-2xl font-bold text-[#00cf78]">
                {testimonials.filter((t) => t.is_approved).length}
              </p>
            </ScrollMorphCard>
            <ScrollMorphCard delay={0.1} className="mugen-card dg-glow-hover border border-[#ffffe3]/20 bg-[#111111] p-4">
              <span className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
                Total Ulasan Masuk
              </span>
              <p className="mt-1 font-mono-tech text-2xl font-bold text-[#ffffe3]">
                {testimonials.length}
              </p>
            </ScrollMorphCard>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: `Semua (${testimonials.length})` },
                { id: "pending", label: `Menunggu (${pendingTestimonialsCount})` },
                {
                  id: "approved",
                  label: `Tayang (${testimonials.filter((t) => t.is_approved).length})`,
                },
              ] as const
            ).map((f) => {
              const active = testimonialFilter === f.id;
              return (
                <motion.button
                  key={f.id}
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setTestimonialFilter(f.id)}
                  className={`relative min-h-[40px] overflow-hidden border px-4 font-mono-tech text-xs uppercase press-tactile ${
                    active
                      ? "border-[#ffffe3] text-[#09080a] font-bold"
                      : "bh-diag-hover border-[#4d4d4d] text-[#a3a3a3]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-testi-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                      className="absolute inset-0 bg-[#ffffe3]"
                    />
                  )}
                  <span className="relative z-10">{f.label}</span>
                </motion.button>
              );
            })}
          </div>

          {filteredTestimonials.length === 0 ? (
            <div className="border border-dashed border-[#ffffe3]/20 bg-[#111111] p-8 text-center font-mono-tech text-xs text-[#a3a3a3]">
              Belum ada testimoni pada filter ini.
            </div>
          ) : (
            <div className="divide-y divide-[#ffffe3]/15 border border-[#ffffe3]/20 bg-[#111111]">
              {filteredTestimonials.map((item, tIdx) => (
                <ScrollMorphCard key={item.id} delay={Math.min(tIdx * 0.04, 0.2)}>
                  <div className="group relative flex flex-col justify-between gap-4 overflow-hidden p-5 transition-colors duration-200 hover:bg-[#171717] lg:flex-row lg:items-start">
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-y-0 left-0 w-1 ${
                        item.is_approved ? "bg-[#00cf78]" : "bg-[#ff6200]"
                      }`}
                    />
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[10px] uppercase">
                        <span
                          className={`px-2 py-0.5 font-semibold ${
                            item.is_approved
                              ? "bg-[#00cf78]/15 text-[#00cf78]"
                              : "bg-[#ff6200]/20 text-[#ff6200]"
                          }`}
                        >
                          {item.is_approved ? "TAYANG" : "MENUNGGU ACC"}
                        </span>
                        {item.is_featured && (
                          <span className="bg-[#ffffe3]/15 px-2 py-0.5 text-[#ffffe3]">
                            UNGGULAN
                          </span>
                        )}
                        {item.service_name && (
                          <span className="border border-[#4d4d4d] px-2 py-0.5 text-[#c9c6b8]">
                            {item.service_name}
                          </span>
                        )}
                        <span className="text-[#c9c6b8]">
                          {"★".repeat(item.rating)}
                          {"☆".repeat(Math.max(0, 5 - item.rating))} ({item.rating}/5)
                        </span>
                      </div>

                      <h3 className="font-display text-xl font-bold text-[#ffffe3]">
                        “{item.headline}”
                      </h3>
                      <p className="text-sm leading-relaxed text-[#c9c6b8]">{item.quote}</p>
                      <p className="font-mono-tech text-[11px] text-[#a3a3a3]">
                        Oleh: <span className="text-[#ffffe3]">{item.author_name}</span>
                        {item.user?.email ? ` · Akun: ${item.user.email}` : ""}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleTestimonialApprove(item)}
                        className={`min-h-[42px] px-4 font-mono-tech text-xs font-semibold uppercase press-tactile ${
                          item.is_approved
                            ? "border border-[#4d4d4d] text-[#c9c6b8] hover:border-[#ffffe3] hover:text-[#ffffe3]"
                            : "bg-[#00cf78] text-[#0e1412]"
                        }`}
                      >
                        {item.is_approved ? "Sembunyikan" : "Setujui & Tayangkan"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleTestimonialFeature(item)}
                        className={`min-h-[42px] px-3 font-mono-tech text-xs uppercase press-tactile ${
                          item.is_featured
                            ? "border border-[#ff6200] bg-[#ff6200]/15 text-[#ff6200]"
                            : "border border-[#4d4d4d] text-[#a3a3a3] hover:text-[#ffffe3]"
                        }`}
                      >
                        {item.is_featured ? "★ Unggulan" : "Jadikan Unggulan"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTestimonial(item)}
                        className="min-h-[42px] border border-[#ea301f]/50 px-3 font-mono-tech text-xs text-[#ea301f] hover:bg-[#ea301f] hover:text-[#ffffe3] press-tactile"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </ScrollMorphCard>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* TAB 4C: CRUD FAQ STUDIO */}
      {tab === "faqs" && (
        <motion.div
          key="tab-faqs"
          {...ADMIN_TAB_MOTION}
          className="space-y-6"
        >
          <ScrollMorphCard>
            <form
              onSubmit={handleCreateFaq}
              className="border border-dashed border-[#767676] bg-black/85 p-5 sm:p-6 backdrop-blur-[2px] space-y-5"
            >
              <div className="flex items-center justify-between border-b border-dashed border-[#767676]/45 pb-3">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#767676]">
                  Tambah Pertanyaan FAQ // Panduan Pelanggan
                </span>
                <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#EB0004]">
                  <span>FAQ Baru</span>
                  <CornerRightDown className="h-3.5 w-3.5 translate-y-0.5" />
                </span>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-4">
                <div className="sm:col-span-3">
                  <KalaFieldLabel htmlFor="faq-question" label="Pertanyaan" required />
                  <KineticInput
                    id="faq-question"
                    variant="scanner-sweep"
                    accent="mint"
                    maxExpectedLength={100}
                    type="text"
                    required
                    minLength={5}
                    maxLength={255}
                    placeholder="cth: Apakah bisa bayar cash langsung di tempat?"
                    value={newFaqQuestion}
                    onChange={(e) => setNewFaqQuestion(e.target.value)}
                    className={KALA_INPUT_CLASS}
                  />
                </div>
                <div>
                  <KalaFieldLabel htmlFor="faq-order" label="Urutan Tampil" optional />
                  <KineticInput
                    id="faq-order"
                    variant="kala-needle"
                    accent="mint"
                    maxExpectedLength={3}
                    type="number"
                    min={0}
                    max={999}
                    value={newFaqOrder}
                    onChange={(e) => setNewFaqOrder(e.target.value)}
                    className={KALA_INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <KalaFieldLabel htmlFor="faq-answer" label="Jawaban Lengkap" required />
                <KineticTextarea
                  id="faq-answer"
                  variant="circuit-pulse"
                  accent="mint"
                  maxExpectedLength={240}
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={3}
                  placeholder="Jelaskan jawaban secara ringkas dan jelas untuk pelanggan..."
                  value={newFaqAnswer}
                  onChange={(e) => setNewFaqAnswer(e.target.value)}
                  className={KALA_TEXTAREA_CLASS}
                />
              </div>

              <div className="flex justify-end border-t border-dashed border-[#767676]/40 pt-4">
                <button
                  type="submit"
                  disabled={savingNewFaq}
                  className="group inline-flex min-h-[44px] items-center justify-center gap-2 border border-dashed border-[#dfdfdf] bg-transparent px-6 font-mono-tech text-xs font-semibold uppercase tracking-[0.08em] text-[#dfdfdf] transition-colors hover:border-[#EB0004] hover:bg-[#EB0004]/10 hover:text-white disabled:opacity-50 press-tactile"
                >
                  <span>{savingNewFaq ? "Menyimpan..." : "+ Tambah FAQ"}</span>
                  <span className="text-[#EB0004] transition-transform duration-200 group-hover:translate-x-1">
                    →
                  </span>
                </button>
              </div>
            </form>
          </ScrollMorphCard>

          {faqs.length === 0 ? (
            <div className="border border-dashed border-[#ffffe3]/20 bg-[#111111] p-8 text-center font-mono-tech text-xs text-[#a3a3a3]">
              Belum ada data FAQ. Tambahkan pertanyaan di atas untuk menampilkannya di beranda.
            </div>
          ) : (
            <div className="divide-y divide-[#ffffe3]/15 border border-[#ffffe3]/20 bg-[#111111]">
              {faqs.map((item, fIdx) => (
                <ScrollMorphCard key={item.id} delay={Math.min(fIdx * 0.04, 0.2)}>
                  <div className="group relative flex flex-col justify-between gap-4 overflow-hidden p-5 transition-colors duration-200 hover:bg-[#171717] lg:flex-row lg:items-start">
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-y-0 left-0 w-1 ${
                        item.is_active ? "bg-[#00cf78]" : "bg-[#ea301f]"
                      }`}
                    />
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[10px] uppercase">
                        <span className="border border-[#4d4d4d] px-2 py-0.5 text-[#a3a3a3]">
                          URUTAN #{item.sort_order}
                        </span>
                        <span
                          className={`px-2 py-0.5 font-semibold ${
                            item.is_active
                              ? "bg-[#00cf78]/15 text-[#00cf78]"
                              : "bg-[#ea301f]/20 text-[#ea301f]"
                          }`}
                        >
                          {item.is_active ? "TAYANG" : "NONAKTIF"}
                        </span>
                      </div>
                      <h3 className="font-display text-lg sm:text-xl font-bold text-[#ffffe3]">
                        {item.question}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#c9c6b8]">{item.answer}</p>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openEditFaqModal(item)}
                        className="bh-diag-hover min-h-[40px] border border-[#4d4d4d] px-3 font-mono-tech text-xs text-[#ffffe3] press-tactile"
                      >
                        Edit FAQ
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleFaqActive(item)}
                        className="bh-diag-hover min-h-[40px] border border-[#4d4d4d] px-3 font-mono-tech text-xs text-[#a3a3a3] press-tactile"
                      >
                        {item.is_active ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFaq(item)}
                        className="min-h-[40px] border border-[#ea301f]/50 px-3 font-mono-tech text-xs text-[#ea301f] hover:bg-[#ea301f] hover:text-[#ffffe3] press-tactile"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </ScrollMorphCard>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* TAB 5: LAPORAN OMZET */}
      {tab === "reports" && report && (
        <motion.div
          key="tab-reports"
          {...ADMIN_TAB_MOTION}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ScrollMorphCard delay={0} className="mugen-card dg-glow-hover border border-[#ffffe3]/20 bg-[#111111] p-5">
              <span className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
                Total Omzet Bersih
              </span>
              <p className="mt-2 font-mono-tech text-2xl font-bold text-[#ea301f]">
                <ScrollCounter value={report.total_revenue} prefix="Rp " />
              </p>
            </ScrollMorphCard>
            <ScrollMorphCard delay={0.05} className="mugen-card dg-glow-hover border border-[#ffffe3]/20 bg-[#111111] p-5">
              <span className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
                Omzet Layanan Pangkas
              </span>
              <p className="mt-2 font-mono-tech text-2xl font-bold text-[#ffffe3]">
                <ScrollCounter value={report.service_revenue} prefix="Rp " />
              </p>
            </ScrollMorphCard>
            <ScrollMorphCard delay={0.1} className="mugen-card dg-glow-hover border border-[#ffffe3]/20 bg-[#111111] p-5">
              <span className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
                Omzet Produk Hair Care
              </span>
              <p className="mt-2 font-mono-tech text-2xl font-bold text-[#ffffe3]">
                <ScrollCounter value={report.product_revenue} prefix="Rp " />
              </p>
            </ScrollMorphCard>
            <ScrollMorphCard delay={0.15} className="mugen-card dg-glow-hover border border-[#ffffe3]/20 bg-[#111111] p-5">
              <span className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
                Order Selesai / Produk Terjual
              </span>
              <p className="mt-2 font-mono-tech text-2xl font-bold text-[#ffffe3]">
                <ScrollCounter value={report.total_completed_reservations} format="plain" /> /{" "}
                <ScrollCounter value={report.total_products_sold} format="plain" />
              </p>
            </ScrollMorphCard>
          </div>

          <ScrollMorphCard delay={0.1} className="mugen-card border border-[#ffffe3]/20 bg-[#111111] p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-lg font-bold text-[#ffffe3] uppercase">
                Rekap Harian
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportReportCsv}
                  className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#ffffe3]/25 bg-black px-3 py-1.5 font-mono-tech text-[11px] uppercase text-[#ffffe3] transition-colors hover:border-[#ea301f] hover:text-[#ea301f]"
                >
                  Ekspor Excel (.CSV)
                </button>
                <button
                  type="button"
                  onClick={handlePrintReportPdf}
                  className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#ea301f] bg-[#ea301f] px-3 py-1.5 font-mono-tech text-[11px] font-bold uppercase text-[#ffffe3] transition-colors hover:bg-[#ffffe3] hover:border-[#ffffe3] hover:text-[#111111]"
                >
                  Cetak / Simpan PDF
                </button>
              </div>
            </div>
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
          </ScrollMorphCard>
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

      {/* Modal Entri Tamu Walk-In (Kala Web Studio Styling) */}
      <AnimatePresence>
      {walkInOpen && (
        <motion.div
          key="walkin-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setWalkInOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-md"
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleWalkInSubmit}
            className="relative my-auto w-full max-w-lg border border-dashed border-[#767676] bg-black/95 p-6 sm:p-8 backdrop-blur-sm space-y-6"
          >
            <div className="flex items-start justify-between border-b border-dashed border-[#767676]/50 pb-4">
              <div>
                <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#EB0004]">
                  <span>Walk-In</span>
                  <CornerRightDown className="h-3.5 w-3.5 translate-y-0.5" />
                </span>
                <h3 className="mt-1 font-display text-2xl font-bold text-[#dfdfdf] uppercase">
                  Entri Tamu Walk-In
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setWalkInOpen(false)}
                aria-label="Tutup modal walk-in"
                className="flex h-9 w-9 items-center justify-center border border-dashed border-[#767676] text-[#767676] transition-colors hover:border-[#EB0004] hover:text-[#dfdfdf]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <KalaFieldLabel htmlFor="wi-name" label="Nama Pelanggan" required />
              <KineticInput
                id="wi-name"
                variant="kala-needle"
                accent="mint"
                maxExpectedLength={35}
                type="text"
                required
                placeholder="Nama tamu di tempat"
                value={wiName}
                onChange={(e) => setWiName(e.target.value)}
                className={KALA_INPUT_CLASS}
              />
            </div>

            <div>
              <KalaFieldLabel htmlFor="wi-phone" label="No. WhatsApp" optional />
              <KineticInput
                id="wi-phone"
                variant="waveform-equalizer"
                accent="mint"
                maxExpectedLength={14}
                type="tel"
                placeholder="08xxxxxxxxxx"
                value={wiPhone}
                onChange={(e) => setWiPhone(e.target.value)}
                className={`${KALA_INPUT_CLASS} pr-14`}
              />
            </div>

            <KalaSelect
              id="wi-service"
              label="Pilih Layanan"
              required
              value={String(wiServiceId)}
              onChange={(val) => setWiServiceId(Number(val))}
              options={services
                .filter((s) => s.is_active)
                .map((s) => ({
                  value: String(s.id),
                  label: s.name,
                  hint: formatRupiah(s.price),
                }))}
            />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <KalaFieldLabel htmlFor="wi-date" label="Tanggal Kunjungan" required />
                <KineticInput
                  id="wi-date"
                  variant="circuit-pulse"
                  accent="mint"
                  maxExpectedLength={10}
                  type="date"
                  required
                  value={wiDate}
                  onChange={(e) => setWiDate(e.target.value)}
                  className={`${KALA_INPUT_CLASS} [color-scheme:dark]`}
                />
              </div>
              <KalaSelect
                id="wi-slot"
                label={wiSlotsLoading ? "Jam Slot (Memuat...)" : "Jam Slot (Sinkron Real-Time)"}
                required
                value={wiSlot}
                onChange={setWiSlot}
                options={
                  wiSlotsLoading
                    ? [{ value: wiSlot || "10:00", label: "Memuat slot tersedia..." }]
                    : wiSlots.filter((s) => s.available).length > 0
                    ? wiSlots
                        .filter((s) => s.available)
                        .map((s) => ({
                          value: s.time_slot,
                          label: `${s.time_slot} WIB`,
                          hint: "Tersedia",
                        }))
                    : [{ value: "", label: "Semua slot penuh / libur" }]
                }
              />
            </div>

            <button
              type="submit"
              className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-dashed border-[#EB0004] bg-[#EB0004]/15 font-mono-tech text-xs font-semibold uppercase tracking-[0.08em] text-[#dfdfdf] transition-colors hover:bg-[#EB0004] hover:text-white press-tactile"
            >
              <span>Kunci Kursi Walk-In</span>
              <span className="transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </button>
          </motion.form>
        </motion.div>
      )}
      {editingService && (
        <motion.div
          key="edit-service-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => setEditingService(null)}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-md"
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveServiceEdit}
            className="my-auto w-full max-w-md border border-dashed border-[#767676] bg-black/95 p-6 sm:p-7 space-y-5"
          >
            <div className="flex items-start justify-between border-b border-dashed border-[#767676]/50 pb-4">
              <div>
                <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#EB0004]">
                  <span>Edit Layanan</span>
                  <CornerRightDown className="h-3.5 w-3.5 translate-y-0.5" />
                </span>
                <h3 className="mt-1 font-display text-2xl font-bold text-[#dfdfdf] uppercase">
                  Perbarui Layanan
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingService(null)}
                aria-label="Tutup modal edit layanan"
                className="flex h-9 w-9 items-center justify-center border border-dashed border-[#767676] text-[#767676] hover:border-[#EB0004] hover:text-[#dfdfdf]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <KalaFieldLabel htmlFor="edit-srv-name" label="Judul / Nama Layanan" required />
                <KineticInput
                  id="edit-srv-name"
                  variant="scanner-sweep"
                  accent="mint"
                  maxExpectedLength={40}
                  type="text"
                  required
                  value={editSrvName}
                  onChange={(e) => setEditSrvName(e.target.value)}
                  className={KALA_INPUT_CLASS}
                />
              </div>
              <div>
                <KalaFieldLabel htmlFor="edit-srv-desc" label="Deskripsi Layanan" optional />
                <KineticTextarea
                  id="edit-srv-desc"
                  variant="waveform-equalizer"
                  accent="mint"
                  maxExpectedLength={180}
                  rows={2}
                  value={editSrvDesc}
                  onChange={(e) => setEditSrvDesc(e.target.value)}
                  className={`${KALA_TEXTAREA_CLASS} pr-14`}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <KalaFieldLabel htmlFor="edit-srv-price" label="Harga (Rp)" required />
                  <KineticInput
                    id="edit-srv-price"
                    variant="kala-needle"
                    accent="mint"
                    maxExpectedLength={8}
                    type="number"
                    required
                    min={0}
                    value={editSrvPrice}
                    onChange={(e) => setEditSrvPrice(e.target.value)}
                    className={KALA_INPUT_CLASS}
                  />
                </div>
                <KalaSelect
                  id="edit-srv-dur"
                  label="Durasi"
                  required
                  value={editSrvDuration}
                  onChange={setEditSrvDuration}
                  options={[
                    { value: "60", label: "60 Menit", hint: "1 Slot" },
                    { value: "120", label: "120 Menit", hint: "2 Slot" },
                  ]}
                />
              </div>
              <KalaTogglePill
                checked={editSrvActive}
                onChange={setEditSrvActive}
                label="Layanan Aktif di Katalog"
              />
            </div>
            <button
              type="submit"
              disabled={savingService}
              className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-dashed border-[#dfdfdf] bg-transparent font-mono-tech text-xs font-semibold uppercase tracking-[0.08em] text-[#dfdfdf] transition-colors hover:border-[#EB0004] hover:bg-[#EB0004]/10 hover:text-white disabled:opacity-50"
            >
              <span>{savingService ? "Menyimpan..." : "Simpan Perubahan"}</span>
              <span className="text-[#EB0004] transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </button>
          </motion.form>
        </motion.div>
      )}
      {editingProduct && (
        <motion.div
          key="edit-product-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => setEditingProduct(null)}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-md"
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveProductEdit}
            className="my-auto w-full max-w-md border border-dashed border-[#767676] bg-black/95 p-6 sm:p-7 space-y-5"
          >
            <div className="flex items-start justify-between border-b border-dashed border-[#767676]/50 pb-4">
              <div>
                <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#EB0004]">
                  <span>Edit Produk</span>
                  <CornerRightDown className="h-3.5 w-3.5 translate-y-0.5" />
                </span>
                <h3 className="mt-1 font-display text-2xl font-bold text-[#dfdfdf] uppercase">
                  Perbarui Hair Care
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                aria-label="Tutup modal edit produk"
                className="flex h-9 w-9 items-center justify-center border border-dashed border-[#767676] text-[#767676] hover:border-[#EB0004] hover:text-[#dfdfdf]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <KalaFieldLabel htmlFor="edit-prd-name" label="Judul / Nama Produk" required />
                <KineticInput
                  id="edit-prd-name"
                  variant="circuit-pulse"
                  accent="mint"
                  maxExpectedLength={40}
                  type="text"
                  required
                  value={editPrdName}
                  onChange={(e) => setEditPrdName(e.target.value)}
                  className={KALA_INPUT_CLASS}
                />
              </div>
              <div>
                <KalaFieldLabel htmlFor="edit-prd-cat" label="Kategori" required />
                <KineticInput
                  id="edit-prd-cat"
                  variant="blueprint-ink"
                  accent="mint"
                  maxExpectedLength={20}
                  type="text"
                  required
                  value={editPrdCat}
                  onChange={(e) => setEditPrdCat(e.target.value)}
                  className={KALA_INPUT_CLASS}
                />
              </div>
              <div>
                <KalaFieldLabel htmlFor="edit-prd-desc" label="Deskripsi Produk" optional />
                <KineticTextarea
                  id="edit-prd-desc"
                  variant="crt-typewriter"
                  accent="mint"
                  maxExpectedLength={180}
                  rows={2}
                  value={editPrdDesc}
                  onChange={(e) => setEditPrdDesc(e.target.value)}
                  className={`${KALA_TEXTAREA_CLASS} pr-12`}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <KalaFieldLabel htmlFor="edit-prd-price" label="Harga (Rp)" required />
                  <KineticInput
                    id="edit-prd-price"
                    variant="scanner-sweep"
                    accent="mint"
                    maxExpectedLength={8}
                    type="number"
                    required
                    min={0}
                    value={editPrdPrice}
                    onChange={(e) => setEditPrdPrice(e.target.value)}
                    className={KALA_INPUT_CLASS}
                  />
                </div>
                <div>
                  <KalaFieldLabel htmlFor="edit-prd-stock" label="Stok" required />
                  <KineticInput
                    id="edit-prd-stock"
                    variant="waveform-equalizer"
                    accent="mint"
                    maxExpectedLength={5}
                    type="number"
                    required
                    min={0}
                    value={editPrdStock}
                    onChange={(e) => setEditPrdStock(e.target.value)}
                    className={`${KALA_INPUT_CLASS} pr-14`}
                  />
                </div>
              </div>
              <div>
                <KalaFieldLabel label="Ganti Foto Produk" optional />
                <label className="mt-1.5 flex min-h-[44px] cursor-pointer items-center justify-between gap-2 border border-dashed border-[#767676] px-3 font-mono-tech text-xs text-[#a3a3a3] hover:border-[#EB0004] hover:text-[#dfdfdf]">
                  <span className="truncate">
                    {editPrdImageFile ? editPrdImageFile.name : "Pilih file foto baru..."}
                  </span>
                  <span className="text-[#EB0004]">↗</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setEditPrdImageFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
              <KalaTogglePill
                checked={editPrdActive}
                onChange={setEditPrdActive}
                label="Produk Aktif di Etalase"
              />
            </div>
            <button
              type="submit"
              disabled={savingProduct}
              className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-dashed border-[#dfdfdf] bg-transparent font-mono-tech text-xs font-semibold uppercase tracking-[0.08em] text-[#dfdfdf] transition-colors hover:border-[#EB0004] hover:bg-[#EB0004]/10 hover:text-white disabled:opacity-50"
            >
              <span>{savingProduct ? "Menyimpan..." : "Simpan Perubahan"}</span>
              <span className="text-[#EB0004] transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </button>
          </motion.form>
        </motion.div>
      )}
      {editingGallery && (
        <motion.div
          key="edit-gallery-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => setEditingGallery(null)}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-md"
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveGalleryEdit}
            className="my-auto w-full max-w-lg border border-dashed border-[#767676] bg-black/95 p-6 sm:p-7 space-y-5"
          >
            <div className="flex items-start justify-between border-b border-dashed border-[#767676]/50 pb-4">
              <div>
                <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#EB0004]">
                  <span>Edit Galeri</span>
                  <CornerRightDown className="h-3.5 w-3.5 translate-y-0.5" />
                </span>
                <h3 className="mt-1 font-display text-2xl font-bold text-[#dfdfdf] uppercase">
                  Perbarui Item Gallery
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingGallery(null)}
                aria-label="Tutup modal edit gallery"
                className="flex h-9 w-9 items-center justify-center border border-dashed border-[#767676] text-[#767676] hover:border-[#EB0004] hover:text-[#dfdfdf]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <KalaFieldLabel htmlFor="edit-gal-title" label="Judul Gaya Potongan" required />
                <KineticInput
                  id="edit-gal-title"
                  variant="circuit-pulse"
                  accent="mint"
                  maxExpectedLength={40}
                  type="text"
                  required
                  value={editGalTitle}
                  onChange={(e) => setEditGalTitle(e.target.value)}
                  className={KALA_INPUT_CLASS}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <KalaSelect
                  id="edit-gal-cat"
                  label="Kategori"
                  required
                  value={editGalCat}
                  onChange={setEditGalCat}
                  options={[
                    "Skin Fade",
                    "Two-Block & Comma",
                    "Perm & Smoothing",
                    "Coloring",
                    "Studio",
                  ].map((c) => ({ value: c, label: c }))}
                />
                <KalaSelect
                  id="edit-gal-srv"
                  label="Layanan Terkait"
                  optional
                  value={editGalServiceId}
                  onChange={setEditGalServiceId}
                  options={[
                    { value: "", label: "Tidak ada" },
                    ...services.map((s) => ({
                      value: String(s.id),
                      label: s.name,
                    })),
                  ]}
                />
              </div>
              <div>
                <KalaFieldLabel htmlFor="edit-gal-notes" label="Catatan Gaya" optional />
                <KineticTextarea
                  id="edit-gal-notes"
                  variant="kala-needle"
                  accent="orange"
                  maxExpectedLength={140}
                  rows={2}
                  value={editGalNotes}
                  onChange={(e) => setEditGalNotes(e.target.value)}
                  className={KALA_TEXTAREA_CLASS}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <KalaFieldLabel label="Ganti Foto Utama" optional />
                  <label className="mt-1.5 flex min-h-[44px] cursor-pointer items-center justify-between gap-2 border border-dashed border-[#767676] px-3 font-mono-tech text-xs text-[#a3a3a3] hover:border-[#EB0004] hover:text-[#dfdfdf]">
                    <span className="truncate">
                      {editGalMainFile ? editGalMainFile.name : "Pilih JPG/PNG"}
                    </span>
                    <span className="text-[#EB0004]">↗</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png"
                      className="hidden"
                      onChange={(e) => setEditGalMainFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
                <div>
                  <KalaFieldLabel label="Ganti / Tambah Foto Before" optional />
                  <label className="mt-1.5 flex min-h-[44px] cursor-pointer items-center justify-between gap-2 border border-dashed border-[#767676] px-3 font-mono-tech text-xs text-[#a3a3a3] hover:border-[#EB0004] hover:text-[#dfdfdf]">
                    <span className="truncate">
                      {editGalBeforeFile ? editGalBeforeFile.name : "Pilih JPG/PNG"}
                    </span>
                    <span className="text-[#EB0004]">↗</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png"
                      className="hidden"
                      onChange={(e) => setEditGalBeforeFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-6 pt-1">
                <KalaTogglePill
                  checked={editGalFeatured}
                  onChange={setEditGalFeatured}
                  label="Unggulan 3D"
                />
                <KalaTogglePill
                  checked={editGalActive}
                  onChange={setEditGalActive}
                  label="Aktif di Web"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={savingGalleryEdit}
              className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-dashed border-[#00cf78] bg-[#00cf78]/10 font-mono-tech text-xs font-semibold uppercase tracking-[0.08em] text-[#00cf78] transition-colors hover:bg-[#00cf78] hover:text-[#0e1412] disabled:opacity-50"
            >
              <span>{savingGalleryEdit ? "Menyimpan..." : "Simpan Perubahan"}</span>
              <span className="transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </button>
          </motion.form>
        </motion.div>
      )}
      {editingFaq && (
        <motion.div
          key="edit-faq-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => setEditingFaq(null)}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-md"
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveFaqEdit}
            className="my-auto w-full max-w-lg border border-dashed border-[#767676] bg-black/95 p-6 sm:p-7 space-y-5"
          >
            <div className="flex items-start justify-between border-b border-dashed border-[#767676]/50 pb-4">
              <div>
                <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#EB0004]">
                  <span>Edit FAQ</span>
                  <CornerRightDown className="h-3.5 w-3.5 translate-y-0.5" />
                </span>
                <h3 className="mt-1 font-display text-2xl font-bold text-[#dfdfdf] uppercase">
                  Perbarui Item FAQ
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingFaq(null)}
                aria-label="Tutup modal edit FAQ"
                className="flex h-9 w-9 items-center justify-center border border-dashed border-[#767676] text-[#767676] hover:border-[#EB0004] hover:text-[#dfdfdf]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <KalaFieldLabel htmlFor="edit-faq-q" label="Pertanyaan" required />
                <KineticInput
                  id="edit-faq-q"
                  variant="brass-hatch"
                  accent="mint"
                  maxExpectedLength={100}
                  type="text"
                  required
                  minLength={5}
                  maxLength={255}
                  value={editFaqQuestion}
                  onChange={(e) => setEditFaqQuestion(e.target.value)}
                  className={KALA_INPUT_CLASS}
                />
              </div>
              <div>
                <KalaFieldLabel htmlFor="edit-faq-a" label="Jawaban Lengkap" required />
                <KineticTextarea
                  id="edit-faq-a"
                  variant="matrix-scramble"
                  accent="mint"
                  maxExpectedLength={240}
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={4}
                  value={editFaqAnswer}
                  onChange={(e) => setEditFaqAnswer(e.target.value)}
                  className={`${KALA_TEXTAREA_CLASS} pr-16`}
                />
              </div>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="w-36">
                  <KalaFieldLabel htmlFor="edit-faq-order" label="Urutan Tampil" optional />
                  <KineticInput
                    id="edit-faq-order"
                    variant="crt-typewriter"
                    accent="mint"
                    maxExpectedLength={3}
                    type="number"
                    min={0}
                    max={999}
                    value={editFaqOrder}
                    onChange={(e) => setEditFaqOrder(e.target.value)}
                    className={KALA_INPUT_CLASS}
                  />
                </div>
                <KalaTogglePill
                  checked={editFaqActive}
                  onChange={setEditFaqActive}
                  label="Tampilkan di Web"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={savingFaqEdit}
              className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-dashed border-[#00cf78] bg-[#00cf78]/10 font-mono-tech text-xs font-semibold uppercase tracking-[0.08em] text-[#00cf78] transition-colors hover:bg-[#00cf78] hover:text-[#0e1412] disabled:opacity-50"
            >
              <span>{savingFaqEdit ? "Menyimpan..." : "Simpan Perubahan"}</span>
              <span className="transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </button>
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
