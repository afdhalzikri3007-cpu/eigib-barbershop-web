"use client";

import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";
import { CustomCursor } from "@/components/motion/CustomCursor";
import { GlobalScrollBackdrop } from "@/components/motion/GlobalScrollBackdrop";
import { ScrollNavigationHud } from "@/components/motion/ScrollNavigationHud";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <GlobalScrollBackdrop />
      <CustomCursor />
      <ScrollNavigationHud />
      {children}
      <Toaster
        theme="dark"
        position="top-center"
        richColors
        closeButton
        toastOptions={{
          style: {
            background: "#111111",
            border: "1px solid rgba(255, 255, 227, 0.22)",
            color: "#ffffe3",
            borderRadius: "0px",
            fontFamily: "var(--font-inter-tight), sans-serif",
          },
        }}
      />
    </MotionConfig>
  );
}
