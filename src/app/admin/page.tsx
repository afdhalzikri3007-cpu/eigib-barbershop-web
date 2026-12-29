"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { ArrowUpRight, Home, RefreshCw, Store, UserPlus } from "lucide-react";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AdminFaqsTab } from "@/components/admin/AdminFaqsTab";
import { AdminGalleryTab } from "@/components/admin/AdminGalleryTab";
import {
  CancelReservationModal,
  DeleteFaqModal,
  DeleteGalleryModal,
  DeleteTestimonialModal,
  EditFaqModal,
  EditGalleryModal,
  EditProductModal,
  EditServiceModal,
  NoShowReservationModal,
  ProofPreviewModal,
  RejectPaymentModal,
  WalkInModal,
} from "@/components/admin/AdminModals";
import { AdminProductsTab } from "@/components/admin/AdminProductsTab";
import { AdminReportsTab } from "@/components/admin/AdminReportsTab";
import { AdminReservationsTab } from "@/components/admin/AdminReservationsTab";
import { AdminServicesTab } from "@/components/admin/AdminServicesTab";
import { AdminSettingsTab } from "@/components/admin/AdminSettingsTab";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminTestimonialsTab } from "@/components/admin/AdminTestimonialsTab";
import type {
  AdminFaqItem,
  AdminGalleryItem,
  AdminProduct,
  AdminReportData,
  AdminReservation,
  AdminService,
  AdminSetting,
  AdminTab,
  AdminTestimonial,
} from "@/components/admin/admin.types";
import {
  AdminClickBurst,
  ParallaxExposureRuler,
  RevealBlock,
  ScrollHairline,
  ViewfinderCrosshairs,
} from "@/components/motion/MotionPrimitives";
import { getWibTodayDateStr } from "@/lib/datetime";

const TAB_TITLE_MAP: Record<AdminTab, string> = {
  reservations: "Antrean & Kasir",
  services: "Manajemen Layanan",
  products: "Produk Hair Care",
  gallery: "Manajemen Gallery & Before/After",
  testimonials: "Kurasi & Moderasi Testimoni",
  faqs: "Manajemen FAQ Studio",
  settings: "Pengaturan Toko & Blokir Slot",
  reports: "Laporan Omzet & Statistik",
};

