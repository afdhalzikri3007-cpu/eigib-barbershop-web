"use client";

import { AnimatePresence, motion } from "motion/react";
import { Trash2 } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { ViewfinderCrosshairs } from "@/components/motion/MotionPrimitives";
import type {
  AdminFaqItem,
  AdminGalleryItem,
  AdminTestimonial,
} from "../admin.types";

export interface AdminConfirmModalDialogProps {
  submitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
  eyebrow: string;
  title: string;
  description: string;
  confirmLabel: string;
  submittingLabel: string;
  icon: ReactNode;
  accentTone: "crimson" | "amber";
}

export function AdminConfirmModalDialog({
  submitting,
  onClose,
  onConfirm,
  eyebrow,
  title,
  description,
  confirmLabel,
  submittingLabel,
  icon,
  accentTone,
}: AdminConfirmModalDialogProps) {
  const isCrimson = accentTone === "crimson";

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [submitting, onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={title}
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
        className={`viewfinder-hover relative w-full max-w-md overflow-hidden border bg-[#0d1210] p-6 ${
          isCrimson
            ? "border-[#ea301f]/50 shadow-[0_28px_80px_-16px_rgba(234,48,31,0.45)]"
            : "border-[#ff6200]/50 shadow-[0_28px_80px_-16px_rgba(255,98,0,0.4)]"
        }`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent ${
            isCrimson ? "via-[#ea301f] to-[#ff6200]" : "via-[#ff6200] to-[#ea301f]"
          } animate-[shimmer_2.5s_ease-in-out_infinite]`}
        />
        <ViewfinderCrosshairs />

        <div className="flex items-start gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center border ${
              isCrimson
                ? "border-[#ea301f]/40 bg-[#ea301f]/15 text-[#ea301f]"
                : "border-[#ff6200]/40 bg-[#ff6200]/15 text-[#ff6200]"
            }`}
          >
            {icon}
          </div>
          <div className="min-w-0">
            <span
              className={`font-mono-tech text-[10px] uppercase tracking-[0.18em] ${
                isCrimson ? "text-[#ea301f]" : "text-[#ff6200]"
              }`}
            >
              {eyebrow}
            </span>
            <h3 className="mt-1 font-display text-xl font-bold uppercase text-[#f4f3e8]">
              {title}
            </h3>
            <p className="mt-2 break-words text-sm leading-relaxed text-[#b8c0ba]">
              {description}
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
            className={`group relative min-h-[44px] overflow-hidden border px-5 font-mono-tech text-xs font-semibold uppercase tracking-wider transition-shadow disabled:opacity-50 ${
              isCrimson
                ? "border-[#ea301f] bg-[#ea301f] text-[#ffffe3] hover:shadow-[0_0_24px_rgba(234,48,31,0.55)]"
                : "border-[#ff6200] bg-[#ff6200] text-[#09080a] hover:shadow-[0_0_24px_rgba(255,98,0,0.55)]"
            }`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-500 ease-out group-hover:translate-x-full"
            />
            <span className="relative z-10">
              {submitting ? submittingLabel : confirmLabel}
            </span>
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function AdminConfirmModal({
  open,
  modalKey,
  ...dialogProps
}: AdminConfirmModalDialogProps & {
  open: boolean;
  modalKey?: string;
}) {
  return (
    <AnimatePresence>
      {open && <AdminConfirmModalDialog key={modalKey} {...dialogProps} />}
    </AnimatePresence>
  );
}

export function DeleteFaqModal({
  item,
  submitting,
  onClose,
  onConfirm,
}: {
  item: AdminFaqItem | null;
  submitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <AnimatePresence>
      {item !== null && (
        <AdminConfirmModalDialog
          key={`delete-faq-${item.id}`}
          submitting={submitting}
          onClose={onClose}
          onConfirm={onConfirm}
          eyebrow="[ KONFIRMASI HAPUS FAQ ]"
          title="Hapus FAQ?"
          description={`Pertanyaan "${item.question}" akan dihapus permanen dari daftar FAQ website dan tidak dapat dikembalikan.`}
          confirmLabel="Ya, Hapus FAQ"
          submittingLabel="Menghapus..."
          icon={<Trash2 className="h-5 w-5" />}
          accentTone="crimson"
        />
      )}
    </AnimatePresence>
  );
}

export function DeleteTestimonialModal({
  item,
  submitting,
  onClose,
  onConfirm,
}: {
  item: AdminTestimonial | null;
  submitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <AnimatePresence>
      {item !== null && (
        <AdminConfirmModalDialog
          key={`delete-testimonial-${item.id}`}
          submitting={submitting}
          onClose={onClose}
          onConfirm={onConfirm}
          eyebrow="[ KONFIRMASI HAPUS TESTIMONI ]"
          title="Hapus Testimoni?"
          description={`Testimoni dari "${item.author_name}" akan dihapus permanen dari sistem dan tidak lagi tampil di beranda.`}
          confirmLabel="Ya, Hapus Testimoni"
          submittingLabel="Menghapus..."
          icon={<Trash2 className="h-5 w-5" />}
          accentTone="crimson"
        />
      )}
    </AnimatePresence>
  );
}

export function DeleteGalleryModal({
  item,
  submitting,
  onClose,
  onConfirm,
}: {
  item: AdminGalleryItem | null;
  submitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <AnimatePresence>
      {item !== null && (
        <AdminConfirmModalDialog
          key={`delete-gallery-${item.id}`}
          submitting={submitting}
          onClose={onClose}
          onConfirm={onConfirm}
          eyebrow="[ KONFIRMASI HAPUS GALLERY ]"
          title="Hapus Foto Gallery?"
          description={`Foto "${item.title}" akan dihapus permanen dari portofolio Gallery studio.`}
          confirmLabel="Ya, Hapus Foto"
          submittingLabel="Menghapus..."
          icon={<Trash2 className="h-5 w-5" />}
          accentTone="crimson"
        />
      )}
    </AnimatePresence>
  );
}
