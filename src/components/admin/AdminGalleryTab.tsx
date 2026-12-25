"use client";

import { motion } from "motion/react";
import { CornerRightDown } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AdminCrudCard } from "@/components/admin/AdminCrudCard";
import { ScrollMorphCard } from "@/components/motion/MotionPrimitives";
import { KineticInput } from "@/components/ui/KineticTypingField";
import {
  KalaFieldLabel,
  KalaSelect,
  KalaTogglePill,
} from "@/components/ui/SelectField";
import {
  ADMIN_TAB_MOTION,
  KALA_INPUT_CLASS,
  type AdminGalleryItem,
  type AdminService,
} from "./admin.types";

interface AdminGalleryTabProps {
  galleryItems: AdminGalleryItem[];
  services: AdminService[];
  onRefresh: () => void;
  onEditGallery: (item: AdminGalleryItem) => void;
}

export function AdminGalleryTab({
  galleryItems,
  services,
  onRefresh,
  onEditGallery,
}: AdminGalleryTabProps) {
  const [newGalleryTitle, setNewGalleryTitle] = useState("");
  const [newGalleryCategory, setNewGalleryCategory] = useState("Skin Fade");
  const [newGalleryNotes, setNewGalleryNotes] = useState("");
  const [newGalleryServiceId, setNewGalleryServiceId] = useState("");
  const [newGalleryFeatured, setNewGalleryFeatured] = useState(true);
  const [newGalleryMainFile, setNewGalleryMainFile] = useState<File | null>(null);
  const [newGalleryBeforeFile, setNewGalleryBeforeFile] = useState<File | null>(null);
  const [savingNewGallery, setSavingNewGallery] = useState(false);

  async function handleCreateGalleryItem(e: React.FormEvent) {
    e.preventDefault();
    if (!newGalleryMainFile) {
      toast.error("Pilih foto utama terlebih dahulu (JPG / PNG).");
      return;
    }
    setSavingNewGallery(true);
    try {
      const res = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newGalleryTitle.trim(),
          category: newGalleryCategory,
          style_notes: newGalleryNotes.trim() || null,
          service_id: newGalleryServiceId ? Number(newGalleryServiceId) : null,
          is_featured: newGalleryFeatured,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message || "Gagal menambah item gallery.");
        return;
      }

      const itemId = json.data?.item?.id;
      if (itemId) {
        const mainFormData = new FormData();
        mainFormData.append("file", newGalleryMainFile);
        const uploadMainRes = await fetch(`/api/admin/gallery/${itemId}/image`, {
          method: "POST",
          body: mainFormData,
        });
        if (!uploadMainRes.ok) {
          toast.error("Item tersimpan, tetapi foto utama gagal diunggah.");
        }

        if (newGalleryBeforeFile) {
          const beforeFormData = new FormData();
          beforeFormData.append("file", newGalleryBeforeFile);
          await fetch(`/api/admin/gallery/${itemId}/image?kind=before`, {
            method: "POST",
            body: beforeFormData,
          });
        }
      }

      toast.success("Foto berhasil ditambahkan ke Gallery.");
      setNewGalleryTitle("");
      setNewGalleryNotes("");
      setNewGalleryMainFile(null);
      setNewGalleryBeforeFile(null);
      onRefresh();
    } finally {
      setSavingNewGallery(false);
    }
  }

  async function handleDeleteGalleryItem(item: AdminGalleryItem) {
    if (!window.confirm(`Hapus foto "${item.title}" dari Gallery?`)) return;
    const res = await fetch(`/api/admin/gallery/${item.id}`, { method: "DELETE" });
    if ((await res.json()).success) {
      toast.success("Item gallery dihapus.");
      onRefresh();
    }
  }

  return (
    <motion.div
      key="tab-gallery"
      {...ADMIN_TAB_MOTION}
      className="space-y-6"
    >
      <ScrollMorphCard>
        <AdminCrudCard>
          <form onSubmit={handleCreateGalleryItem} className="p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-dashed border-[#00cf78]/30 pb-3">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#7e8a83]">
                Tambah Portofolio Gaya // Gallery
              </span>
              <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#00cf78]">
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
                  value={newGalleryTitle}
                  onChange={(e) => setNewGalleryTitle(e.target.value)}
                  className={`${KALA_INPUT_CLASS} pr-16`}
                />
              </div>

              <KalaSelect
                id="gal-cat"
                label="Kategori Gaya"
                required
                value={newGalleryCategory}
                onChange={setNewGalleryCategory}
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
                value={newGalleryServiceId}
                onChange={setNewGalleryServiceId}
                options={[
                  { value: "", label: "Tidak ditautkan" },
                  ...services.map((service) => ({
                    value: String(service.id),
                    label: service.name,
                    hint: `${service.duration_minutes}m`,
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
                  value={newGalleryNotes}
                  onChange={(e) => setNewGalleryNotes(e.target.value)}
                  className={`${KALA_INPUT_CLASS} pr-14`}
                />
              </div>

              <div className="flex items-end">
                <KalaTogglePill
                  checked={newGalleryFeatured}
                  onChange={setNewGalleryFeatured}
                  label="Tampilkan di Strip Unggulan 3D"
                />
              </div>

              <div>
                <KalaFieldLabel label="Foto Utama (JPG/PNG)" required />
                <label className="mt-1.5 flex min-h-[44px] cursor-pointer items-center justify-between gap-2 border border-dashed border-[#767676] bg-transparent px-3 font-mono-tech text-xs text-[#a3a3a3] transition-colors hover:border-[#EB0004] hover:text-[#dfdfdf]">
                  <span className="truncate">
                    {newGalleryMainFile ? newGalleryMainFile.name : "Pilih foto hasil utama..."}
                  </span>
                  <span className="text-[#EB0004]">↗</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    className="hidden"
                    onChange={(e) => setNewGalleryMainFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <div>
                <KalaFieldLabel label="Foto Before" optional />
                <label className="mt-1.5 flex min-h-[44px] cursor-pointer items-center justify-between gap-2 border border-dashed border-[#767676] bg-transparent px-3 font-mono-tech text-xs text-[#a3a3a3] transition-colors hover:border-[#EB0004] hover:text-[#dfdfdf]">
                  <span className="truncate">
                    {newGalleryBeforeFile ? newGalleryBeforeFile.name : "Pilih foto sebelum potong..."}
                  </span>
                  <span className="text-[#EB0004]">↗</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    className="hidden"
                    onChange={(e) => setNewGalleryBeforeFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <div className="flex items-end">
                <motion.button
                  type="submit"
                  disabled={savingNewGallery}
                  whileHover={{ y: -1.5, scale: 1.02 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                  className="group relative inline-flex min-h-[46px] w-full items-center justify-center gap-2 overflow-hidden border border-[#00cf78]/70 bg-[#00cf78]/12 px-5 font-mono-tech text-xs font-bold uppercase tracking-[0.08em] text-[#c9f2d8] transition-all duration-200 hover:border-[#00cf78] hover:text-[#091510] hover:shadow-[0_0_22px_rgba(0,207,120,0.4)] disabled:opacity-50 press-tactile"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-[#00cf78] transition-transform duration-300 ease-out group-hover:translate-x-0"
                  />
                  <span className="relative z-10">
                    {savingNewGallery ? "Mengunggah..." : "+ Tambah ke Gallery"}
                  </span>
                  <span className="relative z-10 text-[#00cf78] transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#091510]">
                    →
                  </span>
                </motion.button>
              </div>
            </div>
          </form>
        </AdminCrudCard>
      </ScrollMorphCard>

      <div className="divide-y divide-[#00cf78]/15 border border-[#00cf78]/20 bg-[#0d1210]">
        {galleryItems.map((item, index) => (
          <ScrollMorphCard key={item.id} delay={Math.min(index * 0.04, 0.2)}>
            <div className="group relative flex flex-col justify-between gap-3 overflow-hidden p-4 transition-colors duration-200 hover:bg-[#171717] sm:flex-row sm:items-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-[#00cf78] transition-transform duration-200 group-hover:scale-y-100"
              />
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
                  onClick={() => onEditGallery(item)}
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
  );
}
