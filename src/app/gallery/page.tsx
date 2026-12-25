import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { GalleryExperience } from "@/components/gallery/GalleryExperience";
import { listGalleryItems } from "@/services/gallery.service";

export const metadata: Metadata = {
  title: "Cut Archive & Gallery",
  description:
    "Galeri hasil potongan rambut, skin fade, two-block, perm, dan suasana studio Eigib Barbershop di Belimbing, Padang.",
};

async function GalleryDataLoader() {
  await connection();
  const items = await listGalleryItems({ includeInactive: false });
  return <GalleryExperience items={items} />;
}

export default function GalleryPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1600px] px-4 py-12 sm:px-8 lg:px-12">
          <div className="h-[70vh] animate-pulse border border-[#ffffe3]/15 bg-[#111111]" />
        </div>
      }
    >
      <GalleryDataLoader />
    </Suspense>
  );
}
