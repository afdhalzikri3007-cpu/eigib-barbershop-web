"use client";

import { motion } from "motion/react";
import { CornerRightDown, Lock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AdminCrudCard } from "@/components/admin/AdminCrudCard";
import { ScrollMorphCard } from "@/components/motion/MotionPrimitives";
import { KineticInput, KineticTextarea } from "@/components/ui/KineticTypingField";
import { FieldLabel, SelectField } from "@/components/ui/SelectField";
import {
  ADMIN_TAB_MOTION,
  ADMIN_INPUT_CLASS,
  ADMIN_TEXTAREA_CLASS,
  type AdminSetting,
} from "./admin.types";

const SLOT_OPTIONS = [
  "10:00",
  "11:00",
  "13:00",
  "14:00",
  "16:00",
  "17:00",
  "19:00",
  "20:00",
  "21:00",
] as const;

interface AdminSettingsTabProps {
  setting: AdminSetting;
  announcementDraft: string;
  onChangeAnnouncementDraft: (value: string) => void;
  blockDate: string;
  onChangeBlockDate: (value: string) => void;
  bankNameDraft: string;
  onChangeBankNameDraft: (value: string) => void;
  bankAccountNumberDraft: string;
  onChangeBankAccountNumberDraft: (value: string) => void;
  bankAccountHolderDraft: string;
  onChangeBankAccountHolderDraft: (value: string) => void;
  onSettingUpdated: (setting: AdminSetting) => void;
  onRefresh: () => void;
}

