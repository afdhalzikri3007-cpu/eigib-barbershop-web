"use client";

import { useEffect } from "react";
import { InteractiveErrorScene } from "@/components/ui/InteractiveErrorScene";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Eigib route error:", error);
  }, [error]);

  return (
    <InteractiveErrorScene
      kind="runtime"
      errorDigest={error.digest}
      errorMessage={error.message}
      onReset={reset}
    />
  );
}
