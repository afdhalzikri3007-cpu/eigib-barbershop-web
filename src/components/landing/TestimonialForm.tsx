"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { CheckCircle2, CornerRightDown, Loader2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { KineticInput, KineticTextarea } from "@/components/ui/KineticTypingField";
import { TESTIMONIAL_SERVICE_OPTIONS } from "@/validators/testimonial";

interface KalaTestimonialFormProps {
  currentUser: { name: string; role: string } | null;
  serviceNames?: string[];
  initialServiceName?: string;
  onSubmitted?: () => void;
  onClose?: () => void;
}

const RATING_OPTIONS = [
  { value: 5, label: "★★★★★ · Presisi Maksimal" },
  { value: 4, label: "★★★★☆ · Rapi & Nyaman" },
  { value: 3, label: "★★★☆☆ · Cukup Baik" },
  { value: 2, label: "★★☆☆☆ · Perlu Perbaikan" },
  { value: 1, label: "★☆☆☆☆ · Kurang Memuaskan" },
];

/**
 * Form Testimoni Pelanggan — Terinspirasi estetika Kala Web Studio (trykala.com):
 * Frame 1px dashed #767676, backdrop blur, input garis bawah murni,
 * marker merah #EB0004 (*), option pills dashed-underline, dan progres jarum merah.
 */
