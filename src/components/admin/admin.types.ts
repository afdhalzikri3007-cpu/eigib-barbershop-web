import type { AdminTabId } from "@/components/admin/AdminSidebar";

export type AdminTab = AdminTabId;

export const ADMIN_TAB_MOTION = {
  initial: { opacity: 0, y: 14, scale: 0.984, filter: "blur(6px)" },
  animate: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" },
  exit: { opacity: 0, y: -10, scale: 0.988, filter: "blur(4px)" },
  transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const },
};

export const ADMIN_INPUT_CLASS =
  "mt-1.5 min-h-[44px] w-full rounded-none border-0 border-b border-[#00cf78]/35 bg-transparent py-2 px-0 font-mono-tech text-sm sm:text-base text-[#f4f3e8] placeholder:text-[#7e8a83]/70 transition-colors focus:border-[#00cf78] focus:outline-none";

export const ADMIN_TEXTAREA_CLASS =
  "mt-1.5 w-full resize-none rounded-none border-0 border-b border-[#767676] bg-transparent py-2 px-0 font-mono-tech text-sm sm:text-base text-[#dfdfdf] placeholder:text-[#767676]/60 transition-colors focus:border-[#EB0004] focus:outline-none";

export interface AdminReservation {
  id: number;
  booking_code: string;
  customer_name: string;
  customer_phone: string;
  booking_date: string;
  time_slot: string;
  locked_slots: string;
  haircut_description: string | null;
  status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  source: "ONLINE" | "WALK_IN";
  total_amount: number;
  service: { id: number; name: string };
  products: Array<{ quantity: number; product: { name: string } }>;
  payment: {
    payment_method: "TRANSFER" | "QRIS" | "CASH";
    payment_status: "UNPAID" | "WAITING_APPROVAL" | "PAID" | "REJECTED";
    proof_image_url: string | null;
  } | null;
}

export interface AdminService {
  id: number;
  name: string;
  description: string | null;
  price: number;
  duration_minutes: number;
  is_active: boolean;
}

export interface AdminProduct {
  id: number;
  name: string;
  category: string;
  description: string | null;
  price: number;
  stock: number;
  image_url: string | null;
  is_active: boolean;
}

export interface AdminGalleryItem {
  id: number;
  title: string;
  category: string;
  style_notes: string | null;
  image_url: string;
  before_image_url: string | null;
  service_id: number | null;
  is_featured: boolean;
  is_active: boolean;
}

export interface AdminTestimonial {
  id: number;
  user_id: number | null;
  author_name: string;
  service_name: string | null;
  headline: string;
  quote: string;
  rating: number;
  avatar_url: string | null;
  is_approved: boolean;
  is_featured: boolean;
  created_at: string;
  user?: {
    id: number;
    name: string;
    email: string;
  } | null;
}

export interface AdminSetting {
  is_open: boolean;
  announcement_message: string | null;
  open_time: string;
  close_time: string;
  break_slots: string[];
  blocked_slots: Array<{ date: string; timeSlot: string; reason?: string }>;
  bank_name: string | null;
  bank_account_number: string | null;
  bank_account_holder: string | null;
  qris_image_url: string | null;
}

export interface AdminFaqItem {
  id: number;
  question: string;
  answer: string;
  sort_order: number;
  is_active: boolean;
}

export interface AdminReportData {
  total_completed_reservations: number;
  total_products_sold: number;
  service_revenue: number;
  product_revenue: number;
  total_revenue: number;
  payment_method_breakdown: Record<string, number>;
  daily_trend: Array<{
    date: string;
    reservations: number;
    service_revenue: number;
    product_revenue: number;
    total_revenue: number;
  }>;
}

export interface AdminSlotOption {
  time_slot: string;
  available: boolean;
  reason?: string | null;
}
