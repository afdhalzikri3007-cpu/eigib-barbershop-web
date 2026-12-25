"use client";

import { motion } from "motion/react";
import { CornerRightDown } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AdminCrudCard } from "@/components/admin/AdminCrudCard";
import { ScrollCounter, ScrollMorphCard } from "@/components/motion/MotionPrimitives";
import { KineticInput } from "@/components/ui/KineticTypingField";
import { KalaFieldLabel } from "@/components/ui/SelectField";
import {
  ADMIN_TAB_MOTION,
  KALA_INPUT_CLASS,
  type AdminProduct,
} from "./admin.types";

interface AdminProductsTabProps {
  products: AdminProduct[];
  onRefresh: () => void;
  onEditProduct: (product: AdminProduct) => void;
}

export function AdminProductsTab({
  products,
  onRefresh,
  onEditProduct,
}: AdminProductsTabProps) {
  const [newProductName, setNewProductName] = useState("");
  const [newProductCategory, setNewProductCategory] = useState("Pomade");
  const [newProductPrice, setNewProductPrice] = useState("60000");
  const [newProductStock, setNewProductStock] = useState("10");
  const [newProductImageFile, setNewProductImageFile] = useState<File | null>(null);

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newProductName,
        category: newProductCategory,
        price: Number(newProductPrice),
        stock: Number(newProductStock),
      }),
    });
    const json = await res.json();
    if (json.success) {
      const createdId = json.data?.product?.id;
      if (createdId && newProductImageFile) {
        const formData = new FormData();
        formData.append("file", newProductImageFile);
        await fetch(`/api/admin/products/${createdId}/image`, {
          method: "POST",
          body: formData,
        });
      }
      toast.success("Produk hair care ditambahkan.");
      setNewProductName("");
      setNewProductImageFile(null);
      onRefresh();
    } else {
      toast.error(json?.error?.message || "Gagal menambah produk.");
    }
  }

  async function handleAdjustProductStock(product: AdminProduct, delta: number) {
    const nextStock = Math.max(0, product.stock + delta);
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: nextStock }),
    });
    if ((await res.json()).success) {
      onRefresh();
    }
  }

  return (
    <motion.div
      key="tab-products"
      {...ADMIN_TAB_MOTION}
      className="space-y-6"
    >
      <ScrollMorphCard>
        <AdminCrudCard>
          <form onSubmit={handleCreateProduct} className="p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-dashed border-[#00cf78]/30 pb-3">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#7e8a83]">
                Etalase Hair Care Baru // Inventaris
              </span>
              <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#00cf78]">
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
                  value={newProductName}
                  onChange={(e) => setNewProductName(e.target.value)}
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
                  value={newProductCategory}
                  onChange={(e) => setNewProductCategory(e.target.value)}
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
                  value={newProductPrice}
                  onChange={(e) => setNewProductPrice(e.target.value)}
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
                  value={newProductStock}
                  onChange={(e) => setNewProductStock(e.target.value)}
                  className={KALA_INPUT_CLASS}
                />
              </div>
              <div>
                <KalaFieldLabel label="Foto" optional />
                <label className="mt-1.5 flex min-h-[44px] cursor-pointer items-center justify-between gap-2 border border-dashed border-[#767676] bg-transparent px-3 font-mono-tech text-xs text-[#a3a3a3] transition-colors hover:border-[#EB0004] hover:text-[#dfdfdf]">
                  <span className="truncate">
                    {newProductImageFile ? newProductImageFile.name : "Pilih JPG/PNG"}
                  </span>
                  <span className="text-[#EB0004]">↗</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setNewProductImageFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end border-t border-dashed border-[#00cf78]/25 pt-4">
              <motion.button
                type="submit"
                whileHover={{ y: -1.5, scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                className="group relative inline-flex min-h-[44px] items-center justify-center gap-2 overflow-hidden border border-[#00cf78]/65 bg-[#00cf78]/12 px-6 font-mono-tech text-xs font-bold uppercase tracking-[0.08em] text-[#c9f2d8] transition-all duration-200 hover:border-[#00cf78] hover:text-[#091510] hover:shadow-[0_0_22px_rgba(0,207,120,0.4)] press-tactile"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-[#00cf78] transition-transform duration-300 ease-out group-hover:translate-x-0"
                />
                <span className="relative z-10">+ Tambah Produk</span>
                <span className="relative z-10 text-[#00cf78] transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#091510]">
                  →
                </span>
              </motion.button>
            </div>
          </form>
        </AdminCrudCard>
      </ScrollMorphCard>

      <div className="divide-y divide-[#00cf78]/15 border border-[#00cf78]/20 bg-[#0d1210]">
        {products.map((product, index) => (
          <ScrollMorphCard key={product.id} delay={Math.min(index * 0.04, 0.2)}>
            <div className="group relative flex flex-col justify-between gap-3 overflow-hidden p-4 transition-colors duration-200 hover:bg-[#171717] sm:flex-row sm:items-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-[#00cf78] transition-transform duration-200 group-hover:scale-y-100"
              />
              <div className="flex items-center gap-3">
                {product.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="h-12 w-12 shrink-0 border border-[#4d4d4d] object-cover"
                  />
                )}
                <div>
                  <span className="font-mono-tech text-[11px] uppercase text-[#ea301f]">
                    {product.category}
                  </span>
                  <p className="font-display text-lg font-bold text-[#ffffe3]">
                    {product.name}{" "}
                    {!product.is_active && (
                      <span className="ml-2 font-mono-tech text-xs text-[#ea301f]">
                        [NONAKTIF]
                      </span>
                    )}
                  </p>
                  <p className="font-mono-tech text-xs text-[#a3a3a3]">
                    <ScrollCounter value={product.price} prefix="Rp " /> · Stok:{" "}
                    <ScrollCounter value={product.stock} format="plain" />
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleAdjustProductStock(product, -1)}
                  className="bh-diag-hover h-10 w-10 border border-[#4d4d4d] font-mono-tech text-sm text-[#ffffe3] press-tactile"
                >
                  -1
                </button>
                <button
                  type="button"
                  onClick={() => handleAdjustProductStock(product, 1)}
                  className="bh-diag-hover h-10 w-10 border border-[#4d4d4d] font-mono-tech text-sm text-[#ffffe3] press-tactile"
                >
                  +1
                </button>
                <button
                  type="button"
                  onClick={() => onEditProduct(product)}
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
  );
}
