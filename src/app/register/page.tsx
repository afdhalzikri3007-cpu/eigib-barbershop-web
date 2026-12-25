"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CornerRightDown, Eye, EyeOff, Lock, Mail, Phone, User } from "lucide-react";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { AuthInteractiveBackdrop } from "@/components/auth/AuthInteractiveBackdrop";
import { NeonTypingButton } from "@/components/ui/CyberButtons";
import { KineticInput } from "@/components/ui/KineticTypingField";
import {
  ParallaxExposureRuler,
  RevealBlock,
  ViewfinderCrosshairs,
} from "@/components/motion/MotionPrimitives";

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/booking";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const filledSteps =
    (name.trim().length >= 2 ? 1 : 0) +
    (phone.trim().length >= 8 ? 1 : 0) +
    (email.includes("@") ? 1 : 0) +
    (password.length >= 8 ? 1 : 0);
  const progressPercent = Math.round((filledSteps / 4) * 100);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        const firstDetail = json?.error?.details?.[0]?.message;
        toast.error(firstDetail || json?.error?.message || "Pendaftaran gagal.");
        return;
      }

      toast.success("Akun berhasil dibuat! Anda langsung login.");
      router.push(redirectTarget);
      router.refresh();
    } catch {
      toast.error("Koneksi gagal. Periksa internet Anda.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-[520px]"
    >
      {/* Top Kala Studio Metadata Bar + Red Callout */}
      <div className="mb-2.5 flex items-end justify-between px-1">
        <span className="font-mono-tech text-[11px] tracking-[0.08em] text-[#767676]">
          <span className="text-[#dfdfdf]">Eigib Studio</span> · Pendaftaran Anggota
        </span>
        <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#EB0004] select-none">
          <span>Member</span>
          <CornerRightDown className="h-3.5 w-3.5 translate-y-1" />
        </span>
      </div>

      {/* Main Kala Dashed Container + DG Viewfinder Crosshairs */}
      <div className="viewfinder-hover dg-glow-hover relative border border-dashed border-[#767676] bg-black/95 p-6 sm:p-8 backdrop-blur-[2px] transition-colors duration-200 hover:border-[#dfdfdf]/60">
        <ViewfinderCrosshairs />

        <ParallaxExposureRuler label="MEMBER // REGISTER" className="mb-5" />

        <div className="border-b border-dashed border-[#767676]/50 pb-5">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#EB0004]">
            [ 02 // AKUN PELANGGAN BARU ]
          </span>
          <h1 className="group/reghead relative mt-2 inline-block cursor-default font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#dfdfdf] uppercase">
            <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/reghead:-translate-y-0.5">
              Daftar
            </span>{" "}
            <span className="inline-block font-editorial-italic font-semibold lowercase text-[#ff6200] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/reghead:translate-x-1.5 group-hover/reghead:text-[#ffffe3]">
              akun
            </span>
          </h1>
          <p className="mt-2 font-mono-tech text-xs leading-relaxed text-[#767676]">
            Daftar sekali untuk reservasi cepat, simpan catatan model rambut, dan lacak tiket digital.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-6">
          <RevealBlock delay={0.04}>
            <label
              htmlFor="reg-name"
              className="block font-mono-tech text-xs sm:text-[13px] tracking-[0.03em] text-[#dfdfdf]"
            >
              Nama Lengkap <span className="text-[#EB0004]">*</span>
            </label>
            <KineticInput
              id="reg-name"
              variant="brass-hatch"
              accent="orange"
              maxExpectedLength={32}
              leftIcon={<User className="h-4 w-4" />}
              wrapperClassName="mt-1.5"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Budi Santoso"
              className="min-h-[46px] w-full rounded-none border-0 border-b border-[#767676] bg-transparent pl-8 pr-16 font-mono-tech text-base text-[#dfdfdf] placeholder:text-[#767676]/55 transition-colors focus:border-[#ff6200] focus:outline-none"
            />
          </RevealBlock>

          <RevealBlock delay={0.08}>
            <label
              htmlFor="reg-phone"
              className="block font-mono-tech text-xs sm:text-[13px] tracking-[0.03em] text-[#dfdfdf]"
            >
              Nomor WhatsApp Aktif <span className="text-[#EB0004]">*</span>
            </label>
            <KineticInput
              id="reg-phone"
              variant="waveform-equalizer"
              accent="orange"
              maxExpectedLength={14}
              leftIcon={<Phone className="h-4 w-4" />}
              wrapperClassName="mt-1.5"
              type="tel"
              required
              autoComplete="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="081234567890"
              className="min-h-[46px] w-full rounded-none border-0 border-b border-[#767676] bg-transparent pl-8 pr-14 font-mono-tech text-base text-[#dfdfdf] placeholder:text-[#767676]/55 transition-colors focus:border-[#ff6200] focus:outline-none"
            />
          </RevealBlock>

          <RevealBlock delay={0.12}>
            <label
              htmlFor="reg-email"
              className="block font-mono-tech text-xs sm:text-[13px] tracking-[0.03em] text-[#dfdfdf]"
            >
              Alamat Email <span className="text-[#EB0004]">*</span>
            </label>
            <KineticInput
              id="reg-email"
              variant="circuit-pulse"
              accent="crimson"
              maxExpectedLength={40}
              leftIcon={<Mail className="h-4 w-4" />}
              wrapperClassName="mt-1.5"
              type="email"
              required
              autoComplete="email"
              autoCapitalize="none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="budi@email.com"
              className="min-h-[46px] w-full rounded-none border-0 border-b border-[#767676] bg-transparent pl-8 pr-4 font-mono-tech text-base text-[#dfdfdf] placeholder:text-[#767676]/55 transition-colors focus:border-[#EB0004] focus:outline-none"
            />
          </RevealBlock>

          <RevealBlock delay={0.16}>
            <label
              htmlFor="reg-password"
              className="block font-mono-tech text-xs sm:text-[13px] tracking-[0.03em] text-[#dfdfdf]"
            >
              Kata Sandi (Min. 8 Karakter){" "}
              <span className="text-[#EB0004]">*</span>
            </label>
            <KineticInput
              id="reg-password"
              variant="matrix-scramble"
              accent="crimson"
              maxExpectedLength={24}
              leftIcon={<Lock className="h-4 w-4" />}
              wrapperClassName="mt-1.5"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="min-h-[46px] w-full rounded-none border-0 border-b border-[#767676] bg-transparent pl-8 pr-28 font-mono-tech text-base text-[#dfdfdf] placeholder:text-[#767676]/55 transition-colors focus:border-[#EB0004] focus:outline-none"
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
                  }
                  aria-pressed={showPassword}
                  className="absolute right-0 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-[#767676] transition-colors hover:text-[#EB0004] focus:outline-none press-tactile"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              }
            />
          </RevealBlock>

          {/* Kala Live Progress Needle */}
          <div className="flex items-center gap-3 pt-1">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#767676] tabular-nums">
              SIAP {filledSteps}/4
            </span>
            <div className="relative flex h-4 flex-1 items-center">
              <div className="w-full border-b border-dashed border-[#767676]/60" />
              <motion.span
                animate={{ left: `${Math.max(4, Math.min(96, progressPercent))}%` }}
                transition={{ type: "spring", stiffness: 280, damping: 24 }}
                aria-hidden="true"
                className="absolute top-0.5 h-3 w-[3px] -translate-x-1/2 bg-[#EB0004]"
              />
            </div>
          </div>

          <RevealBlock delay={0.2}>
            <NeonTypingButton
              idleLabel="DAFTAR AKUN"
              hoverLabel="MULAI BOOKING..."
              loadingLabel="MENDAFTARKAN..."
              loading={loading}
            />
          </RevealBlock>
        </form>

        <div className="mt-7 border-t border-dashed border-[#767676]/50 pt-5 text-center font-mono-tech text-xs text-[#767676]">
          Sudah punya akun?{" "}
          <Link
            href="/login"
            data-cursor="cta"
            data-cursor-label="LOGIN →"
            className="group inline-flex items-center gap-1.5 border-b border-dashed border-[#EB0004] pb-0.5 text-[#dfdfdf] transition-colors hover:text-[#EB0004]"
          >
            <span>Masuk di sini</span>
            <span className="text-[#EB0004] transition-transform duration-200 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

export default function RegisterPage() {
  return (
    <AuthInteractiveBackdrop
      variant="register"
      bottomContent={
        <div className="grid w-full max-w-2xl grid-cols-1 gap-3 border-t border-dashed border-[#767676]/50 pt-6 sm:grid-cols-3">
          {[
            { code: "01", title: "Gratis Daftar", desc: "Langsung aktif untuk booking H+7" },
            { code: "02", title: "Real-Time Slot", desc: "Hindari jam penuh & jeda sholat" },
            { code: "03", title: "Riwayat Tersimpan", desc: "Lacak status & bayar QRIS" },
          ].map((item, idx) => (
            <RevealBlock
              key={item.code}
              delay={idx * 0.06}
              className="mugen-card viewfinder-hover bh-diag-hover group relative overflow-hidden border border-dashed border-[#767676]/60 bg-black/80 p-4 backdrop-blur-md press-tactile"
            >
              <ViewfinderCrosshairs />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[#ff6200] transition-transform duration-200 md:group-hover:scale-x-100"
              />
              <span className="font-mono-tech text-[10px] text-[#ff6200]">{item.code}</span>
              <p className="mt-1 font-display text-sm font-bold text-[#dfdfdf] transition-colors md:group-hover:text-[#ff6200]">
                {item.title}
              </p>
              <p className="mt-0.5 font-mono-tech text-[11px] text-[#767676]">{item.desc}</p>
            </RevealBlock>
          ))}
        </div>
      }
    >
      <Suspense
        fallback={
          <div className="h-96 w-full max-w-[520px] border border-dashed border-[#767676] bg-black/90" />
        }
      >
        <RegisterFormContent />
      </Suspense>
    </AuthInteractiveBackdrop>
  );
}
