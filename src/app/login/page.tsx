"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CornerRightDown, Eye, EyeOff, Lock, User } from "lucide-react";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { AuthInteractiveBackdrop } from "@/components/auth/AuthInteractiveBackdrop";
import { LeftToRightScanButton } from "@/components/ui/CyberButtons";
import { KineticInput } from "@/components/ui/KineticTypingField";
import {
  ParallaxExposureRuler,
  RevealBlock,
  ViewfinderCrosshairs,
} from "@/components/motion/MotionPrimitives";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect");

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const filledSteps =
    (identifier.trim().length >= 2 ? 1 : 0) + (password.length >= 6 ? 1 : 0);
  const progressPercent = Math.round((filledSteps / 2) * 100);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message || "Gagal login.");
        return;
      }

      toast.success(`Selamat datang kembali, ${json.data.user.name}.`);
      const target =
        redirectTarget ||
        (json.data.user.role === "OWNER" ? "/admin" : "/");
      router.push(target);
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
      className="w-full max-w-[500px]"
    >
      {/* Top Kala Studio Metadata Bar + Red Callout */}
      <div className="mb-2.5 flex items-end justify-between px-1">
        <span className="font-mono-tech text-[11px] tracking-[0.08em] text-[#767676]">
          <span className="text-[#dfdfdf]">Eigib Studio</span> · Belimbing, Padang
        </span>
        <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#EB0004] select-none">
          <span>Access</span>
          <CornerRightDown className="h-3.5 w-3.5 translate-y-1" />
        </span>
      </div>

      {/* Main Kala Dashed Container + DG Viewfinder Crosshairs */}
      <div className="viewfinder-hover dg-glow-hover relative border border-dashed border-[#767676] bg-black/95 p-6 sm:p-8 backdrop-blur-[2px] transition-colors duration-200 hover:border-[#dfdfdf]/60">
        <ViewfinderCrosshairs />

        <ParallaxExposureRuler label="AUTH // ACCESS" className="mb-5" />

        <div className="border-b border-dashed border-[#767676]/50 pb-5">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#EB0004]">
            [ 01 // AUTENTIKASI AKUN ]
          </span>
          <h1 className="group/loginhead relative mt-2 inline-block cursor-default font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#dfdfdf] uppercase">
            <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/loginhead:translate-x-1">
              Masuk ke
            </span>{" "}
            <span className="inline-block font-editorial-italic font-semibold lowercase text-[#ff6200] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/loginhead:skew-x-[-6deg] group-hover/loginhead:text-[#EB0004]">
              eigib
            </span>
          </h1>
          <p className="mt-2 font-mono-tech text-xs leading-relaxed text-[#767676]">
            Masuk untuk memesan kursi cukur, melihat tiket digital, atau mengakses portal Owner.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-7">
          <RevealBlock delay={0.04}>
            <label
              htmlFor="login-identifier"
              className="block font-mono-tech text-xs sm:text-[13px] tracking-[0.03em] text-[#dfdfdf]"
            >
              Email atau Username <span className="text-[#EB0004]">*</span>
            </label>
            <KineticInput
              id="login-identifier"
              variant="crt-typewriter"
              accent="crimson"
              maxExpectedLength={36}
              leftIcon={<User className="h-4 w-4" />}
              wrapperClassName="mt-1.5"
              type="text"
              required
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="nama@email.com atau owner"
              className="min-h-[46px] w-full rounded-none border-0 border-b border-[#767676] bg-transparent pl-8 pr-12 font-mono-tech text-base text-[#dfdfdf] placeholder:text-[#767676]/55 transition-colors focus:border-[#EB0004] focus:outline-none"
            />
          </RevealBlock>

          <RevealBlock delay={0.08}>
            <label
              htmlFor="login-password"
              className="block font-mono-tech text-xs sm:text-[13px] tracking-[0.03em] text-[#dfdfdf]"
            >
              Kata Sandi <span className="text-[#EB0004]">*</span>
            </label>
            <KineticInput
              id="login-password"
              variant="scanner-sweep"
              accent="crimson"
              maxExpectedLength={24}
              leftIcon={<Lock className="h-4 w-4" />}
              wrapperClassName="mt-1.5"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="min-h-[46px] w-full rounded-none border-0 border-b border-[#767676] bg-transparent pl-8 pr-20 font-mono-tech text-base text-[#dfdfdf] placeholder:text-[#767676]/55 transition-colors focus:border-[#EB0004] focus:outline-none"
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
              SIAP {filledSteps}/2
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

          {/* Lupa Password */}
          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#767676] transition-colors hover:text-[#EB0004]"
            >
              Lupa Password?
            </Link>
          </div>

          <RevealBlock delay={0.12}>
            <LeftToRightScanButton
              idleLabel="Masuk Sekarang"
              loadingLabel="Memverifikasi..."
              loading={loading}
            />
          </RevealBlock>

          {/* Divider & Google OAuth */}
          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-dashed border-[#767676]/40" />
            <span className="mx-3 shrink-0 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#767676]">
              atau
            </span>
            <div className="flex-grow border-t border-dashed border-[#767676]/40" />
          </div>

          <a
            href="/api/auth/google"
            data-cursor="cta"
            data-cursor-label="GOOGLE →"
            className="flex min-h-[46px] w-full items-center justify-center gap-3 border border-dashed border-[#767676]/70 bg-black/60 px-4 font-mono-tech text-xs uppercase tracking-[0.08em] text-[#dfdfdf] transition-colors hover:border-[#dfdfdf] hover:bg-white/5"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>Masuk dengan Google</span>
          </a>
        </form>

        <div className="mt-7 border-t border-dashed border-[#767676]/50 pt-5 text-center font-mono-tech text-xs text-[#767676]">
          Belum punya akun pelanggan?{" "}
          <Link
            href={
              redirectTarget
                ? `/register?redirect=${encodeURIComponent(redirectTarget)}`
                : "/register"
            }
            data-cursor="cta"
            data-cursor-label="DAFTAR →"
            className="group inline-flex items-center gap-1.5 border-b border-dashed border-[#EB0004] pb-0.5 text-[#dfdfdf] transition-colors hover:text-[#EB0004]"
          >
            <span>Daftar Sekarang</span>
            <span className="text-[#EB0004] transition-transform duration-200 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

export default function LoginPage() {
  return (
    <AuthInteractiveBackdrop
      variant="login"
      bottomContent={
        <div className="grid w-full max-w-2xl grid-cols-1 gap-3 border-t border-dashed border-[#767676]/50 pt-6 sm:grid-cols-3">
          {[
            { code: "01", title: "1 Kursi Terkunci", desc: "Sinkron dengan tamu walk-in" },
            { code: "02", title: "Tiket Digital", desc: "Reschedule & upload bukti mudah" },
            { code: "03", title: "Tanpa Antre", desc: "Datang sesuai slot pilihan Anda" },
          ].map((item, idx) => (
            <RevealBlock
              key={item.code}
              delay={idx * 0.06}
              className="mugen-card viewfinder-hover bh-diag-hover group relative overflow-hidden border border-dashed border-[#767676]/60 bg-black/80 p-4 backdrop-blur-md press-tactile"
            >
              <ViewfinderCrosshairs />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[#EB0004] transition-transform duration-200 md:group-hover:scale-x-100"
              />
              <span className="font-mono-tech text-[10px] text-[#EB0004]">{item.code}</span>
              <p className="mt-1 font-display text-sm font-bold text-[#dfdfdf] transition-colors md:group-hover:text-[#EB0004]">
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
          <div className="h-96 w-full max-w-[500px] border border-dashed border-[#767676] bg-black/90" />
        }
      >
        <LoginFormContent />
      </Suspense>
    </AuthInteractiveBackdrop>
  );
}
