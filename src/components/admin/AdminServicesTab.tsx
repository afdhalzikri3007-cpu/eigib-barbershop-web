"use client";

import { motion } from "motion/react";
import { CornerRightDown } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AdminCrudCard } from "@/components/admin/AdminCrudCard";
import { ScrollCounter, ScrollMorphCard } from "@/components/motion/MotionPrimitives";
import { KineticInput } from "@/components/ui/KineticTypingField";
import { KalaFieldLabel, KalaSelect } from "@/components/ui/SelectField";
import {
  ADMIN_TAB_MOTION,
  KALA_INPUT_CLASS,
  type AdminService,
} from "./admin.types";

interface AdminServicesTabProps {
  services: AdminService[];
  onRefresh: () => void;
  onEditService: (service: AdminService) => void;
}

export function AdminServicesTab({
  services,
  onRefresh,
  onEditService,
}: AdminServicesTabProps) {
  const [newServiceName, setNewServiceName] = useState("");
  const [newServicePrice, setNewServicePrice] = useState("35000");
  const [newServiceDuration, setNewServiceDuration] = useState("60");

  async function handleCreateService(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newServiceName,
        price: Number(newServicePrice),
        duration_minutes: Number(newServiceDuration),
      }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success("Layanan baru ditambahkan.");
      setNewServiceName("");
      onRefresh();
    } else {
      toast.error(json?.error?.message || "Gagal menambah layanan.");
    }
  }

  async function handleToggleServiceActive(service: AdminService) {
    const res = await fetch(`/api/admin/services/${service.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !service.is_active }),
    });
    if ((await res.json()).success) {
      toast.success("Status layanan diperbarui.");
      onRefresh();
    }
  }

  return (
    <motion.div
      key="tab-services"
      {...ADMIN_TAB_MOTION}
      className="space-y-6"
    >
      <ScrollMorphCard>
        <AdminCrudCard>
          <form onSubmit={handleCreateService} className="p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-dashed border-[#00cf78]/30 pb-3">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#7e8a83]">
                Tambah Layanan Baru // Studio
              </span>
              <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#00cf78]">
                <span>Input</span>
                <CornerRightDown className="h-3.5 w-3.5 translate-y-0.5" />
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 items-end">
              <div>
                <KalaFieldLabel htmlFor="srv-name" label="Nama Layanan" required />
                <KineticInput
                  id="srv-name"
                  variant="circuit-pulse"
                  accent="mint"
                  maxExpectedLength={40}
                  type="text"
                  required
                  placeholder="cth: Skin Fade + Beard"
                  value={newServiceName}
                  onChange={(e) => setNewServiceName(e.target.value)}
                  className={KALA_INPUT_CLASS}
                />
              </div>
              <div>
                <KalaFieldLabel htmlFor="srv-price" label="Tarif (Rp)" required />
                <KineticInput
                  id="srv-price"
                  variant="brass-hatch"
                  accent="mint"
                  maxExpectedLength={8}
                  type="number"
                  required
                  min={0}
                  placeholder="35000"
                  value={newServicePrice}
                  onChange={(e) => setNewServicePrice(e.target.value)}
                  className={KALA_INPUT_CLASS}
                />
              </div>
              <KalaSelect
                id="srv-duration"
                label="Durasi Pengerjaan"
                required
                value={newServiceDuration}
                onChange={setNewServiceDuration}
                options={[
                  { value: "60", label: "60 Menit", hint: "1 Slot" },
                  { value: "120", label: "120 Menit", hint: "2 Slot" },
                ]}
              />
              <motion.button
                type="submit"
                whileHover={{ y: -1.5, scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                className="group relative inline-flex min-h-[46px] items-center justify-center gap-2 overflow-hidden border border-[#00cf78]/65 bg-[#00cf78]/12 px-5 font-mono-tech text-xs font-bold uppercase tracking-[0.08em] text-[#c9f2d8] transition-all duration-200 hover:border-[#00cf78] hover:text-[#091510] hover:shadow-[0_0_22px_rgba(0,207,120,0.4)] press-tactile"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-[#00cf78] transition-transform duration-300 ease-out group-hover:translate-x-0"
                />
                <span className="relative z-10">+ Tambah Layanan</span>
                <span className="relative z-10 text-[#00cf78] transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#091510]">
                  →
                </span>
              </motion.button>
            </div>
          </form>
        </AdminCrudCard>
      </ScrollMorphCard>

      <div className="divide-y divide-[#00cf78]/15 border border-[#00cf78]/20 bg-[#0d1210]">
        {services.map((service, index) => (
          <ScrollMorphCard key={service.id} delay={Math.min(index * 0.04, 0.2)}>
            <div className="group relative flex flex-col justify-between gap-3 overflow-hidden p-4 transition-colors duration-200 hover:bg-[#171717] sm:flex-row sm:items-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-[#00cf78] transition-transform duration-200 group-hover:scale-y-100"
              />
              <div>
                <p className="font-display text-lg font-bold text-[#ffffe3]">
                  {service.name}{" "}
                  {!service.is_active && (
                    <span className="ml-2 font-mono-tech text-xs text-[#ea301f]">
                      [NONAKTIF]
                    </span>
                  )}
                </p>
                <p className="font-mono-tech text-xs text-[#a3a3a3]">
                  <ScrollCounter value={service.price} prefix="Rp " /> ·{" "}
                  {service.duration_minutes} menit
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onEditService(service)}
                  className="bh-diag-hover min-h-[40px] border border-[#4d4d4d] px-3 font-mono-tech text-xs text-[#ffffe3] press-tactile"
                >
                  Edit Layanan
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleServiceActive(service)}
                  className="bh-diag-hover min-h-[40px] border border-[#4d4d4d] px-3 font-mono-tech text-xs text-[#a3a3a3] press-tactile"
                >
                  {service.is_active ? "Nonaktifkan" : "Aktifkan"}
                </button>
              </div>
            </div>
          </ScrollMorphCard>
        ))}
      </div>
    </motion.div>
  );
}
