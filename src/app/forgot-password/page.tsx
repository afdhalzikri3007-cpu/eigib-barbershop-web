"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthInteractiveBackdrop } from "@/components/auth/AuthInteractiveBackdrop";
import { LeftToRightScanButton } from "@/components/ui/CyberButtons";
import { KineticInput } from "@/components/ui/KineticTypingField";
import { RevealBlock } from "@/components/motion/MotionPrimitives";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "verify">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function handleRequestCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "Gagal mengirim kode reset.");
        return;
      }
      setToken(json?.data?.token || "");
      setInfo(json?.data?.message || "Kode verifikasi telah dikirim.");
      setStep("verify");
    } catch {
      setError("Terjadi kesalahan jaringan.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, token, newPassword }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "Gagal mereset password.");
        return;
      }
      router.push("/login?reset=success");
    } catch {
      setError("Terjadi kesalahan jaringan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthInteractiveBackdrop variant="login">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md border border-dashed border-[#767676]/60 bg-black/85 p-7 sm:p-9 backdrop-blur-md"
      >
        <div className="mb-6 border-b border-dashed border-[#767676]/50 pb-4">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#EB0004]">
            Pemulihan Akun
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold uppercase text-[#dfdfdf]">
            Lupa Password
          </h1>
          <p className="mt-1.5 text-xs text-[#767676]">
            {step === "email"
              ? "Masukkan email terdaftar untuk menerima kode verifikasi 6 digit."
              : "Masukkan kode verifikasi 6 digit dan password baru Anda."}
          </p>
        </div>

        {error && (
          <div className="mb-4 border border-[#EB0004] bg-[#EB0004]/10 px-4 py-3 font-mono-tech text-xs text-[#EB0004]">
            {error}
          </div>
        )}
        {info && (
          <div className="mb-4 border border-[#dfdfdf]/30 bg-white/5 px-4 py-3 font-mono-tech text-xs text-[#dfdfdf]">
            {info}
          </div>
        )}

        {step === "email" ? (
          <form onSubmit={handleRequestCode} className="space-y-5">
            <RevealBlock>
              <label htmlFor="fp-email" className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#dfdfdf]/80">
                Email Terdaftar <span className="text-[#EB0004]">*</span>
              </label>
              <KineticInput
                id="fp-email"
                type="email"
                required
                placeholder="nama@email.com"
                value={email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                variant="kala-needle"
                accent="crimson"
                maxExpectedLength={35}
                className="w-full border-b border-dashed border-[#767676] bg-transparent py-2.5 text-sm text-[#dfdfdf] placeholder:text-[#767676]/60 focus:border-[#EB0004] focus:outline-none"
              />
            </RevealBlock>
            <LeftToRightScanButton
              idleLabel="Kirim Kode Reset"
              loadingLabel="Mengirim..."
              loading={loading}
            />
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-5">
            <RevealBlock>
              <label htmlFor="fp-code" className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#dfdfdf]/80">
                Kode Verifikasi (6 Digit) <span className="text-[#EB0004]">*</span>
              </label>
              <KineticInput
                id="fp-code"
                type="text"
                required
                placeholder="123456"
                value={code}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCode(e.target.value)}
                variant="kala-needle"
                accent="crimson"
                maxExpectedLength={6}
                className="w-full border-b border-dashed border-[#767676] bg-transparent py-2.5 font-mono-tech text-sm tracking-[0.25em] text-[#dfdfdf] placeholder:text-[#767676]/60 focus:border-[#EB0004] focus:outline-none"
              />
            </RevealBlock>
            <RevealBlock delay={0.05}>
              <label htmlFor="fp-pass" className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#dfdfdf]/80">
                Password Baru <span className="text-[#EB0004]">*</span>
              </label>
              <KineticInput
                id="fp-pass"
                type="password"
                required
                placeholder="Minimal 6 karakter"
                value={newPassword}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewPassword(e.target.value)}
                variant="kala-needle"
                accent="crimson"
                maxExpectedLength={24}
                className="w-full border-b border-dashed border-[#767676] bg-transparent py-2.5 text-sm text-[#dfdfdf] placeholder:text-[#767676]/60 focus:border-[#EB0004] focus:outline-none"
              />
            </RevealBlock>
            <LeftToRightScanButton
              idleLabel="Simpan Password Baru"
              loadingLabel="Menyimpan..."
              loading={loading}
            />
          </form>
        )}

        <div className="mt-6 border-t border-dashed border-[#767676]/50 pt-4 text-center font-mono-tech text-xs text-[#767676]">
          <Link href="/login" className="text-[#dfdfdf] hover:text-[#EB0004] transition-colors">
            ← Kembali ke Halaman Login
          </Link>
        </div>
      </motion.div>
    </AuthInteractiveBackdrop>
  );
}
