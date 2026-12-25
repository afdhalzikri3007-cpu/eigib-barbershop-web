import { connection } from "next/server";
import { Suspense } from "react";
import { ProductShowcaseSection } from "@/components/landing/ProductShowcaseSection";
import { listProducts } from "@/services/catalog.service";

async function ProductsLoader() {
  await connection();
  const products = await listProducts({ includeInactive: false });

  return (
    <ProductShowcaseSection
      asStandalonePage
      products={products.map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        description: p.description,
        price: p.price,
        stock: p.stock,
        image_url: p.image_url,
      }))}
    />
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1600px] px-4 py-16 sm:px-8 lg:px-12">
          <div className="h-[60vh] animate-pulse border border-[#ffffe3]/15 bg-[#111111]" />
        </div>
      }
    >
      <ProductsLoader />
    </Suspense>
  );
}