export function AdminSettingsTab({
  setting,
  announcementDraft,
  onChangeAnnouncementDraft,
  blockDate,
  onChangeBlockDate,
  bankNameDraft,
  onChangeBankNameDraft,
  bankAccountNumberDraft,
  onChangeBankAccountNumberDraft,
  bankAccountHolderDraft,
  onChangeBankAccountHolderDraft,
  onSettingUpdated,
  onRefresh,
}: AdminSettingsTabProps) {
  const [blockSlot, setBlockSlot] = useState("ALL");
  const [qrisUploading, setQrisUploading] = useState(false);

  async function handleToggleSlotBlock(blocked: boolean) {
    const res = await fetch("/api/admin/slots/block", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: blockDate,
        time_slot: blockSlot,
        blocked,
        reason: blocked ? "Diblokir oleh Owner" : undefined,
      }),
    });
    const json = await res.json();
    if (json.success) {
      onSettingUpdated(json.data.setting);
      toast.success(blocked ? "Slot/tanggal diblokir." : "Blokir dibuka kembali.");
    } else {
      toast.error(json?.error?.message || "Gagal memperbarui blokir slot.");
    }
  }

  async function handleUploadQris(file: File) {
    setQrisUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/shop-setting/qris", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Gambar QRIS berhasil diperbarui.");
        onRefresh();
      } else {
        toast.error(json?.error?.message || "Gagal mengunggah QRIS.");
      }
    } finally {
      setQrisUploading(false);
    }
  }

  async function handleSaveBankSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/shop-setting", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bank_name: bankNameDraft.trim() || null,
        bank_account_number: bankAccountNumberDraft.trim() || null,
        bank_account_holder: bankAccountHolderDraft.trim() || null,
      }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success("Info rekening bank disimpan.");
      onRefresh();
    } else {
      toast.error(json?.error?.message || "Gagal menyimpan rekening bank.");
    }
  }

  return (
    <motion.div
      key="tab-settings"
      {...ADMIN_TAB_MOTION}
      className="grid grid-cols-1 gap-6 lg:grid-cols-2"
    >
      <ScrollMorphCard delay={0} className="h-full">
        <AdminCrudCard className="p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-dashed border-[#00cf78]/30 pb-3">
            <h2 className="font-display text-xl font-bold text-[#f4f3e8] uppercase">
              Pesan Banner Tutup / Darurat
            </h2>
            <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#00cf78]">
              <span>Banner</span>
              <CornerRightDown className="h-3.5 w-3.5 translate-y-0.5" />
            </span>
          </div>
          <div>
            <FieldLabel
              htmlFor="announcement-draft"
              label="Pesan Pengumuman Pelanggan"
              optional
            />
            <KineticTextarea
              id="announcement-draft"
              variant="crt-typewriter"
              accent="mint"
              maxExpectedLength={180}
              rows={3}
              value={announcementDraft}
              onChange={(e) => onChangeAnnouncementDraft(e.target.value)}
              placeholder="Misal: Barbershop tutup sementara hari ini karena ada keperluan mendesak."
              className={`${ADMIN_TEXTAREA_CLASS} pr-12`}
            />
          </div>
          <motion.button
            type="button"
            whileHover={{ y: -1.5, scale: 1.02 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
            onClick={async () => {
              const res = await fetch("/api/admin/shop-setting", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  announcement_message: announcementDraft.trim() || null,
                }),
              });
              if ((await res.json()).success) {
                toast.success("Pesan pengumuman disimpan.");
                onRefresh();
              }
            }}
            className="group relative inline-flex min-h-[44px] items-center gap-2 overflow-hidden border border-[#00cf78]/65 bg-[#00cf78]/12 px-5 font-mono-tech text-xs font-bold uppercase tracking-[0.08em] text-[#c9f2d8] transition-all duration-200 hover:border-[#00cf78] hover:text-[#091510] hover:shadow-[0_0_20px_rgba(0,207,120,0.4)] press-tactile"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-[#00cf78] transition-transform duration-300 ease-out group-hover:translate-x-0"
            />
            <span className="relative z-10">Simpan Pengumuman</span>
            <span className="relative z-10 text-[#00cf78] transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#091510]">
              →
            </span>
          </motion.button>
        </AdminCrudCard>
      </ScrollMorphCard>

      <ScrollMorphCard delay={0.08} className="h-full">
        <AdminCrudCard className="p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-dashed border-[#00cf78]/30 pb-3">
            <h2 className="font-display text-xl font-bold text-[#f4f3e8] uppercase">
              Blokir Slot / Tanggal Tertentu
            </h2>
            <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#00cf78]">
              <span>Jadwal</span>
              <CornerRightDown className="h-3.5 w-3.5 translate-y-0.5" />
            </span>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="block-date" label="Tanggal Target" required />
              <KineticInput
                id="block-date"
                variant="blueprint-ink"
                accent="mint"
                maxExpectedLength={10}
                type="date"
                value={blockDate}
                onChange={(e) => onChangeBlockDate(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} [color-scheme:dark]`}
              />
            </div>
            <SelectField
              id="block-slot"
              label="Pilihan Slot Waktu"
              required
              value={blockSlot}
              onChange={setBlockSlot}
              options={[
                { value: "ALL", label: "Seharian Penuh (ALL)", hint: "Semua Slot" },
                ...SLOT_OPTIONS.map((slot) => ({
                  value: slot,
                  label: `Slot ${slot} WIB`,
                  hint: "1 Jam",
                })),
              ]}
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <motion.button
              type="button"
              whileHover={{ y: -1.5, scale: 1.015 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleToggleSlotBlock(true)}
              className="group relative inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 overflow-hidden border border-[#ea301f]/65 bg-[#ea301f]/15 px-4 font-mono-tech text-xs font-bold uppercase tracking-[0.06em] text-[#ff8b80] transition-colors hover:border-[#ea301f] hover:text-[#f4f3e8] hover:shadow-[0_0_18px_rgba(234,48,31,0.35)] press-tactile"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-[#ea301f] transition-transform duration-300 ease-out group-hover:translate-x-0"
              />
              <Lock className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10">Blokir Slot →</span>
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ y: -1.5, scale: 1.015 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleToggleSlotBlock(false)}
              className="group relative min-h-[44px] flex-1 overflow-hidden border border-[#00cf78]/35 bg-[#090b0a] px-4 font-mono-tech text-xs font-semibold uppercase tracking-[0.06em] text-[#c9f2d8] transition-colors hover:border-[#00cf78] hover:text-[#091510] press-tactile"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-[#00cf78] transition-transform duration-300 ease-out group-hover:translate-x-0"
              />
              <span className="relative z-10">Buka Blokir</span>
            </motion.button>
          </div>

          {setting.blocked_slots.length > 0 && (
            <div className="border-t border-dashed border-[#767676]/45 pt-3 space-y-1 font-mono-tech text-xs text-[#a3a3a3]">
              <p className="text-[#dfdfdf]">Daftar Blokir Aktif:</p>
              {setting.blocked_slots.map((item, idx) => (
                <p key={`${item.date}-${item.timeSlot}-${idx}`}>
                  • {item.date} — {item.timeSlot}
                </p>
              ))}
            </div>
          )}
        </AdminCrudCard>
      </ScrollMorphCard>

      {/* QRIS BARCODE PEMBAYARAN */}
      <ScrollMorphCard delay={0.12} className="h-full">
        <AdminCrudCard className="p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-dashed border-[#00cf78]/30 pb-3">
            <h2 className="font-display text-xl font-bold text-[#f4f3e8] uppercase">
              QRIS Barcode Pembayaran
            </h2>
            <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#00cf78]">
              <span>QRIS</span>
              <CornerRightDown className="h-3.5 w-3.5 translate-y-0.5" />
            </span>
          </div>
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={setting.qris_image_url || "/images/qris-draft.svg"}
              alt="QRIS Eigib Barbershop"
              className="h-36 w-36 border border-dashed border-[#767676] bg-white object-contain p-1.5"
            />
            <div className="space-y-3">
              <p className="font-mono-tech text-xs leading-relaxed text-[#a3a3a3]">
                {setting.qris_image_url
                  ? "QRIS aktif terpasang dan tampil di halaman booking."
                  : "Menggunakan draft/placeholder QRIS. Unggah gambar QRIS resmi (JPG/PNG/WebP)."}
              </p>
              <label className="group inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-dashed border-[#dfdfdf] bg-transparent px-4 font-mono-tech text-xs font-semibold uppercase tracking-[0.06em] text-[#dfdfdf] transition-colors hover:border-[#EB0004] hover:bg-[#EB0004]/10 hover:text-white">
                <span>{qrisUploading ? "Mengunggah..." : "Unggah / Ganti QRIS"}</span>
                <span className="text-[#EB0004] transition-transform duration-200 group-hover:translate-x-1">
                  →
                </span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={qrisUploading}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUploadQris(file);
                  }}
                />
              </label>
            </div>
          </div>
        </AdminCrudCard>
      </ScrollMorphCard>

      {/* REKENING BANK TRANSFER */}
      <ScrollMorphCard delay={0.16} className="h-full">
        <AdminCrudCard className="p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-dashed border-[#00cf78]/30 pb-3">
            <h2 className="font-display text-xl font-bold text-[#f4f3e8] uppercase">
              Rekening Bank Transfer
            </h2>
            <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#00cf78]">
              <span>Bank</span>
              <CornerRightDown className="h-3.5 w-3.5 translate-y-0.5" />
            </span>
          </div>
          <form onSubmit={handleSaveBankSettings} className="space-y-4">
            <div>
              <FieldLabel htmlFor="bank-name" label="Nama Bank" required />
              <KineticInput
                id="bank-name"
                variant="scanner-sweep"
                accent="mint"
                maxExpectedLength={25}
                type="text"
                placeholder="cth: BCA / BRI / Mandiri"
                value={bankNameDraft}
                onChange={(e) => onChangeBankNameDraft(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="bank-acc-num" label="Nomor Rekening" required />
              <KineticInput
                id="bank-acc-num"
                variant="waveform-equalizer"
                accent="mint"
                maxExpectedLength={20}
                type="text"
                placeholder="Nomor rekening transfer aktif"
                value={bankAccountNumberDraft}
                onChange={(e) => onChangeBankAccountNumberDraft(e.target.value)}
                className={`${ADMIN_INPUT_CLASS} pr-14`}
              />
            </div>
            <div>
              <FieldLabel
                htmlFor="bank-acc-holder"
                label="Atas Nama Pemilik Rekening"
                required
              />
              <KineticInput
                id="bank-acc-holder"
                variant="brass-hatch"
                accent="mint"
                maxExpectedLength={35}
                type="text"
                placeholder="Nama pemilik rekening"
                value={bankAccountHolderDraft}
                onChange={(e) => onChangeBankAccountHolderDraft(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <motion.button
              type="submit"
              whileHover={{ y: -1.5, scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 420, damping: 24 }}
              className="group relative inline-flex min-h-[44px] items-center gap-2 overflow-hidden border border-[#00cf78]/65 bg-[#00cf78]/12 px-5 font-mono-tech text-xs font-bold uppercase tracking-[0.08em] text-[#c9f2d8] transition-all duration-200 hover:border-[#00cf78] hover:text-[#091510] hover:shadow-[0_0_20px_rgba(0,207,120,0.4)] press-tactile"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-[#00cf78] transition-transform duration-300 ease-out group-hover:translate-x-0"
              />
              <span className="relative z-10">Simpan Rekening Bank</span>
              <span className="relative z-10 text-[#00cf78] transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#091510]">
                →
              </span>
            </motion.button>
          </form>
        </AdminCrudCard>
      </ScrollMorphCard>
    </motion.div>
  );
}