export function KalaTestimonialForm({
  currentUser,
  serviceNames,
  initialServiceName,
  onSubmitted,
  onClose,
}: KalaTestimonialFormProps) {
  const options =
    serviceNames && serviceNames.length > 0
      ? [...serviceNames, "Lainnya"]
      : [...TESTIMONIAL_SERVICE_OPTIONS];

  const [authorName, setAuthorName] = useState(currentUser?.name || "");
  const [selectedService, setSelectedService] = useState<string>(
    initialServiceName || ""
  );
  const [rating, setRating] = useState<number>(5);
  const [headline, setHeadline] = useState("");
  const [quote, setQuote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedReceipt, setSubmittedReceipt] = useState<{
    headline: string;
    author_name: string;
    rating: number;
  } | null>(null);

  const filledSteps =
    (authorName.trim().length >= 2 ? 1 : 0) +
    (rating >= 1 ? 1 : 0) +
    (headline.trim().length >= 4 ? 1 : 0) +
    (quote.trim().length >= 10 ? 1 : 0);
  const progressPercent = Math.round((filledSteps / 4) * 100);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser) {
      toast.error("Silakan masuk ke akun pelanggan terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author_name: authorName.trim(),
          service_name: selectedService || null,
          headline: headline.trim(),
          quote: quote.trim(),
          rating,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message || "Gagal mengirim testimoni.");
        return;
      }

      toast.success("Testimoni dikirim! Menunggu persetujuan Owner untuk tayang.");
      setSubmittedReceipt({
        headline: headline.trim(),
        author_name: authorName.trim(),
        rating,
      });
      setHeadline("");
      setQuote("");
      onSubmitted?.();
    } catch {
      toast.error("Terjadi gangguan jaringan saat mengirim testimoni.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative mx-auto w-full max-w-[760px] text-[#dfdfdf]">
      {/* Header Metadata Bar + Kala Red Callout Annotation */}
      <div className="mb-2.5 flex items-end justify-between px-1">
        <div className="font-mono-tech text-[11px] sm:text-xs tracking-[0.06em] text-[#767676]">
          <span className="text-[#dfdfdf]">Eigib Studio</span> · Padang, Belimbing //{" "}
          <span className="text-[#a3a3a3]">Kirim Testimoni</span>
        </div>

        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] tracking-[0.04em] text-[#EB0004] select-none">
            <span>Review</span>
            <CornerRightDown className="h-3.5 w-3.5 translate-y-1" />
          </span>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup form testimoni"
              className="inline-flex h-8 w-8 items-center justify-center border border-dashed border-[#767676] text-[#767676] transition-colors hover:border-[#EB0004] hover:text-[#dfdfdf]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Kala Studio Dashed Frame */}
      <div className="relative border border-dashed border-[#767676] bg-black/95 p-5 sm:p-8 lg:p-10 backdrop-blur-[2px]">
        {!currentUser ? (
          <div className="space-y-6 py-4">
            <div className="space-y-2 border-b border-dashed border-[#767676]/60 pb-5">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#EB0004]">
                [ SESI PELANGGAN DIPERLUKAN ]
              </p>
              <h3 className="font-mono-tech text-xl sm:text-2xl font-medium text-[#dfdfdf]">
                Masuk untuk mengirim testimoni terverifikasi
              </h3>
              <p className="font-mono-tech text-xs sm:text-sm leading-relaxed text-[#767676]">
                Setiap ulasan pelanggan yang masuk akan diperiksa oleh Owner terlebih dahulu sebelum tayang di etalase beranda Eigib Barbershop.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2">
              <Link
                href="/login"
                className="group inline-flex min-h-[44px] items-center gap-2 border-b border-dashed border-[#EB0004] pb-1 font-mono-tech text-sm text-[#dfdfdf] transition-colors hover:text-[#EB0004]"
              >
                <span>Masuk ke Akun</span>
                <span className="text-[#EB0004] transition-transform duration-200 group-hover:translate-x-1">
                  →
                </span>
              </Link>
              <Link
                href="/register"
                className="group inline-flex min-h-[44px] items-center gap-2 border-b border-dashed border-[#767676] pb-1 font-mono-tech text-sm text-[#a3a3a3] transition-colors hover:border-[#dfdfdf] hover:text-[#dfdfdf]"
              >
                <span>Buat Akun Baru</span>
                <span className="transition-transform duration-200 group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </div>
          </div>
        ) : submittedReceipt ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 py-4"
          >
            <div className="flex items-start gap-3 border-b border-dashed border-[#767676]/60 pb-5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#00cf78]" />
              <div className="space-y-1.5">
                <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#00cf78]">
                  [ TRANSMISI BERHASIL · MENUNGGU KURASI ADMIN ]
                </p>
                <h3 className="font-mono-tech text-lg sm:text-xl text-[#dfdfdf]">
                  “{submittedReceipt.headline}”
                </h3>
                <p className="font-mono-tech text-xs text-[#767676]">
                  Dikirim oleh {submittedReceipt.author_name} ·{" "}
                  {"★".repeat(submittedReceipt.rating)} ({submittedReceipt.rating}/5). Testimoni Anda akan otomatis tampil setelah disetujui Owner di Dashboard Admin.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setSubmittedReceipt(null)}
                className="inline-flex min-h-[44px] items-center gap-2 border-b border-dashed border-[#767676] pb-1 font-mono-tech text-xs uppercase tracking-[0.08em] text-[#a3a3a3] hover:border-[#EB0004] hover:text-[#dfdfdf]"
              >
                Kirim Ulasan Lainnya →
              </button>
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-[44px] items-center gap-2 border border-dashed border-[#767676] px-4 font-mono-tech text-xs uppercase tracking-[0.08em] text-[#dfdfdf] hover:border-[#EB0004] hover:text-[#EB0004]"
                >
                  Selesai
                </button>
              )}
            </div>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-7 sm:space-y-8">
            {/* Field 1: Author Name* */}
            <div>
              <label
                htmlFor="kala-author-name"
                className="block font-mono-tech text-sm tracking-[0.02em] text-[#dfdfdf]"
              >
                Nama Anda <span className="text-[#EB0004]">*</span>
              </label>
              <KineticInput
                id="kala-author-name"
                variant="kala-needle"
                accent="crimson"
                maxExpectedLength={35}
                wrapperClassName="mt-2"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Nama panggilan atau lengkap Anda"
                className="w-full rounded-none border-0 border-b border-[#767676] bg-transparent py-2.5 pr-12 font-mono-tech text-base text-[#dfdfdf] placeholder:text-[#767676]/60 transition-colors focus:border-[#EB0004] focus:outline-none"
              />
            </div>

            {/* Field 2: Service Option Pills (Kala Dashed-Underline Pills) */}
            <div>
              <span className="block font-mono-tech text-sm tracking-[0.02em] text-[#dfdfdf]">
                Layanan yang Dipilih{" "}
                <span className="text-[#EB0004]">(opsional)</span>
              </span>
              <div className="mt-3.5 flex flex-wrap gap-x-6 gap-y-3">
                {options.map((serviceLabel) => {
                  const isSelected = selectedService === serviceLabel;
                  return (
                    <button
                      key={serviceLabel}
                      type="button"
                      onClick={() =>
                        setSelectedService((prev) =>
                          prev === serviceLabel ? "" : serviceLabel
                        )
                      }
                      className={`group relative min-h-[40px] border-b border-dashed pb-1 text-left font-mono-tech text-xs sm:text-sm transition-all duration-200 ${
                        isSelected
                          ? "border-[#EB0004] text-[#dfdfdf]"
                          : "border-transparent text-[#767676] hover:border-[#EB0004]/70 hover:text-[#dfdfdf]"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mr-1.5 inline-block transition-transform duration-200 ${
                          isSelected
                            ? "text-[#EB0004] scale-110"
                            : "text-[#767676]/40 group-hover:text-[#EB0004]"
                        }`}
                      >
                        {isSelected ? "●" : "○"}
                      </span>
                      {serviceLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Field 3: Rating Pills* */}
            <div>
              <span className="block font-mono-tech text-sm tracking-[0.02em] text-[#dfdfdf]">
                Penilaian Hasil Potongan &amp; Pelayanan{" "}
                <span className="text-[#EB0004]">*</span>
              </span>
              <div className="mt-3.5 flex flex-wrap gap-x-6 gap-y-3">
                {RATING_OPTIONS.map((opt) => {
                  const isSelected = rating === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setRating(opt.value)}
                      className={`min-h-[40px] border-b border-dashed pb-1 text-left font-mono-tech text-xs sm:text-sm transition-all duration-200 ${
                        isSelected
                          ? "border-[#EB0004] text-[#dfdfdf]"
                          : "border-transparent text-[#767676] hover:border-[#EB0004]/70 hover:text-[#dfdfdf]"
                      }`}
                    >
                      <span
                        className={`mr-1.5 ${
                          isSelected ? "text-[#EB0004]" : "text-[#767676]/50"
                        }`}
                      >
                        {isSelected ? "■" : "□"}
                      </span>
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Field 4: Headline* */}
            <div>
              <label
                htmlFor="kala-headline"
                className="block font-mono-tech text-sm tracking-[0.02em] text-[#dfdfdf]"
              >
                Kesimpulan Singkat <span className="text-[#EB0004]">*</span>
              </label>
              <KineticInput
                id="kala-headline"
                variant="matrix-scramble"
                accent="orange"
                maxExpectedLength={70}
                wrapperClassName="mt-2"
                type="text"
                required
                minLength={4}
                maxLength={160}
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder='cth: "Skin fade super presisi, datang tepat jam booking"'
                className="w-full rounded-none border-0 border-b border-[#767676] bg-transparent py-2.5 pr-20 font-mono-tech text-base text-[#dfdfdf] placeholder:text-[#767676]/60 transition-colors focus:border-[#EB0004] focus:outline-none"
              />
            </div>

            {/* Field 5: Quote / Review Body* */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="kala-quote"
                  className="block font-mono-tech text-sm tracking-[0.02em] text-[#dfdfdf]"
                >
                  Ceritakan Pengalaman Anda{" "}
                  <span className="text-[#EB0004]">*</span>
                </label>
                <span className="font-mono-tech text-[11px] text-[#767676] tabular-nums">
                  {quote.length}/1000
                </span>
              </div>
              <KineticTextarea
                id="kala-quote"
                variant="waveform-equalizer"
                accent="crimson"
                maxExpectedLength={260}
                wrapperClassName="mt-2"
                required
                minLength={10}
                maxLength={1000}
                rows={3}
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                placeholder="Bagaimana kenyamanan kursi tunggal, konsultasi sebelum potong, atau hasil akhir gaya rambut Anda?"
                className="w-full resize-none rounded-none border-0 border-b border-[#767676] bg-transparent py-2.5 pr-14 font-mono-tech text-base text-[#dfdfdf] placeholder:text-[#767676]/60 transition-colors focus:border-[#EB0004] focus:outline-none"
              />
            </div>

            {/* Bottom Interactive Dashed Ruler + Submit CTA */}
            <div className="flex flex-col gap-5 border-t border-dashed border-[#767676]/50 pt-5 sm:flex-row sm:items-center sm:justify-between">
              {/* Kala Live Progress Needle */}
              <div className="flex flex-1 items-center gap-3">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#767676] tabular-nums">
                  STATUS {filledSteps}/4
                </span>
                <div className="relative h-4 flex-1 max-w-[180px] flex items-center">
                  <div className="w-full border-b border-dashed border-[#767676]" />
                  <motion.span
                    animate={{ left: `${Math.max(4, Math.min(96, progressPercent))}%` }}
                    transition={{ type: "spring", stiffness: 280, damping: 24 }}
                    aria-hidden="true"
                    className="absolute top-0.5 h-3 w-[3px] -translate-x-1/2 bg-[#EB0004]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="group inline-flex min-h-[46px] items-center justify-center gap-3 border border-dashed border-[#dfdfdf] bg-transparent px-6 font-mono-tech text-xs sm:text-sm uppercase tracking-[0.08em] text-[#dfdfdf] transition-all duration-200 hover:border-[#EB0004] hover:bg-[#EB0004]/10 hover:text-white disabled:opacity-50 press-tactile"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-[#EB0004]" />
                    <span>MENGIRIM...</span>
                  </>
                ) : (
                  <>
                    <span>Kirim Testimoni</span>
                    <span className="text-[#EB0004] transition-transform duration-200 group-hover:translate-x-1">
                      →
                    </span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
