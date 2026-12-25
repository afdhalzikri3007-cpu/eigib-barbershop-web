"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { ScrollMorphCard } from "@/components/motion/MotionPrimitives";
import { ADMIN_TAB_MOTION, type AdminTestimonial } from "./admin.types";

interface AdminTestimonialsTabProps {
  testimonials: AdminTestimonial[];
  pendingTestimonialsCount: number;
  onRefresh: () => void;
}

export function AdminTestimonialsTab({
  testimonials,
  pendingTestimonialsCount,
  onRefresh,
}: AdminTestimonialsTabProps) {
  const [testimonialFilter, setTestimonialFilter] = useState<"all" | "pending" | "approved">("all");

  const filteredTestimonials = testimonials.filter((item) => {
    if (testimonialFilter === "pending") return !item.is_approved;
    if (testimonialFilter === "approved") return item.is_approved;
    return true;
  });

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
      onRefresh();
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
      onRefresh();
    }
  }

  async function handleDeleteTestimonial(item: AdminTestimonial) {
    if (!window.confirm(`Hapus testimoni dari "${item.author_name}"?`)) return;
    const res = await fetch(`/api/admin/testimonials/${item.id}`, {
      method: "DELETE",
    });
    if ((await res.json()).success) {
      toast.success("Testimoni dihapus.");
      onRefresh();
    }
  }

  return (
    <motion.div
      key="tab-testimonials"
      {...ADMIN_TAB_MOTION}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <ScrollMorphCard
          delay={0}
          className="mugen-card dg-glow-hover border border-[#ffffe3]/20 bg-[#111111] p-4"
        >
          <span className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
            Menunggu Kurasi
          </span>
          <p className="mt-1 font-mono-tech text-2xl font-bold text-[#ff6200]">
            {pendingTestimonialsCount}
          </p>
        </ScrollMorphCard>
        <ScrollMorphCard
          delay={0.05}
          className="mugen-card dg-glow-hover border border-[#ffffe3]/20 bg-[#111111] p-4"
        >
          <span className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
            Tayang di Beranda
          </span>
          <p className="mt-1 font-mono-tech text-2xl font-bold text-[#00cf78]">
            {testimonials.filter((t) => t.is_approved).length}
          </p>
        </ScrollMorphCard>
        <ScrollMorphCard
          delay={0.1}
          className="mugen-card dg-glow-hover border border-[#ffffe3]/20 bg-[#111111] p-4"
        >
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
        ).map((filterOption) => {
          const active = testimonialFilter === filterOption.id;
          return (
            <motion.button
              key={filterOption.id}
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => setTestimonialFilter(filterOption.id)}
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
              <span className="relative z-10">{filterOption.label}</span>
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
          {filteredTestimonials.map((item, index) => (
            <ScrollMorphCard key={item.id} delay={Math.min(index * 0.04, 0.2)}>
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
  );
}
