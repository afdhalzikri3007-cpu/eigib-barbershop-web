"use client";

import { AnimatePresence, motion } from "motion/react";
import { CornerRightDown, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { KineticInput } from "@/components/ui/KineticTypingField";
import { FieldLabel, SelectField } from "@/components/ui/SelectField";
import { formatRupiah } from "@/lib/format";
import {
  ADMIN_INPUT_CLASS,
  type AdminProduct,
  type AdminService,
  type AdminSlotOption,
} from "../admin.types";

export function WalkInModal({
  open,
  services,
  products,
  defaultDate,
  defaultServiceId,
  onClose,
  onSuccess,
}: {
  open: boolean;
  services: AdminService[];
  products: AdminProduct[];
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
  const [selectedProducts, setSelectedProducts] = useState<Record<number, number>>({});
  const [submitting, setSubmitting] = useState(false);

  const effectiveServiceId = walkInServiceId || defaultServiceId;
  const effectiveDate = walkInDate || defaultDate;
  const activeProducts = products.filter((p) => p.is_active && p.stock > 0);
  const selectedService = services.find((s) => s.id === effectiveServiceId);
  const productsSubtotal = activeProducts.reduce(
    (sum, p) => sum + p.price * (selectedProducts[p.id] || 0),
    0
  );
  const estimatedTotal = (selectedService?.price ?? 0) + productsSubtotal;

  function adjustWalkInProduct(productId: number, delta: number, maxStock: number) {
    setSelectedProducts((prev) => {
      const nextQty = Math.max(0, Math.min(maxStock, (prev[productId] || 0) + delta));
      if (nextQty === 0) {
        const rest = { ...prev };
        delete rest[productId];
        return rest;
      }
      return { ...prev, [productId]: nextQty };
    });
  }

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
    if (submitting) return;
    setSubmitting(true);
    try {
      const productItems = Object.entries(selectedProducts)
        .filter(([, qty]) => qty > 0)
        .map(([productId, quantity]) => ({
          product_id: Number(productId),
          quantity,
        }));
      const res = await fetch("/api/admin/reservations/walk-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: walkInName,
          customer_phone: walkInPhone || "-",
          service_id: effectiveServiceId,
          booking_date: effectiveDate,
          time_slot: walkInSlot,
          products: productItems,
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(`Walk-in ${json.data.reservation.booking_code} berhasil dicatat!`);
        setWalkInName("");
        setWalkInPhone("");
        setSelectedProducts({});
        onClose();
        onSuccess();
      } else {
        toast.error(json?.error?.message || "Slot bentrok atau gagal mencatat walk-in.");
      }
    } catch {
      toast.error("Koneksi terputus saat mencatat walk-in.");
    } finally {
      setSubmitting(false);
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
              <FieldLabel htmlFor="wi-name" label="Nama Pelanggan" required />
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
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <FieldLabel htmlFor="wi-phone" label="No. WhatsApp" optional />
              <KineticInput
                id="wi-phone"
                variant="waveform-equalizer"
                accent="mint"
                maxExpectedLength={14}
                type="tel"
                placeholder="08xxxxxxxxxx"
                value={walkInPhone}
                onChange={(e) => setWalkInPhone(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} pr-14`}
              />
            </div>

            <SelectField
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
                <FieldLabel htmlFor="wi-date" label="Tanggal Kunjungan" required />
                <KineticInput
                  id="wi-date"
                  variant="circuit-pulse"
                  accent="mint"
                  maxExpectedLength={10}
                  type="date"
                  required
                  value={effectiveDate}
                  onChange={(e) => setWalkInDate(e.target.value)}
                  className={`${ADMIN_INPUT_CLASS} [color-scheme:dark]`}
                />
              </div>
              <SelectField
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

            {activeProducts.length > 0 && (
              <div className="space-y-2.5 border border-dashed border-[#767676]/50 bg-[#09080a]/70 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#a3a3a3]">
                    Produk Hair Care Add-On (Opsional)
                  </span>
                  {productsSubtotal > 0 && (
                    <span className="font-mono-tech text-[11px] font-semibold text-[#ff6200]">
                      +{formatRupiah(productsSubtotal)}
                    </span>
                  )}
                </div>
                <div className="max-h-36 space-y-2 overflow-y-auto pr-1">
                  {activeProducts.map((product) => {
                    const qty = selectedProducts[product.id] || 0;
                    return (
                      <div
                        key={product.id}
                        className="flex items-center justify-between gap-2 border border-[#ffffe3]/10 bg-black/60 px-2.5 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-mono-tech text-xs text-[#ffffe3]">
                            {product.name}
                          </p>
                          <p className="font-mono-tech text-[10px] text-[#a3a3a3]">
                            {formatRupiah(product.price)} · Stok {product.stock}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => adjustWalkInProduct(product.id, -1, product.stock)}
                            disabled={qty === 0}
                            className="flex h-7 w-7 items-center justify-center border border-[#ffffe3]/25 font-mono-tech text-xs text-[#ffffe3] transition-colors hover:border-[#EB0004] disabled:opacity-35"
                          >
                            -
                          </button>
                          <span className="w-5 text-center font-mono-tech text-xs font-bold text-[#ffffe3]">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustWalkInProduct(product.id, 1, product.stock)}
                            disabled={qty >= product.stock}
                            className="flex h-7 w-7 items-center justify-center border border-[#ffffe3]/25 font-mono-tech text-xs text-[#ffffe3] transition-colors hover:border-[#EB0004] disabled:opacity-35"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-dashed border-[#767676]/40 pt-3 font-mono-tech text-xs">
              <span className="uppercase text-[#a3a3a3]">Estimasi Total Tagihan</span>
              <span className="text-sm font-bold text-[#ffffe3]">
                {formatRupiah(estimatedTotal)}
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-dashed border-[#EB0004] bg-[#EB0004]/15 font-mono-tech text-xs font-semibold uppercase tracking-[0.08em] text-[#dfdfdf] transition-colors hover:bg-[#EB0004] hover:text-white press-tactile disabled:opacity-50"
            >
              <span>{submitting ? "Menyimpan..." : "Kunci Kursi Walk-In"}</span>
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
