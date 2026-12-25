"use client";

import { AnimatePresence, motion } from "motion/react";
import { CornerRightDown, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { KineticInput, KineticTextarea } from "@/components/ui/KineticTypingField";
import { FieldLabel, TogglePill } from "@/components/ui/SelectField";
import {
  ADMIN_INPUT_CLASS,
  ADMIN_TEXTAREA_CLASS,
  type AdminProduct,
} from "../admin.types";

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
    } catch {
      toast.error("Koneksi terputus saat memperbarui produk.");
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
            <FieldLabel htmlFor="edit-prd-name" label="Judul / Nama Produk" required />
            <KineticInput
              id="edit-prd-name"
              variant="circuit-pulse"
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
            <FieldLabel htmlFor="edit-prd-cat" label="Kategori" required />
            <KineticInput
              id="edit-prd-cat"
              variant="blueprint-ink"
              accent="mint"
              maxExpectedLength={20}
              type="text"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <FieldLabel htmlFor="edit-prd-desc" label="Deskripsi Produk" optional />
            <KineticTextarea
              id="edit-prd-desc"
              variant="crt-typewriter"
              accent="mint"
              maxExpectedLength={180}
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`${ADMIN_TEXTAREA_CLASS} pr-12`}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="edit-prd-price" label="Harga (Rp)" required />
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
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="edit-prd-stock" label="Stok" required />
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
                className={`${ADMIN_INPUT_CLASS} pr-14`}
              />
            </div>
          </div>
          <div>
            <FieldLabel label="Ganti Foto Produk" optional />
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
          <TogglePill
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
