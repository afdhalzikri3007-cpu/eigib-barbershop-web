"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Lock, Mail, Phone, User } from "lucide-react";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import {
  ParallaxExposureRuler,
  RevealBlock,
  ScrollHairline,
  ViewfinderCrosshairs,
} from "@/components/MotionPrimitives";

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/booking";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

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
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
      className="viewfinder-hover dg-glow-hover relative w-full max-w-md border border-[#ffffe3]/20 bg-[#111111] p-6 sm:p-8 transition-colors duration-200 hover:border-[#ffffe3]/40"
    >
      <ViewfinderCrosshairs />

      <ParallaxExposureRuler label="MEMBER // REGISTER" className="mb-5" />

      <div className="pb-5">
        <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#ea301f]">
          Akun Pelanggan Baru
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-[#ffffe3] uppercase">
          Daftar Akun
        </h1>
        <p className="mt-1.5 text-sm text-[#a3a3a3]">
          Daftar sekali untuk reservasi cepat, simpan catatan model rambut, dan lacak tiket.
        </p>
      </div>
      <ScrollHairline color="bg-[#ffffe3]/15" />

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <RevealBlock delay={0.04}>
          <label className="mb-1.5 block font-mono-tech text-xs uppercase text-[#a3a3a3]">
            Nama Lengkap
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a3a3a3]" />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Budi Santoso"
              className="min-h-[48px] w-full border border-[#ffffe3]/20 bg-[#09080a] pl-10 pr-4 text-base text-[#ffffe3] placeholder:text-[#737373] focus:border-[#ea301f] focus:outline-none"
            />
          </div>
        </RevealBlock>

        <RevealBlock delay={0.08}>
          <label className="mb-1.5 block font-mono-tech text-xs uppercase text-[#a3a3a3]">
            Nomor WhatsApp Aktif
          </label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a3a3a3]" />
            <input
              type="tel"
              required
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="081234567890"
              className="min-h-[48px] w-full border border-[#ffffe3]/20 bg-[#09080a] pl-10 pr-4 text-base text-[#ffffe3] placeholder:text-[#737373] focus:border-[#ea301f] focus:outline-none"
            />
          </div>
        </RevealBlock>

        <RevealBlock delay={0.12}>
          <label className="mb-1.5 block font-mono-tech text-xs uppercase text-[#a3a3a3]">
            Alamat Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a3a3a3]" />
            <input
              type="email"
              required
              autoCapitalize="none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="budi@email.com"
              className="min-h-[48px] w-full border border-[#ffffe3]/20 bg-[#09080a] pl-10 pr-4 text-base text-[#ffffe3] placeholder:text-[#737373] focus:border-[#ea301f] focus:outline-none"
            />
          </div>
        </RevealBlock>

        <RevealBlock delay={0.16}>
          <label className="mb-1.5 block font-mono-tech text-xs uppercase text-[#a3a3a3]">
            Kata Sandi (Min. 8 Karakter)
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a3a3a3]" />
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="min-h-[48px] w-full border border-[#ffffe3]/20 bg-[#09080a] pl-10 pr-4 text-base text-[#ffffe3] placeholder:text-[#737373] focus:border-[#ea301f] focus:outline-none"
            />
          </div>
        </RevealBlock>

        <RevealBlock delay={0.2}>
          <motion.button
            type="submit"
            disabled={loading}
            whileTap={{ scale: 0.98 }}
            data-cursor="cta"
            data-cursor-label="DAFTAR →"
            className="cta-wipe relative overflow-hidden mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#ffffe3] px-5 py-3 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#09080a] press-tactile disabled:opacity-50"
          >
            <span className="cta-wipe-bg absolute inset-0 translate-y-full bg-[#ea301f] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]" />
            <span className="relative z-10 flex items-center gap-2 transition-colors duration-200 hover:text-[#ffffe3]">
              {loading ? "Mendaftarkan..." : "Daftar & Mulai Booking"}
              <ArrowRight className="h-4 w-4" />
            </span>
          </motion.button>
        </RevealBlock>
      </form>

      <ScrollHairline className="mt-6" color="bg-[#ffffe3]/15" delay={0.22} />
      <div className="pt-5 text-center font-mono-tech text-xs text-[#a3a3a3]">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          data-cursor="cta"
          data-cursor-label="LOGIN →"
          className="bh-link-brackets inline-flex items-center gap-0.5 border-b border-[#ea301f] text-[#ffffe3] hover:text-[#ea301f]"
        >
          <span className="bh-bracket opacity-0 text-[#ea301f] transition-opacity duration-150">[</span>
          <span>Masuk di sini</span>
          <span className="bh-bracket opacity-0 text-[#ea301f] transition-opacity duration-150">]</span>
        </Link>
      </div>
    </motion.div>
  );
}

export default function RegisterPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100dvh-10rem)] max-w-[1600px] flex-col items-center justify-center gap-10 px-4 py-12">
      <Suspense fallback={<div className="h-96 w-full max-w-md border border-[#ffffe3]/15 bg-[#111111]" />}>
        <RegisterFormContent />
      </Suspense>

      <div className="grid w-full max-w-2xl grid-cols-1 gap-3 border-t border-[#ffffe3]/15 pt-6 sm:grid-cols-3">
        {[
          { code: "01", title: "Gratis Daftar", desc: "Langsung aktif untuk booking H+7" },
          { code: "02", title: "Real-Time Slot", desc: "Hindari jam penuh & jeda sholat" },
          { code: "03", title: "Riwayat Tersimpan", desc: "Lacak status & bayar QRIS" },
        ].map((item, idx) => (
          <RevealBlock key={item.code} delay={idx * 0.06} className="mugen-card group relative overflow-hidden border border-[#ffffe3]/15 bg-[#111111] p-4">
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[#ea301f] transition-transform duration-200 md:group-hover:scale-x-100" />
            <span className="font-mono-tech text-[10px] text-[#ea301f]">{item.code}</span>
            <p className="mt-1 font-display text-sm font-bold text-[#ffffe3] transition-colors md:group-hover:text-[#ea301f]">{item.title}</p>
            <p className="mt-0.5 text-xs text-[#a3a3a3]">{item.desc}</p>
          </RevealBlock>
        ))}
      </div>
    </div>
  );
}
