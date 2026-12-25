"use client";

import { AnimatePresence, motion } from "motion/react";
import { ViewfinderCrosshairs } from "@/components/motion/MotionPrimitives";

export function ProofPreviewModal({
  proofModalUrl,
  onClose,
}: {
  proofModalUrl: string | null;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {proofModalUrl && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09080a]/85 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="viewfinder-hover relative max-w-lg border border-[#ffffe3]/25 bg-[#111111] p-4"
          >
            <ViewfinderCrosshairs />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={proofModalUrl}
              alt="Bukti Transfer Pelanggan"
              className="max-h-[75dvh] w-auto object-contain"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
