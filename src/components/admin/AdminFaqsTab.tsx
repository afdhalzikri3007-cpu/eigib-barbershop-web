"use client";

import { motion } from "motion/react";
import { CornerRightDown } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AdminCrudCard } from "@/components/admin/AdminCrudCard";
import { ScrollMorphCard } from "@/components/motion/MotionPrimitives";
import { KineticInput, KineticTextarea } from "@/components/ui/KineticTypingField";
import { KalaFieldLabel } from "@/components/ui/SelectField";
import {
  ADMIN_TAB_MOTION,
  KALA_INPUT_CLASS,
  KALA_TEXTAREA_CLASS,
  type AdminFaqItem,
} from "./admin.types";

interface AdminFaqsTabProps {
  faqs: AdminFaqItem[];
  onRefresh: () => void;
  onEditFaq: (item: AdminFaqItem) => void;
}

export function AdminFaqsTab({ faqs, onRefresh, onEditFaq }: AdminFaqsTabProps) {
  const [newFaqQuestion, setNewFaqQuestion] = useState("");
  const [newFaqAnswer, setNewFaqAnswer] = useState("");
  const [newFaqOrder, setNewFaqOrder] = useState("1");
  const [savingNewFaq, setSavingNewFaq] = useState(false);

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
      onRefresh();
    } finally {
      setSavingNewFaq(false);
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
      onRefresh();
    }
  }

  async function handleDeleteFaq(item: AdminFaqItem) {
    if (!window.confirm(`Hapus FAQ "${item.question}"?`)) return;
    const res = await fetch(`/api/admin/faqs/${item.id}`, {
      method: "DELETE",
    });
    if ((await res.json()).success) {
      toast.success("FAQ dihapus.");
      onRefresh();
    }
  }

  return (
    <motion.div
      key="tab-faqs"
      {...ADMIN_TAB_MOTION}
      className="space-y-6"
    >
      <ScrollMorphCard>
        <AdminCrudCard>
          <form onSubmit={handleCreateFaq} className="p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-dashed border-[#00cf78]/30 pb-3">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#7e8a83]">
                Tambah Pertanyaan FAQ // Panduan Pelanggan
              </span>
              <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#00cf78]">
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

            <div className="flex justify-end border-t border-dashed border-[#00cf78]/25 pt-4">
              <motion.button
                type="submit"
                disabled={savingNewFaq}
                whileHover={{ y: -1.5, scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                className="group relative inline-flex min-h-[44px] items-center justify-center gap-2 overflow-hidden border border-[#00cf78]/65 bg-[#00cf78]/12 px-6 font-mono-tech text-xs font-bold uppercase tracking-[0.08em] text-[#c9f2d8] transition-all duration-200 hover:border-[#00cf78] hover:text-[#091510] hover:shadow-[0_0_22px_rgba(0,207,120,0.4)] disabled:opacity-50 press-tactile"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-[#00cf78] transition-transform duration-300 ease-out group-hover:translate-x-0"
                />
                <span className="relative z-10">
                  {savingNewFaq ? "Menyimpan..." : "+ Tambah FAQ"}
                </span>
                <span className="relative z-10 text-[#00cf78] transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#091510]">
                  →
                </span>
              </motion.button>
            </div>
          </form>
        </AdminCrudCard>
      </ScrollMorphCard>

      {faqs.length === 0 ? (
        <div className="border border-dashed border-[#ffffe3]/20 bg-[#111111] p-8 text-center font-mono-tech text-xs text-[#a3a3a3]">
          Belum ada data FAQ. Tambahkan pertanyaan di atas untuk menampilkannya di beranda.
        </div>
      ) : (
        <div className="divide-y divide-[#ffffe3]/15 border border-[#ffffe3]/20 bg-[#111111]">
          {faqs.map((item, index) => (
            <ScrollMorphCard key={item.id} delay={Math.min(index * 0.04, 0.2)}>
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
                    onClick={() => onEditFaq(item)}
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
  );
}
