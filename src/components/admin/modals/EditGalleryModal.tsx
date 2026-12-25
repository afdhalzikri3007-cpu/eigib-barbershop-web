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
  type AdminGalleryItem,
  type AdminService,
} from "../admin.types";

const GALLERY_CATEGORY_OPTIONS = [
  "Skin Fade",
  "Two-Block & Comma",
  "Perm & Smoothing",
  "Coloring",
  "Studio",
] as const;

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
        const mainRes = await fetch(`/api/admin/gallery/${item.id}/image`, {
          method: "POST",
          body: formData,
        });
        const mainJson = await mainRes.json();
        if (!mainRes.ok || !mainJson.success) {
          toast.error(mainJson?.error?.message || "Gallery tersimpan, tetapi foto utama gagal diunggah.");
          onClose();
          onSuccess();
          return;
        }
      }
      if (beforeFile) {
        const formData = new FormData();
        formData.append("file", beforeFile);
        const beforeRes = await fetch(`/api/admin/gallery/${item.id}/image?kind=before`, {
          method: "POST",
          body: formData,
        });
        const beforeJson = await beforeRes.json();
        if (!beforeRes.ok || !beforeJson.success) {
          toast.error(beforeJson?.error?.message || "Gallery tersimpan, tetapi foto before gagal diunggah.");
          onClose();
          onSuccess();
          return;
        }
      }

      toast.success("Item gallery diperbarui.");
      onClose();
      onSuccess();
    } catch {
      toast.error("Koneksi terputus saat memperbarui gallery.");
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
            <FieldLabel htmlFor="edit-gal-title" label="Judul Gaya Potongan" required />
            <KineticInput
              id="edit-gal-title"
              variant="circuit-pulse"
              accent="mint"
              maxExpectedLength={40}
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectField
              id="edit-gal-cat"
              label="Kategori"
              required
              value={category}
              onChange={setCategory}
              options={GALLERY_CATEGORY_OPTIONS.map((c) => ({ value: c, label: c }))}
            />
            <SelectField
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
            <FieldLabel htmlFor="edit-gal-notes" label="Catatan Gaya" optional />
            <KineticTextarea
              id="edit-gal-notes"
              variant="kala-needle"
              accent="orange"
              maxExpectedLength={140}
              rows={2}
              value={styleNotes}
              onChange={(e) => setStyleNotes(e.target.value)}
              className={ADMIN_TEXTAREA_CLASS}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel label="Ganti Foto Utama" optional />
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
              <FieldLabel label="Ganti / Tambah Foto Before" optional />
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
            <TogglePill
              checked={isFeatured}
              onChange={setIsFeatured}
              label="Unggulan 3D"
            />
            <TogglePill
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
