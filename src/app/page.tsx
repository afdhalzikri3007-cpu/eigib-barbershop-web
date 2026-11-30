import { Suspense } from "react";
import { connection } from "next/server";
import { LandingExperience } from "@/components/LandingExperience";
import { getWibTodayDateStr } from "@/lib/datetime";
import { listProducts, listServices } from "@/services/catalog.service";
import { getAvailableSlots } from "@/services/reservation.service";
import { getOrInitShopSetting } from "@/services/shop-setting.service";

async function HomeDataLoader() {
  await connection();

  const [setting, services, products, todaySlots] = await Promise.all([
    getOrInitShopSetting(),
    listServices({ includeInactive: false }),
    listProducts({ includeInactive: false }),
    getAvailableSlots(getWibTodayDateStr()),
  ]);

  const availableCount = todaySlots.slots.filter((s) => s.available).length;

  return (
    <LandingExperience
      shop={{
        is_open: setting.is_open,
        announcement_message: setting.announcement_message,
        open_time: setting.open_time,
        close_time: setting.close_time,
        break_slots: setting.break_slots,
        availableSlotsTodayCount: availableCount,
        totalSlotsTodayCount: todaySlots.slots.length,
      }}
      services={services.map((s) => ({
        id: s.id,
        name: s.name,
        description: s.description,
        price: s.price,
        duration_minutes: s.duration_minutes,
      }))}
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

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1600px] px-4 py-12 sm:px-8 lg:px-12">
          <div className="h-[75vh] animate-pulse border border-[#ffffe3]/15 bg-[#111111]" />
        </div>
      }
    >
      <HomeDataLoader />
    </Suspense>
  );
}
