"use client";

import { AnimatePresence, motion } from "motion/react";
import { Ban, CornerRightDown, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { RejectReasonKineticTextarea } from "@/components/admin/RejectReasonTextarea";
import { ViewfinderCrosshairs } from "@/components/motion/MotionPrimitives";
import { KineticInput, KineticTextarea } from "@/components/ui/KineticTypingField";
import {
  KalaFieldLabel,
  KalaSelect,
  KalaTogglePill,
} from "@/components/ui/SelectField";
import { formatRupiah } from "@/lib/format";
import {
  KALA_INPUT_CLASS,
  KALA_TEXTAREA_CLASS,
  type AdminFaqItem,
  type AdminGalleryItem,
  type AdminProduct,
  type AdminService,
  type AdminSlotOption,
} from "./admin.types";

const REJECT_PRESET_REASONS = [
  "Bukti transfer tidak valid",
  "Nominal tidak sesuai",
  "Foto buram / tidak terbaca",
  "Rekening tujuan salah",
] as const;

const GALLERY_CATEGORY_OPTIONS = [
  "Skin Fade",
  "Two-Block & Comma",
  "Perm & Smoothing",
  "Coloring",
  "Studio",
] as const;

/* -------------------------------------------------------------------------- */
/*  Proof Image Preview Modal                                                 */
/* -------------------------------------------------------------------------- */

export function ProofPreviewModal({
  proofModalUrl,
  onClose,
}: {
  proofModalUrl: string | null;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {proofModalUrl && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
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
  );
}

/* -------------------------------------------------------------------------- */
/*  Walk-In Reservation Modal                                                 */
/* -------------------------------------------------------------------------- */

export function WalkInModal({
  open,
  services,
  defaultDate,
  defaultServiceId,
  onClose,
  onSuccess,
}: {
  open: boolean;
  services: AdminService[];
  defaultDate: string;
  defaultServiceId: number;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [walkInName, setWalkInName] = useState("");
  const [walkInPhone, setWalkInPhone] = useState("");
  const [walkInServiceId, setWalkInServiceId] = useState(defaultServiceId);
  const [walkInDate, setWalkInDate] = useState(defaultDate);
  const [walkInSlot, setWalkInSlot] = useState("10:00");
  const [walkInSlots, setWalkInSlots] = useState<AdminSlotOption[]>([]);
  const [walkInSlotsLoading, setWalkInSlotsLoading] = useState(false);

  const effectiveServiceId = walkInServiceId || defaultServiceId;
  const effectiveDate = walkInDate || defaultDate;

  useEffect(() => {
    if (!open || !effectiveDate || !effectiveServiceId) return;
    let cancelled = false;
    fetch(
      `/api/slots?date=${encodeURIComponent(effectiveDate)}&serviceId=${encodeURIComponent(
        String(effectiveServiceId)
      )}`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        const rawSlots = data?.data?.slots ?? data?.slots;
        const list: AdminSlotOption[] = Array.isArray(rawSlots) ? rawSlots : [];
        setWalkInSlots(list);
        setWalkInSlot((prevSlot) => {
          const stillAvailable = list.some((s) => s.time_slot === prevSlot && s.available);
          if (stillAvailable) return prevSlot;
          const firstOpen = list.find((s) => s.available);
          return firstOpen ? firstOpen.time_slot : "";
        });
      })
      .catch(() => {
        if (!cancelled) setWalkInSlots([]);
      })
      .finally(() => {
        if (!cancelled) setWalkInSlotsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, effectiveDate, effectiveServiceId]);

  async function handleWalkInSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/reservations/walk-in", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer_name: walkInName,
        customer_phone: walkInPhone || "-",
        service_id: effectiveServiceId,
        booking_date: effectiveDate,
        time_slot: walkInSlot,
        products: [],
      }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success(`Walk-in ${json.data.reservation.booking_code} berhasil dicatat!`);
      setWalkInName("");
      setWalkInPhone("");
      onClose();
      onSuccess();
    } else {
      toast.error(json?.error?.message || "Slot bentrok atau gagal mencatat walk-in.");
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="walkin-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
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
                onClick={onClose}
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
                value={walkInName}
                onChange={(e) => setWalkInName(e.target.value)}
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
                value={walkInPhone}
                onChange={(e) => setWalkInPhone(e.target.value)}
                className={`${KALA_INPUT_CLASS} pr-14`}
              />
            </div>

            <KalaSelect
              id="wi-service"
              label="Pilih Layanan"
              required
              value={String(effectiveServiceId)}
              onChange={(val) => setWalkInServiceId(Number(val))}
              options={services
                .filter((service) => service.is_active)
                .map((service) => ({
                  value: String(service.id),
                  label: service.name,
                  hint: formatRupiah(service.price),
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
                  value={effectiveDate}
                  onChange={(e) => setWalkInDate(e.target.value)}
                  className={`${KALA_INPUT_CLASS} [color-scheme:dark]`}
                />
              </div>
              <KalaSelect
                id="wi-slot"
                label={walkInSlotsLoading ? "Jam Slot (Memuat...)" : "Jam Slot (Sinkron Real-Time)"}
                required
                value={walkInSlot}
                onChange={setWalkInSlot}
                options={
                  walkInSlotsLoading
                    ? [{ value: walkInSlot || "10:00", label: "Memuat slot tersedia..." }]
                    : walkInSlots.filter((s) => s.available).length > 0
                    ? walkInSlots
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
    </AnimatePresence>
  );
}

/* -------------------------------------------------------------------------- */
/*  Edit Service Modal                                                        */
/* -------------------------------------------------------------------------- */

export function EditServiceModal({
  service,
  onClose,
  onSuccess,
}: {
  service: AdminService | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  return (
    <AnimatePresence>
      {service && (
        <EditServiceModalContent
          key={`edit-service-${service.id}`}
          service={service}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </AnimatePresence>
  );
}

function EditServiceModalContent({
  service,
  onClose,
  onSuccess,
}: {
  service: AdminService;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [name, setName] = useState(service.name);
  const [description, setDescription] = useState(service.description ?? "");
  const [price, setPrice] = useState(String(service.price));
  const [durationMinutes, setDurationMinutes] = useState(
    String(service.duration_minutes)
  );
  const [isActive, setIsActive] = useState(service.is_active);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/services/${service.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          price: Number(price),
          duration_minutes: Number(durationMinutes),
          is_active: isActive,
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Layanan berhasil diperbarui.");
        onClose();
        onSuccess();
      } else {
        toast.error(json?.error?.message || "Gagal memperbarui layanan.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <motion.div
      key="edit-service-modal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-md"
    >
      <motion.form
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: "spring", stiffness: 360, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSave}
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
            onClick={onClose}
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
              value={name}
              onChange={(e) => setName(e.target.value)}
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
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={KALA_INPUT_CLASS}
              />
            </div>
            <KalaSelect
              id="edit-srv-dur"
              label="Durasi"
              required
              value={durationMinutes}
              onChange={setDurationMinutes}
              options={[
                { value: "60", label: "60 Menit", hint: "1 Slot" },
                { value: "120", label: "120 Menit", hint: "2 Slot" },
              ]}
            />
          </div>
          <KalaTogglePill
            checked={isActive}
            onChange={setIsActive}
            label="Layanan Aktif di Katalog"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-dashed border-[#dfdfdf] bg-transparent font-mono-tech text-xs font-semibold uppercase tracking-[0.08em] text-[#dfdfdf] transition-colors hover:border-[#EB0004] hover:bg-[#EB0004]/10 hover:text-white disabled:opacity-50"
        >
          <span>{saving ? "Menyimpan..." : "Simpan Perubahan"}</span>
          <span className="text-[#EB0004] transition-transform duration-200 group-hover:translate-x-1">
            →
          </span>
        </button>
      </motion.form>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Edit Product Modal                                                        */
/* -------------------------------------------------------------------------- */

export function EditProductModal({
  product,
  onClose,
  onSuccess,
}: {
  product: AdminProduct | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  return (
    <AnimatePresence>
      {product && (
        <EditProductModalContent
          key={`edit-product-${product.id}`}
          product={product}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </AnimatePresence>
  );
}

function EditProductModalContent({
  product,
  onClose,
  onSuccess,
}: {
  product: AdminProduct;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [name, setName] = useState(product.name);
  const [category, setCategory] = useState(product.category);
  const [description, setDescription] = useState(product.description ?? "");
  const [price, setPrice] = useState(String(product.price));
  const [stock, setStock] = useState(String(product.stock));
  const [isActive, setIsActive] = useState(product.is_active);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          category: category.trim(),
          description: description.trim() || null,
          price: Number(price),
          stock: Number(stock),
          is_active: isActive,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json?.error?.message || "Gagal memperbarui produk.");
        return;
      }

      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);
        const imgRes = await fetch(`/api/admin/products/${product.id}/image`, {
          method: "POST",
          body: formData,
        });
        const imgJson = await imgRes.json();
        if (!imgJson.success) {
          toast.error(imgJson?.error?.message || "Produk tersimpan, tetapi gagal unggah foto.");
          onClose();
          onSuccess();
          return;
        }
      }

      toast.success("Produk berhasil diperbarui.");
      onClose();
      onSuccess();
    } finally {
      setSaving(false);
    }
  }

  return (
    <motion.div
      key="edit-product-modal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-md"
    >
      <motion.form
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: "spring", stiffness: 360, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSave}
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
            onClick={onClose}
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
              value={name}
              onChange={(e) => setName(e.target.value)}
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
              value={category}
              onChange={(e) => setCategory(e.target.value)}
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
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
                value={price}
                onChange={(e) => setPrice(e.target.value)}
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
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className={`${KALA_INPUT_CLASS} pr-14`}
              />
            </div>
          </div>
          <div>
            <KalaFieldLabel label="Ganti Foto Produk" optional />
            <label className="mt-1.5 flex min-h-[44px] cursor-pointer items-center justify-between gap-2 border border-dashed border-[#767676] px-3 font-mono-tech text-xs text-[#a3a3a3] hover:border-[#EB0004] hover:text-[#dfdfdf]">
              <span className="truncate">
                {imageFile ? imageFile.name : "Pilih file foto baru..."}
              </span>
              <span className="text-[#EB0004]">↗</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>
          <KalaTogglePill
            checked={isActive}
            onChange={setIsActive}
            label="Produk Aktif di Etalase"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-dashed border-[#dfdfdf] bg-transparent font-mono-tech text-xs font-semibold uppercase tracking-[0.08em] text-[#dfdfdf] transition-colors hover:border-[#EB0004] hover:bg-[#EB0004]/10 hover:text-white disabled:opacity-50"
        >
          <span>{saving ? "Menyimpan..." : "Simpan Perubahan"}</span>
          <span className="text-[#EB0004] transition-transform duration-200 group-hover:translate-x-1">
            →
          </span>
        </button>
      </motion.form>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Edit Gallery Modal                                                        */
/* -------------------------------------------------------------------------- */

export function EditGalleryModal({
  item,
  services,
  onClose,
  onSuccess,
}: {
  item: AdminGalleryItem | null;
  services: AdminService[];
  onClose: () => void;
  onSuccess: () => void;
}) {
  return (
    <AnimatePresence>
      {item && (
        <EditGalleryModalContent
          key={`edit-gallery-${item.id}`}
          item={item}
          services={services}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </AnimatePresence>
  );
}

function EditGalleryModalContent({
  item,
  services,
  onClose,
  onSuccess,
}: {
  item: AdminGalleryItem;
  services: AdminService[];
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [title, setTitle] = useState(item.title);
  const [category, setCategory] = useState(item.category);
  const [styleNotes, setStyleNotes] = useState(item.style_notes ?? "");
  const [serviceId, setServiceId] = useState(
    item.service_id ? String(item.service_id) : ""
  );
  const [isFeatured, setIsFeatured] = useState(item.is_featured);
  const [isActive, setIsActive] = useState(item.is_active);
  const [mainFile, setMainFile] = useState<File | null>(null);
  const [beforeFile, setBeforeFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/gallery/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          category,
          style_notes: styleNotes.trim() || null,
          service_id: serviceId ? Number(serviceId) : null,
          is_featured: isFeatured,
          is_active: isActive,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json?.error?.message || "Gagal memperbarui gallery.");
        return;
      }

      if (mainFile) {
        const formData = new FormData();
        formData.append("file", mainFile);
        await fetch(`/api/admin/gallery/${item.id}/image`, {
          method: "POST",
          body: formData,
        });
      }
      if (beforeFile) {
        const formData = new FormData();
        formData.append("file", beforeFile);
        await fetch(`/api/admin/gallery/${item.id}/image?kind=before`, {
          method: "POST",
          body: formData,
        });
      }

      toast.success("Item gallery diperbarui.");
      onClose();
      onSuccess();
    } finally {
      setSaving(false);
    }
  }

  return (
    <motion.div
      key="edit-gallery-modal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-md"
    >
      <motion.form
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: "spring", stiffness: 360, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSave}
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
            onClick={onClose}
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
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={KALA_INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <KalaSelect
              id="edit-gal-cat"
              label="Kategori"
              required
              value={category}
              onChange={setCategory}
              options={GALLERY_CATEGORY_OPTIONS.map((c) => ({ value: c, label: c }))}
            />
            <KalaSelect
              id="edit-gal-srv"
              label="Layanan Terkait"
              optional
              value={serviceId}
              onChange={setServiceId}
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
              value={styleNotes}
              onChange={(e) => setStyleNotes(e.target.value)}
              className={KALA_TEXTAREA_CLASS}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <KalaFieldLabel label="Ganti Foto Utama" optional />
              <label className="mt-1.5 flex min-h-[44px] cursor-pointer items-center justify-between gap-2 border border-dashed border-[#767676] px-3 font-mono-tech text-xs text-[#a3a3a3] hover:border-[#EB0004] hover:text-[#dfdfdf]">
                <span className="truncate">
                  {mainFile ? mainFile.name : "Pilih JPG/PNG"}
                </span>
                <span className="text-[#EB0004]">↗</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  className="hidden"
                  onChange={(e) => setMainFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
            <div>
              <KalaFieldLabel label="Ganti / Tambah Foto Before" optional />
              <label className="mt-1.5 flex min-h-[44px] cursor-pointer items-center justify-between gap-2 border border-dashed border-[#767676] px-3 font-mono-tech text-xs text-[#a3a3a3] hover:border-[#EB0004] hover:text-[#dfdfdf]">
                <span className="truncate">
                  {beforeFile ? beforeFile.name : "Pilih JPG/PNG"}
                </span>
                <span className="text-[#EB0004]">↗</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  className="hidden"
                  onChange={(e) => setBeforeFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-6 pt-1">
            <KalaTogglePill
              checked={isFeatured}
              onChange={setIsFeatured}
              label="Unggulan 3D"
            />
            <KalaTogglePill
              checked={isActive}
              onChange={setIsActive}
              label="Aktif di Web"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-dashed border-[#00cf78] bg-[#00cf78]/10 font-mono-tech text-xs font-semibold uppercase tracking-[0.08em] text-[#00cf78] transition-colors hover:bg-[#00cf78] hover:text-[#0e1412] disabled:opacity-50"
        >
          <span>{saving ? "Menyimpan..." : "Simpan Perubahan"}</span>
          <span className="transition-transform duration-200 group-hover:translate-x-1">
            →
          </span>
        </button>
      </motion.form>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Edit FAQ Modal                                                            */
/* -------------------------------------------------------------------------- */

export function EditFaqModal({
  item,
  onClose,
  onSuccess,
}: {
  item: AdminFaqItem | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  return (
    <AnimatePresence>
      {item && (
        <EditFaqModalContent
          key={`edit-faq-${item.id}`}
          item={item}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </AnimatePresence>
  );
}

function EditFaqModalContent({
  item,
  onClose,
  onSuccess,
}: {
  item: AdminFaqItem;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [question, setQuestion] = useState(item.question);
  const [answer, setAnswer] = useState(item.answer);
  const [sortOrder, setSortOrder] = useState(String(item.sort_order));
  const [isActive, setIsActive] = useState(item.is_active);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/faqs/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: question.trim(),
          answer: answer.trim(),
          sort_order: Number(sortOrder) || 0,
          is_active: isActive,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message || "Gagal memperbarui FAQ.");
        return;
      }
      toast.success("FAQ diperbarui.");
      onClose();
      onSuccess();
    } finally {
      setSaving(false);
    }
  }

  return (
    <motion.div
      key="edit-faq-modal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-md"
    >
      <motion.form
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: "spring", stiffness: 360, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSave}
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
            onClick={onClose}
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
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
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
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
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
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className={KALA_INPUT_CLASS}
              />
            </div>
            <KalaTogglePill
              checked={isActive}
              onChange={setIsActive}
              label="Tampilkan di Web"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-dashed border-[#00cf78] bg-[#00cf78]/10 font-mono-tech text-xs font-semibold uppercase tracking-[0.08em] text-[#00cf78] transition-colors hover:bg-[#00cf78] hover:text-[#0e1412] disabled:opacity-50"
        >
          <span>{saving ? "Menyimpan..." : "Simpan Perubahan"}</span>
          <span className="transition-transform duration-200 group-hover:translate-x-1">
            →
          </span>
        </button>
      </motion.form>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Reject Payment Modal                                                      */
/* -------------------------------------------------------------------------- */

export function RejectPaymentModal({
  targetId,
  rejectReason,
  submitting,
  onChangeReason,
  onClose,
  onSubmit,
}: {
  targetId: number | null;
  rejectReason: string;
  submitting: boolean;
  onChangeReason: (reason: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <AnimatePresence>
      {targetId !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => !submitting && onClose()}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={onSubmit}
            className="relative w-full max-w-xl overflow-hidden border border-[#ea301f]/45 bg-[#0b0a0c] p-7 shadow-[0_24px_64px_-12px_rgba(234,48,31,0.3)] sm:p-8"
          >
            {/* AUTO-RUNNING PERIMETER LASER BEAMS (Bergerak sendiri di tepi modal) */}
            <motion.span
              aria-hidden="true"
              animate={{ x: ["-100%", "220%"] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="pointer-events-none absolute top-0 left-0 h-[2px] w-2/5 bg-gradient-to-r from-transparent via-[#ea301f] to-[#ff8b80]"
            />
            <motion.span
              aria-hidden="true"
              animate={{ y: ["-100%", "220%"] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear", delay: 0.75 }}
              className="pointer-events-none absolute top-0 right-0 h-2/5 w-[2px] bg-gradient-to-b from-transparent via-[#ea301f] to-[#ff8b80]"
            />
            <motion.span
              aria-hidden="true"
              animate={{ x: ["220%", "-100%"] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear", delay: 1.5 }}
              className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-2/5 bg-gradient-to-r from-[#ff8b80] via-[#ea301f] to-transparent"
            />
            <motion.span
              aria-hidden="true"
              animate={{ y: ["220%", "-100%"] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear", delay: 2.25 }}
              className="pointer-events-none absolute top-0 left-0 h-2/5 w-[2px] bg-gradient-to-b from-[#ff8b80] via-[#ea301f] to-transparent"
            />
            {/* 4 Corner Brackets */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 h-3.5 w-3.5 border-t-2 border-l-2 border-[#ea301f]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 h-3.5 w-3.5 border-t-2 border-r-2 border-[#ea301f]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 h-3.5 w-3.5 border-b-2 border-l-2 border-[#ea301f]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-0 h-3.5 w-3.5 border-b-2 border-r-2 border-[#ea301f]"
            />

            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#ea301f]">
                  Verifikasi Pembayaran
                </span>
                <h3 className="mt-1.5 font-display text-xl font-bold uppercase text-[#ffffe3]">
                  Tolak Bukti Transfer
                </h3>
              </div>
              <motion.button
                type="button"
                disabled={submitting}
                whileHover={{ rotate: 90, scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: "spring", stiffness: 360, damping: 20 }}
                onClick={onClose}
                aria-label="Tutup modal"
                className="inline-flex h-9 w-9 items-center justify-center border border-[#ffffe3]/20 text-[#9c9991] transition-colors hover:border-[#ea301f] hover:bg-[#ea301f]/15 hover:text-[#ffffe3]"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </div>

            <p className="mb-4 font-mono-tech text-xs leading-relaxed text-[#9c9991]">
              Pilih atau tulis alasan penolakan. Pelanggan akan diminta mengunggah ulang bukti pembayaran dalam 15 menit.
            </p>

            <div className="mb-5 flex flex-wrap gap-2">
              {REJECT_PRESET_REASONS.map((preset) => {
                const selected = rejectReason === preset;
                return (
                  <motion.button
                    key={preset}
                    type="button"
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 420, damping: 24 }}
                    onClick={() => onChangeReason(preset)}
                    className={`group relative overflow-hidden border px-3 py-1.5 font-mono-tech text-xs transition-colors ${
                      selected
                        ? "border-[#ea301f] bg-[#ea301f]/20 text-[#ffffe3] shadow-[0_0_14px_rgba(234,48,31,0.28)]"
                        : "border-[#ffffe3]/15 bg-[#111111] text-[#9c9991] hover:border-[#ea301f]/60 hover:text-[#ffffe3]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -translate-x-full bg-[#ea301f]/15 transition-transform duration-300 ease-out group-hover:translate-x-0"
                    />
                    <span className="relative z-10 flex items-center gap-1.5">
                      {selected && <span className="h-1.5 w-1.5 rounded-full bg-[#ea301f]" />}
                      {preset}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            <div className="mb-6">
              <label className="mb-1.5 block font-mono-tech text-xs uppercase tracking-wider text-[#d4d4d4]">
                Alasan Penolakan *
              </label>
              <RejectReasonKineticTextarea
                value={rejectReason}
                onChange={onChangeReason}
                placeholder="Tulis alasan penolakan..."
                className={`${KALA_INPUT_CLASS} min-h-[104px] py-3 text-sm`}
              />
            </div>

            <div className="flex items-center justify-end gap-3">
              <motion.button
                type="button"
                disabled={submitting}
                whileHover={{ y: -1.5, scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                onClick={onClose}
                className="group relative min-h-[46px] overflow-hidden border border-[#ffffe3]/25 px-5 font-mono-tech text-xs uppercase text-[#d4d4d4] transition-colors hover:border-[#ffffe3]/70 hover:text-[#ffffe3] disabled:opacity-50"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-[#ffffe3]/10 transition-transform duration-300 ease-out group-hover:translate-x-0"
                />
                <span className="relative z-10">Batal</span>
              </motion.button>
              <motion.button
                type="submit"
                disabled={submitting || rejectReason.trim().length < 3}
                whileHover={{ y: -1.5, scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                className="group relative min-h-[46px] overflow-hidden border border-[#ea301f] bg-[#ea301f] px-6 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#ffffe3] transition-shadow hover:shadow-[0_0_24px_rgba(234,48,31,0.55)] disabled:opacity-50"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-500 ease-out group-hover:translate-x-full"
                />
                <span className="relative z-10">
                  {submitting ? "Memproses..." : "Tolak & Minta Upload Ulang"}
                </span>
              </motion.button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* -------------------------------------------------------------------------- */
/*  Cancel Reservation Confirmation Modal                                     */
/* -------------------------------------------------------------------------- */

export function CancelReservationModal({
  targetId,
  submitting,
  onClose,
  onConfirm,
}: {
  targetId: number | null;
  submitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <AnimatePresence>
      {targetId !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#09080a]/80 p-4 backdrop-blur-sm"
          onClick={() => !submitting && onClose()}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden border border-[#ea301f]/50 bg-[#0d1210] p-6 shadow-[0_28px_80px_-16px_rgba(234,48,31,0.45)]"
          >
            {/* Animated Top Border Sweep */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#ea301f] to-[#ff6200] animate-[shimmer_2.5s_ease-in-out_infinite]"
            />
            <ViewfinderCrosshairs />

            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#ea301f]/40 bg-[#ea301f]/15 text-[#ea301f]">
                <Ban className="h-5 w-5" />
              </div>
              <div>
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#ea301f]">
                  [ KONFIRMASI PEMBATALAN ]
                </span>
                <h3 className="mt-1 font-display text-xl font-bold uppercase text-[#f4f3e8]">
                  Batalkan Reservasi?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#b8c0ba]">
                  Reservasi ini akan dibatalkan dan stok produk (jika ada) akan dikembalikan secara otomatis.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <motion.button
                type="button"
                disabled={submitting}
                whileHover={{ y: -1.5, scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                onClick={onClose}
                className="group relative min-h-[44px] overflow-hidden border border-[#ffffe3]/25 px-5 font-mono-tech text-xs uppercase text-[#d4d4d4] transition-colors hover:border-[#ffffe3]/70 hover:text-[#ffffe3] disabled:opacity-50"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-[#ffffe3]/10 transition-transform duration-300 ease-out group-hover:translate-x-0"
                />
                <span className="relative z-10">Kembali</span>
              </motion.button>
              <motion.button
                type="button"
                disabled={submitting}
                whileHover={{ y: -1.5, scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                onClick={onConfirm}
                className="group relative min-h-[44px] overflow-hidden border border-[#ea301f] bg-[#ea301f] px-5 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#ffffe3] transition-shadow hover:shadow-[0_0_24px_rgba(234,48,31,0.55)] disabled:opacity-50"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-500 ease-out group-hover:translate-x-full"
                />
                <span className="relative z-10">
                  {submitting ? "Membatalkan..." : "Ya, Batalkan"}
                </span>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
