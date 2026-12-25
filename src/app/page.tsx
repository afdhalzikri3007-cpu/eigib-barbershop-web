import { Suspense } from "react";
import { connection } from "next/server";
import { LandingExperience } from "@/components/landing/LandingExperience";
import { getSessionUser } from "@/lib/auth";
import { getWibTodayDateStr } from "@/lib/datetime";
import { listProducts, listServices } from "@/services/catalog.service";
import { getAvailableSlots } from "@/services/reservation.service";
import { getOrInitShopSetting } from "@/services/shop-setting.service";
import { listFaqItems } from "@/services/faq.service";
import { listApprovedTestimonials } from "@/services/testimonial.service";

async function HomeDataLoader() {
  await connection();

  const [setting, services, products, todaySlots, testimonials, faqs, sessionUser] =
    await Promise.all([
      getOrInitShopSetting(),
      listServices({ includeInactive: false }),
      listProducts({ includeInactive: false }),
      getAvailableSlots(getWibTodayDateStr()),
      listApprovedTestimonials(),
      listFaqItems({ includeInactive: false }),
      getSessionUser(),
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
      testimonials={testimonials.map((t) => ({
        id: t.id,
        author_name: t.author_name,
        service_name: t.service_name,
        headline: t.headline,
        quote: t.quote,
        rating: t.rating,
        avatar_url: t.avatar_url,
      }))}
      faqs={faqs.map((f) => ({
        id: f.id,
        question: f.question,
        answer: f.answer,
      }))}
      currentUser={
        sessionUser ? { name: sessionUser.name, role: sessionUser.role } : null
      }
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
