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
  type AdminFaqItem,
} from "../admin.types";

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
    } catch {
      toast.error("Koneksi terputus saat memperbarui FAQ.");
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
            <FieldLabel htmlFor="edit-faq-q" label="Pertanyaan" required />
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
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <FieldLabel htmlFor="edit-faq-a" label="Jawaban Lengkap" required />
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
              className={`${ADMIN_TEXTAREA_CLASS} pr-16`}
            />
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="w-36">
              <FieldLabel htmlFor="edit-faq-order" label="Urutan Tampil" optional />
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
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <TogglePill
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
