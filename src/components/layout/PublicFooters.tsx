"use client";

import { usePathname } from "next/navigation";
import { BlueprintCadFooter } from "./BlueprintCadFooter";
import { CrowdFooter } from "./CrowdFooter";

/**
 * Menampilkan duo footer publik (Heron AI Blueprint CAD + Adxy Crowd Canvas)
 * pada seluruh halaman pelanggan, dan menyembunyikannya khusus di portal Owner (/admin)
 * agar sidebar penuh ala thisisfc88 tampil tanpa gangguan.
 */
export function PublicFooters() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      <BlueprintCadFooter />
      <CrowdFooter />
    </>
  );
}
