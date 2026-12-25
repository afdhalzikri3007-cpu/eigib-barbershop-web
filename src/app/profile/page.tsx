"use client";

import { motion } from "motion/react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  Ticket,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { KineticInput } from "@/components/ui/KineticTypingField";
import {
  RevealBlock,
  ScrollHairline,
  ScrollMovingSectionBg,
  ScrollParallaxHeader,
  ViewfinderCrosshairs,
} from "@/components/motion/MotionPrimitives";

interface UserProfile {
  id: number;
  name: string;
  username: string | null;
  email: string;
  phone: string;
  role: "CUSTOMER" | "OWNER";
  created_at: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchProfile() {
      try {
        const res = await fetch("/api/auth/profile", { cache: "no-store" });
        if (!active) return;
        if (res.status === 401) {
          setUnauthorized(true);
          return;
        }
        const json = await res.json();
        if (active && json.success && json.data?.user) {
          const user: UserProfile = json.data.user;
          setProfile(user);
          setName(user.name);
          setPhone(user.phone);
        }
      } catch {
        if (active) {
          toast.error("Gagal memuat profil akun.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void fetchProfile();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;

    const payload: {
      name?: string;
      phone?: string;
      current_password?: string;
      new_password?: string;
    } = {};

    if (name.trim() !== profile.name) payload.name = name.trim();
    if (phone.trim() !== profile.phone) payload.phone = phone.trim();
    if (newPassword.trim().length > 0) {
      payload.current_password = currentPassword;
      payload.new_password = newPassword;
    }

    if (Object.keys(payload).length === 0) {
      toast.info("Tidak ada perubahan yang perlu disimpan.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message || "Gagal memperbarui profil.");
        return;
      }
      const updated: UserProfile = json.data.user;
      setProfile(updated);
      setName(updated.name);
      setPhone(updated.phone);
      setCurrentPassword("");
      setNewPassword("");
      toast.success("Profil berhasil diperbarui.");
      router.refresh();
    } catch {
      toast.error("Koneksi terputus saat menyimpan profil.");
    } finally {
      setSaving(false);
    }
  }

  if (unauthorized) {
    return (
      <RevealBlock className="mx-auto flex min-h-[60dvh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <User className="h-10 w-10 text-[#ea301f]" />
        <h1 className="mt-4 font-display text-3xl font-bold text-[#ffffe3] uppercase">
          Masuk untuk Mengelola Profil
        </h1>
        <p className="mt-2 text-sm text-[#a3a3a3]">
          Perbarui nama, nomor WhatsApp, dan kata sandi akun Anda setelah masuk.
        </p>
        <Link
          href="/login?redirect=/profile"
          className="mt-6 inline-flex min-h-[48px] items-center bg-[#ffffe3] px-6 py-3 font-mono-tech text-xs font-semibold uppercase text-[#09080a] press-tactile hover:bg-[#ea301f] hover:text-[#ffffe3]"
        >
          Masuk ke Akun
        </Link>
      </RevealBlock>
    );
  }

  return (
    <div className="relative overflow-hidden">
      <ScrollMovingSectionBg watermark="PROFILE" accent="#ff6200" direction={-1} />
      <div className="relative z-10 mx-auto max-w-4xl px-4 py-8 sm:px-8 sm:py-12">
        <ScrollParallaxHeader
          eyebrow="[ PENGATURAN AKUN PELANGGAN ]"
          title="Profil"
          accentWord="saya"
          exposureLabel="ACCOUNT // IDENTITY"
          subtitle="Kelola identitas akun yang tampil pada tiket reservasi dan riwayat kunjungan Anda."
          action={
            <Link
              href="/reservations"
              className="inline-flex min-h-[44px] items-center gap-2 border border-[#ffffe3]/20 bg-[#111111] px-4 py-2 font-mono-tech text-xs uppercase text-[#ffffe3] transition-colors hover:border-[#ea301f] hover:text-[#ea301f] press-tactile"
            >
              <Ticket className="h-3.5 w-3.5" /> Tiket &amp; Riwayat
            </Link>
          }
        />

        {loading || !profile ? (
          <div className="space-y-4">
            <div className="h-32 animate-pulse border border-[#ffffe3]/15 bg-[#111111]" />
            <div className="h-72 animate-pulse border border-[#ffffe3]/15 bg-[#111111]" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Identity Summary Card */}
            <RevealBlock className="lg:col-span-5">
              <div className="group/card relative overflow-hidden p-[1.5px]">
                {/* Animated Conic Border Sweep */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-[120%] animate-[spin_6s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_260deg,#ff6200_310deg,#ea301f_345deg,transparent_360deg)] opacity-75 transition-opacity duration-300 group-hover/card:opacity-100"
                />
                <div className="viewfinder-hover relative border border-dashed border-[#767676]/60 bg-[#111111] p-6">
                  <ViewfinderCrosshairs />
                <div className="flex items-center justify-between border-b border-dashed border-[#767676]/50 pb-4">
                  <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#ff6200]">
                    [ ID ANGGOTA ]
                  </span>
                  <span className="inline-flex items-center gap-1.5 border border-[#00cf78]/40 bg-[#00cf78]/10 px-2.5 py-0.5 font-mono-tech text-[10px] uppercase text-[#00cf78]">
                    <ShieldCheck className="h-3 w-3" />
                    {profile.role}
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#767676]">
                      Nama Tercatat
                    </span>
                    <p className="mt-1 font-display text-2xl font-bold text-[#ffffe3]">
                      {profile.name}
                    </p>
                  </div>

                  <ScrollHairline color="bg-[#ffffe3]/10" />

                  <div className="space-y-2.5 font-mono-tech text-xs text-[#d4d4d4]">
                    <div className="flex items-center gap-2.5">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-[#ea301f]" />
                      <span className="truncate">{profile.email}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-[#ff6200]" />
                      <span>{profile.phone}</span>
                    </div>
                    {profile.username && (
                      <div className="flex items-center gap-2.5">
                        <User className="h-3.5 w-3.5 shrink-0 text-[#a3a3a3]" />
                        <span>@{profile.username}</span>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-dashed border-[#767676]/40 pt-4 font-mono-tech text-[11px] text-[#767676]">
                    Bergabung sejak{" "}
                    <span className="text-[#d4d4d4]">
                      {new Date(profile.created_at).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              </div>
              </div>
            </RevealBlock>

            {/* Right Edit Profile Form */}
            <RevealBlock delay={0.08} className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                className="viewfinder-hover group/form relative overflow-hidden border border-[#ffffe3]/20 bg-[#111111] p-6 sm:p-8 space-y-6"
              >
                {/* Animated Top Border Laser Sweep */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] -translate-x-full bg-gradient-to-r from-transparent via-[#ea301f] to-[#ff6200] animate-[shimmer_3.5s_ease-in-out_infinite]"
                />
                <ViewfinderCrosshairs />

                <div className="border-b border-[#ffffe3]/10 pb-4">
                  <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#ea301f]">
                    [ EDIT DATA PROFIL ]
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-bold text-[#ffffe3] uppercase">
                    Perbarui Informasi
                  </h2>
                </div>

                <div>
                  <label
                    htmlFor="profile-name"
                    className="block font-mono-tech text-xs tracking-[0.03em] text-[#dfdfdf]"
                  >
                    Nama Lengkap <span className="text-[#ea301f]">*</span>
                  </label>
                  <KineticInput
                    id="profile-name"
                    variant="brass-hatch"
                    accent="orange"
                    maxExpectedLength={40}
                    leftIcon={<User className="h-4 w-4" />}
                    wrapperClassName="mt-1.5"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama lengkap Anda"
                    className="min-h-[46px] w-full rounded-none border-0 border-b border-[#767676] bg-transparent pl-8 pr-12 font-mono-tech text-base text-[#dfdfdf] placeholder:text-[#767676]/55 transition-colors focus:border-[#ff6200] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-phone"
                    className="block font-mono-tech text-xs tracking-[0.03em] text-[#dfdfdf]"
                  >
                    Nomor WhatsApp Aktif <span className="text-[#ea301f]">*</span>
                  </label>
                  <KineticInput
                    id="profile-phone"
                    variant="waveform-equalizer"
                    accent="orange"
                    maxExpectedLength={15}
                    leftIcon={<Phone className="h-4 w-4" />}
                    wrapperClassName="mt-1.5"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="081234567890"
                    className="min-h-[46px] w-full rounded-none border-0 border-b border-[#767676] bg-transparent pl-8 pr-12 font-mono-tech text-base text-[#dfdfdf] placeholder:text-[#767676]/55 transition-colors focus:border-[#ff6200] focus:outline-none"
                  />
                </div>

                <div className="border-t border-dashed border-[#767676]/50 pt-5 space-y-5">
                  <div>
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#a3a3a3]">
                      Ganti Kata Sandi (Opsional)
                    </span>
                    <p className="mt-1 text-xs text-[#767676]">
                      Kosongkan jika tidak ingin mengubah kata sandi.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="profile-current-pass"
                      className="block font-mono-tech text-xs tracking-[0.03em] text-[#dfdfdf]"
                    >
                      Kata Sandi Saat Ini
                    </label>
                    <KineticInput
                      id="profile-current-pass"
                      variant="scanner-sweep"
                      accent="crimson"
                      maxExpectedLength={24}
                      leftIcon={<Lock className="h-4 w-4" />}
                      wrapperClassName="mt-1.5"
                      type={showCurrentPassword ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Masukkan kata sandi lama"
                      className="min-h-[46px] w-full rounded-none border-0 border-b border-[#767676] bg-transparent pl-8 pr-16 font-mono-tech text-base text-[#dfdfdf] placeholder:text-[#767676]/55 transition-colors focus:border-[#ea301f] focus:outline-none"
                      rightSlot={
                        <button
                          type="button"
                          onClick={() => setShowCurrentPassword((p) => !p)}
                          aria-label="Toggle kata sandi saat ini"
                          className="absolute right-0 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-[#767676] hover:text-[#ea301f]"
                        >
                          {showCurrentPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      }
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="profile-new-pass"
                      className="block font-mono-tech text-xs tracking-[0.03em] text-[#dfdfdf]"
                    >
                      Kata Sandi Baru
                    </label>
                    <KineticInput
                      id="profile-new-pass"
                      variant="crt-typewriter"
                      accent="crimson"
                      maxExpectedLength={24}
                      leftIcon={<CheckCircle2 className="h-4 w-4" />}
                      wrapperClassName="mt-1.5"
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimal 8 karakter"
                      className="min-h-[46px] w-full rounded-none border-0 border-b border-[#767676] bg-transparent pl-8 pr-16 font-mono-tech text-base text-[#dfdfdf] placeholder:text-[#767676]/55 transition-colors focus:border-[#ea301f] focus:outline-none"
                      rightSlot={
                        <button
                          type="button"
                          onClick={() => setShowNewPassword((p) => !p)}
                          aria-label="Toggle kata sandi baru"
                          className="absolute right-0 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-[#767676] hover:text-[#ea301f]"
                        >
                          {showNewPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      }
                    />
                  </div>
                </div>

                <motion.button
                  type="submit"
                  disabled={saving}
                  whileTap={{ scale: 0.985 }}
                  data-cursor="cta"
                  data-cursor-label="SIMPAN"
                  className="cta-wipe relative flex min-h-[48px] w-full items-center justify-center gap-2 overflow-hidden bg-[#ffffe3] px-6 py-3 font-mono-tech text-xs font-bold uppercase tracking-[0.08em] text-[#09080a] disabled:opacity-50 press-tactile"
                >
                  <span className="cta-wipe-bg absolute inset-0 translate-y-full bg-[#ea301f] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]" />
                  <span className="relative z-10 flex items-center gap-2">
                    <Save className="h-4 w-4" />
                    {saving ? "Menyimpan..." : "Simpan Perubahan"}
                  </span>
                </motion.button>
              </form>
            </RevealBlock>
          </div>
        )}
      </div>
    </div>
  );
}