function AdminDashboardContent() {
  const [tab, setTab] = useState<AdminTab>("reservations");
  const [reservations, setReservations] = useState<AdminReservation[]>([]);
  const [services, setServices] = useState<AdminService[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [galleryItems, setGalleryItems] = useState<AdminGalleryItem[]>([]);
  const [testimonials, setTestimonials] = useState<AdminTestimonial[]>([]);
  const [faqs, setFaqs] = useState<AdminFaqItem[]>([]);
  const [setting, setSetting] = useState<AdminSetting | null>(null);
  const [report, setReport] = useState<AdminReportData | null>(null);
  const [reportStartDate, setReportStartDate] = useState("");
  const [reportEndDate, setReportEndDate] = useState("");
  const [reportFiltering, setReportFiltering] = useState(false);
  const appliedReportRangeRef = useRef<{ startDate: string; endDate: string }>({
    startDate: "",
    endDate: "",
  });

  const [statusFilter, setStatusFilter] = useState("");
  const [proofModalUrl, setProofModalUrl] = useState<string | null>(null);
  const [walkInOpen, setWalkInOpen] = useState(false);

  const [editingService, setEditingService] = useState<AdminService | null>(null);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [editingGallery, setEditingGallery] = useState<AdminGalleryItem | null>(null);
  const [editingFaq, setEditingFaq] = useState<AdminFaqItem | null>(null);

  const [rejectTargetId, setRejectTargetId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("Bukti transfer tidak valid");
  const [submittingReject, setSubmittingReject] = useState(false);

  const [cancelTargetId, setCancelTargetId] = useState<number | null>(null);
  const [submittingCancel, setSubmittingCancel] = useState(false);

  const [noShowTargetId, setNoShowTargetId] = useState<number | null>(null);
  const [submittingNoShow, setSubmittingNoShow] = useState(false);

  const [deletingFaq, setDeletingFaq] = useState<AdminFaqItem | null>(null);
  const [submittingDeleteFaq, setSubmittingDeleteFaq] = useState(false);

  const [deletingTestimonial, setDeletingTestimonial] =
    useState<AdminTestimonial | null>(null);
  const [submittingDeleteTestimonial, setSubmittingDeleteTestimonial] =
    useState(false);

  const [deletingGallery, setDeletingGallery] =
    useState<AdminGalleryItem | null>(null);
  const [submittingDeleteGallery, setSubmittingDeleteGallery] = useState(false);

  const [announcementDraft, setAnnouncementDraft] = useState("");
  const [blockDate, setBlockDate] = useState("");
  const [bankNameDraft, setBankNameDraft] = useState("");
  const [bankAccountNumberDraft, setBankAccountNumberDraft] = useState("");
  const [bankAccountHolderDraft, setBankAccountHolderDraft] = useState("");

  const loadAll = useCallback(async () => {
    try {
      const [
        reservationsJson,
        servicesJson,
        productsJson,
        galleryJson,
        testimonialsJson,
        faqsJson,
        settingJson,
        reportJson,
      ] = await Promise.all([
        fetch(`/api/admin/reservations${statusFilter ? `?status=${statusFilter}` : ""}`, {
          cache: "no-store",
        }).then((r) => r.json()),
        fetch("/api/admin/services", { cache: "no-store" }).then((r) => r.json()),
        fetch("/api/admin/products", { cache: "no-store" }).then((r) => r.json()),
        fetch("/api/admin/gallery", { cache: "no-store" }).then((r) => r.json()),
        fetch("/api/admin/testimonials", { cache: "no-store" }).then((r) => r.json()),
        fetch("/api/admin/faqs", { cache: "no-store" }).then((r) => r.json()),
        fetch("/api/admin/shop-setting", { cache: "no-store" }).then((r) => r.json()),
        fetch(
          `/api/admin/reports${(() => {
            const params = new URLSearchParams();
            const { startDate, endDate } = appliedReportRangeRef.current;
            if (startDate) params.set("start_date", startDate);
            if (endDate) params.set("end_date", endDate);
            const qs = params.toString();
            return qs ? `?${qs}` : "";
          })()}`,
          { cache: "no-store" }
        ).then((r) => r.json()),
      ]);

      if (reservationsJson.success) setReservations(reservationsJson.data.reservations || []);
      if (servicesJson.success) setServices(servicesJson.data.services || []);
      if (productsJson.success) setProducts(productsJson.data.products || []);
      if (galleryJson.success) setGalleryItems(galleryJson.data.items || []);
      if (testimonialsJson.success) setTestimonials(testimonialsJson.data.items || []);
      if (faqsJson.success) setFaqs(faqsJson.data.items || []);
      if (settingJson.success) {
        const nextSetting: AdminSetting = settingJson.data.setting;
        setSetting(nextSetting);
        setAnnouncementDraft(nextSetting.announcement_message || "");
        setBankNameDraft(nextSetting.bank_name || "");
        setBankAccountNumberDraft(nextSetting.bank_account_number || "");
        setBankAccountHolderDraft(nextSetting.bank_account_holder || "");
      }
      if (reportJson.success) setReport(reportJson.data.report);
    } catch {
      toast.error("Gagal memuat data dashboard Owner.");
    }
  }, [statusFilter]);

  async function handleReportFilter(startVal: string, endVal: string) {
    appliedReportRangeRef.current = { startDate: startVal, endDate: endVal };
    setReportFiltering(true);
    try {
      const params = new URLSearchParams();
      if (startVal) params.set("start_date", startVal);
      if (endVal) params.set("end_date", endVal);
      const qs = params.toString();
      const res = await fetch(`/api/admin/reports${qs ? `?${qs}` : ""}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (json.success) {
        setReport(json.data.report);
      } else {
        toast.error(json?.error?.message || "Gagal memfilter laporan.");
      }
    } catch {
      toast.error("Gagal memfilter laporan.");
    } finally {
      setReportFiltering(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      const todayYmd = getWibTodayDateStr();
      setBlockDate((prev) => prev || todayYmd);
      void loadAll();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadAll]);

  async function toggleShopOpen() {
    if (!setting) return;
    const nextOpen = !setting.is_open;
    try {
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
    } catch {
      toast.error("Koneksi terputus saat mengubah status toko.");
    }
  }

  async function submitVerifyPayment(
    id: number,
    action: "APPROVE" | "REJECT",
    rejectionReason?: string
  ) {
    try {
      const res = await fetch(`/api/admin/reservations/${id}/verify-payment`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, rejection_reason: rejectionReason }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(
          action === "APPROVE"
            ? "Pembayaran disetujui!"
            : "Pembayaran ditolak. Pelanggan diminta mengunggah ulang bukti pembayaran."
        );
        loadAll();
        return true;
      }
      toast.error(json?.error?.message || "Gagal memverifikasi.");
      return false;
    } catch {
      toast.error("Koneksi terputus saat memverifikasi pembayaran.");
      return false;
    }
  }

  async function handleVerifyPayment(id: number, action: "APPROVE" | "REJECT") {
    if (action === "REJECT") {
      setRejectTargetId(id);
      setRejectReason("Bukti transfer tidak valid");
      return;
    }
    await submitVerifyPayment(id, "APPROVE");
  }

  async function handleConfirmReject(e: React.FormEvent) {
    e.preventDefault();
    if (!rejectTargetId) return;
    const trimmed = rejectReason.trim();
    if (trimmed.length < 3) {
      toast.error("Alasan penolakan minimal 3 karakter.");
      return;
    }
    setSubmittingReject(true);
    try {
      const ok = await submitVerifyPayment(rejectTargetId, "REJECT", trimmed);
      if (ok) {
        setRejectTargetId(null);
      }
    } finally {
      setSubmittingReject(false);
    }
  }

  async function handleCompleteReservation(id: number) {
    try {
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
    } catch {
      toast.error("Koneksi terputus saat menyelesaikan order.");
    }
  }

  async function handleConfirmCancel() {
    if (!cancelTargetId) return;
    setSubmittingCancel(true);
    try {
      const res = await fetch(`/api/admin/reservations/${cancelTargetId}/cancel`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "Dibatalkan oleh Owner dari Dashboard" }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Reservasi dibatalkan.");
        setCancelTargetId(null);
        loadAll();
      } else {
        toast.error(json?.error?.message || "Gagal membatalkan.");
      }
    } catch {
      toast.error("Koneksi terputus saat membatalkan reservasi.");
    } finally {
      setSubmittingCancel(false);
    }
  }

  async function handleConfirmNoShow() {
    if (!noShowTargetId) return;
    setSubmittingNoShow(true);
    try {
      const res = await fetch(`/api/admin/reservations/${noShowTargetId}/no-show`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Reservasi ditandai No-Show. Stok produk (jika ada) dikembalikan.");
        setNoShowTargetId(null);
        loadAll();
      } else {
        toast.error(json?.error?.message || "Gagal menandai No-Show.");
      }
    } catch {
      toast.error("Koneksi terputus saat menandai No-Show.");
    } finally {
      setSubmittingNoShow(false);
    }
  }

  async function handleConfirmDeleteFaq() {
    if (!deletingFaq) return;
    setSubmittingDeleteFaq(true);
    try {
      const res = await fetch(`/api/admin/faqs/${deletingFaq.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success("FAQ dihapus.");
        setDeletingFaq(null);
        loadAll();
      } else {
        toast.error(json?.error?.message || "Gagal menghapus FAQ.");
      }
    } catch {
      toast.error("Koneksi terputus saat menghapus FAQ.");
    } finally {
      setSubmittingDeleteFaq(false);
    }
  }

  async function handleConfirmDeleteTestimonial() {
    if (!deletingTestimonial) return;
    setSubmittingDeleteTestimonial(true);
    try {
      const res = await fetch(`/api/admin/testimonials/${deletingTestimonial.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success("Testimoni dihapus.");
        setDeletingTestimonial(null);
        loadAll();
      } else {
        toast.error(json?.error?.message || "Gagal menghapus testimoni.");
      }
    } catch {
      toast.error("Koneksi terputus saat menghapus testimoni.");
    } finally {
      setSubmittingDeleteTestimonial(false);
    }
  }

  async function handleConfirmDeleteGallery() {
    if (!deletingGallery) return;
    setSubmittingDeleteGallery(true);
    try {
      const res = await fetch(`/api/admin/gallery/${deletingGallery.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success("Item gallery dihapus.");
        setDeletingGallery(null);
        loadAll();
      } else {
        toast.error(json?.error?.message || "Gagal menghapus item gallery.");
      }
    } catch {
      toast.error("Koneksi terputus saat menghapus item gallery.");
    } finally {
      setSubmittingDeleteGallery(false);
    }
  }

  const pendingCount = reservations.filter((r) => r.status === "PENDING").length;
  const pendingTestimonialsCount = testimonials.filter((t) => !t.is_approved).length;
  const defaultWalkInServiceId = services[0]?.id ?? 0;
  const defaultWalkInDate = blockDate || getWibTodayDateStr();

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
          <RevealBlock className="group/hdr relative mb-6 flex flex-col justify-between gap-4 overflow-hidden border border-[#00cf78]/25 bg-[#0d1210] p-5 sm:flex-row sm:items-center sm:p-6">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] -translate-x-full bg-gradient-to-r from-transparent via-[#00cf78] to-transparent opacity-0 transition-all duration-700 group-hover/hdr:translate-x-full group-hover/hdr:opacity-100"
            />
            <ViewfinderCrosshairs />
            <div>
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#00cf78]">
                [ PANEL OWNER · KHIBRAN HAWARI ]
              </span>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#f4f3e8] uppercase">
                {TAB_TITLE_MAP[tab]}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <motion.button
                type="button"
                whileHover={{ y: -1, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                onClick={toggleShopOpen}
                className={`group/btn relative inline-flex min-h-[44px] items-center gap-2 overflow-hidden px-4 py-2 font-mono-tech text-xs font-semibold uppercase transition-colors press-tactile ${
                  setting?.is_open
                    ? "border border-[#00cf78] bg-[#00cf78]/15 text-[#00cf78] hover:bg-[#00cf78] hover:text-[#091510]"
                    : "border border-[#ea301f] bg-[#ea301f] text-[#f4f3e8] hover:bg-[#d12617]"
                }`}
              >
                <Store className="h-4 w-4 transition-transform duration-200 group-hover/btn:scale-110" />
                <span>{setting?.is_open ? "Status: BUKA" : "Status: TUTUP"}</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -1, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setWalkInOpen(true)}
                className="group/btn relative inline-flex min-h-[44px] items-center gap-2 overflow-hidden bg-[#c9f2d8] px-4 py-2 font-mono-tech text-xs font-semibold uppercase text-[#091510] transition-colors hover:bg-[#00cf78] press-tactile"
              >
                <UserPlus className="h-4 w-4 transition-transform duration-200 group-hover/btn:scale-110" />
                <span>+ Walk-In</span>
              </motion.button>

              <Link
                href="/"
                className="group inline-flex min-h-[44px] items-center gap-2 border border-dashed border-[#00cf78]/40 bg-[#090b0a] px-4 py-2 font-mono-tech text-xs font-semibold uppercase text-[#b8c0ba] transition-all hover:border-[#00cf78] hover:text-[#00cf78] press-tactile"
              >
                <Home className="h-3.5 w-3.5" />
                <span>Halaman Awal</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>

              <motion.button
                type="button"
                whileHover={{ rotate: 90 }}
                whileTap={{ scale: 0.92 }}
                transition={{ duration: 0.25 }}
                onClick={loadAll}
                aria-label="Muat ulang data"
                className="flex h-11 w-11 items-center justify-center border border-[#00cf78]/30 bg-[#090b0a] text-[#f4f3e8] transition-colors hover:border-[#00cf78] hover:text-[#00cf78] press-tactile"
              >
                <RefreshCw className="h-4 w-4" />
              </motion.button>
            </div>
          </RevealBlock>
          <ScrollHairline className="mb-6" color="bg-[#00cf78]/20" />

          <AnimatePresence mode="wait">
            {tab === "reservations" && (
              <AdminReservationsTab
                reservations={reservations}
                statusFilter={statusFilter}
                onChangeStatusFilter={setStatusFilter}
                onVerifyPayment={handleVerifyPayment}
                onComplete={handleCompleteReservation}
                onNoShow={setNoShowTargetId}
                onCancel={setCancelTargetId}
                onPreviewProof={setProofModalUrl}
              />
            )}

            {tab === "services" && (
              <AdminServicesTab
                services={services}
                onRefresh={loadAll}
                onEditService={setEditingService}
              />
            )}

            {tab === "products" && (
              <AdminProductsTab
                products={products}
                onRefresh={loadAll}
                onEditProduct={setEditingProduct}
              />
            )}

            {tab === "settings" && setting && (
              <AdminSettingsTab
                setting={setting}
                announcementDraft={announcementDraft}
                onChangeAnnouncementDraft={setAnnouncementDraft}
                blockDate={blockDate}
                onChangeBlockDate={setBlockDate}
                bankNameDraft={bankNameDraft}
                onChangeBankNameDraft={setBankNameDraft}
                bankAccountNumberDraft={bankAccountNumberDraft}
                onChangeBankAccountNumberDraft={setBankAccountNumberDraft}
                bankAccountHolderDraft={bankAccountHolderDraft}
                onChangeBankAccountHolderDraft={setBankAccountHolderDraft}
                onSettingUpdated={setSetting}
                onRefresh={loadAll}
              />
            )}

            {tab === "gallery" && (
              <AdminGalleryTab
                galleryItems={galleryItems}
                services={services}
                onRefresh={loadAll}
                onEditGallery={setEditingGallery}
                onDeleteGallery={setDeletingGallery}
              />
            )}

            {tab === "testimonials" && (
              <AdminTestimonialsTab
                testimonials={testimonials}
                pendingTestimonialsCount={pendingTestimonialsCount}
                onRefresh={loadAll}
                onDeleteTestimonial={setDeletingTestimonial}
              />
            )}

            {tab === "faqs" && (
              <AdminFaqsTab
                faqs={faqs}
                onRefresh={loadAll}
                onEditFaq={setEditingFaq}
                onDeleteFaq={setDeletingFaq}
              />
            )}

            {tab === "reports" && report && (
              <AdminReportsTab
                report={report}
                startDate={reportStartDate}
                endDate={reportEndDate}
                onStartDateChange={setReportStartDate}
                onEndDateChange={setReportEndDate}
                onApplyFilter={() => void handleReportFilter(reportStartDate, reportEndDate)}
                onResetFilter={() => {
                  setReportStartDate("");
                  setReportEndDate("");
                  void handleReportFilter("", "");
                }}
                filtering={reportFiltering}
              />
            )}
          </AnimatePresence>

          <ProofPreviewModal
            proofModalUrl={proofModalUrl}
            onClose={() => setProofModalUrl(null)}
          />

          <WalkInModal
            open={walkInOpen}
            services={services}
            products={products}
            defaultDate={defaultWalkInDate}
            defaultServiceId={defaultWalkInServiceId}
            onClose={() => setWalkInOpen(false)}
            onSuccess={loadAll}
          />

          <EditServiceModal
            service={editingService}
            onClose={() => setEditingService(null)}
            onSuccess={loadAll}
          />

          <EditProductModal
            product={editingProduct}
            onClose={() => setEditingProduct(null)}
            onSuccess={loadAll}
          />

          <EditGalleryModal
            item={editingGallery}
            services={services}
            onClose={() => setEditingGallery(null)}
            onSuccess={loadAll}
          />

          <EditFaqModal
            item={editingFaq}
            onClose={() => setEditingFaq(null)}
            onSuccess={loadAll}
          />

          <RejectPaymentModal
            targetId={rejectTargetId}
            rejectReason={rejectReason}
            submitting={submittingReject}
            onChangeReason={setRejectReason}
            onClose={() => setRejectTargetId(null)}
            onSubmit={handleConfirmReject}
          />

          <CancelReservationModal
            targetId={cancelTargetId}
            submitting={submittingCancel}
            onClose={() => setCancelTargetId(null)}
            onConfirm={handleConfirmCancel}
          />

          <NoShowReservationModal
            targetId={noShowTargetId}
            submitting={submittingNoShow}
            onClose={() => setNoShowTargetId(null)}
            onConfirm={handleConfirmNoShow}
          />

          <DeleteFaqModal
            item={deletingFaq}
            submitting={submittingDeleteFaq}
            onClose={() => setDeletingFaq(null)}
            onConfirm={handleConfirmDeleteFaq}
          />

          <DeleteTestimonialModal
            item={deletingTestimonial}
            submitting={submittingDeleteTestimonial}
            onClose={() => setDeletingTestimonial(null)}
            onConfirm={handleConfirmDeleteTestimonial}
          />

          <DeleteGalleryModal
            item={deletingGallery}
            submitting={submittingDeleteGallery}
            onClose={() => setDeletingGallery(null)}
            onConfirm={handleConfirmDeleteGallery}
          />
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
