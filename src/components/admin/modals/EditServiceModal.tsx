"use client";

import { AnimatePresence, motion } from "motion/react";
import { CornerRightDown, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { KineticInput, KineticTextarea } from "@/components/ui/KineticTypingField";
import { FieldLabel, SelectField, TogglePill } from "@/components/ui/SelectField";
import {
  ADMIN_INPUT_CLASS,
  ADMIN_TEXTAREA_CLASS,
  type AdminService,
} from "../admin.types";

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
    } catch {
      toast.error("Koneksi terputus saat memperbarui layanan.");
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
            <FieldLabel htmlFor="edit-srv-name" label="Judul / Nama Layanan" required />
            <KineticInput
              id="edit-srv-name"
              variant="scanner-sweep"
              accent="mint"
              maxExpectedLength={40}
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <FieldLabel htmlFor="edit-srv-desc" label="Deskripsi Layanan" optional />
            <KineticTextarea
              id="edit-srv-desc"
              variant="waveform-equalizer"
              accent="mint"
              maxExpectedLength={180}
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`${ADMIN_TEXTAREA_CLASS} pr-14`}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="edit-srv-price" label="Harga (Rp)" required />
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
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <SelectField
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
          <TogglePill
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
