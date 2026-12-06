"use client";

import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { PublicServiceItem, PublicShopOverview } from "./LandingExperience";

const SLOT_OPTIONS = [
  "09:00",
  "10:00",
  "11:00",
  "13:00",
  "14:00",
  "16:00",
  "17:00",
  "19:00",
  "20:00",
  "21:00",
];

function getNextDates() {
  const offsetMs = 7 * 60 * 60 * 1000;
  const nowWib = new Date(Date.now() + offsetMs);
  const dayNames = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
  const out: Array<{ ymd: string; label: string }> = [];
  for (let i = 0; i <= 7; i++) {
    const d = new Date(nowWib.getTime() + i * 24 * 60 * 60 * 1000);
    const ymd = d.toISOString().slice(0, 10);
    const label =
      i === 0
        ? `Hari Ini (${String(d.getUTCDate()).padStart(2, "0")} ${monthNames[d.getUTCMonth()]})`
        : `${dayNames[d.getUTCDay()]}, ${String(d.getUTCDate()).padStart(2, "0")} ${monthNames[d.getUTCMonth()]}`;
    out.push({ ymd, label });
  }
  return out;
}

function EyebrowScissorsSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 26 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="5.5" cy="5.5" r="3.5" stroke="#FF7723" strokeWidth="1.6" />
      <circle cx="5.5" cy="14.5" r="3.5" stroke="#FF7723" strokeWidth="1.6" />
      <path
        d="M8.5 7.2L24 16M8.5 12.8L24 4"
        stroke="#FF7723"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="14.2" cy="10" r="1.2" fill="#FF7723" />
    </svg>
  );
}

function AstroxSelectField({
  label,
  value,
  displayText,
  onChange,
  options,
}: {
  label: string;
  value: string;
  displayText: string;
  onChange: (val: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  const hasValue = Boolean(value);

  return (
    <div className="relative flex h-[48px] w-full items-center justify-between border border-[#ffffe3]/20 bg-[#09080a] pl-3.5 pr-1.5 transition-colors duration-200 focus-within:border-[#FF7723]">
      <span
        className={`truncate font-sans text-[15px] ${
          hasValue ? "text-[#ffffe3]" : "text-[#ffffe3]/45"
        }`}
      >
        {hasValue ? displayText : label}
      </span>

      {/* Inset Dark/Accent Square Trigger matching Astrox right chevron box */}
      <span
        aria-hidden="true"
        className="flex h-[34px] w-[34px] shrink-0 items-center justify-center border border-[#ffffe3]/15 bg-[#1c1a1b] text-[#FF7723]"
      >
        <svg viewBox="0 0 12 8" className="h-2.5 w-3" fill="none">
          <path
            d="M1 1.5L6 6.5L11 1.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 z-20 h-full w-full cursor-pointer opacity-0"
      >
        <option value="" className="bg-[#111111] text-[#ffffe3]">
          {label}
        </option>
        {options.map((opt) => (
          <option
            key={opt.value}
            value={opt.value}
            className="bg-[#111111] text-[#ffffe3]"
          >
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/**
 * Quick Booking Section — 100% cloned layout, typography, schedule grid,
 * vertical rising scissors graphic & compact form from Astrox Beauty ("WE ARE AVAILABLE")
 * Calibrated into Eigib Barbershop's dark editorial palette and connected to /booking.
 */
export function AstroxBookingSection({
  shop,
  services,
}: {
  shop: PublicShopOverview;
  services: PublicServiceItem[];
}) {
  const router = useRouter();
  const shouldReduce = useReducedMotion();
  const dates = useMemo(() => getNextDates(), []);

  const [fullName, setFullName] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const selectedService = services.find(
    (s) => String(s.id) === selectedServiceId
  );
  const selectedDateLabel =
    dates.find((d) => d.ymd === selectedDate)?.label || selectedDate;

  function handleQuickReserve(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);

    const params = new URLSearchParams();
    if (selectedServiceId) params.set("serviceId", selectedServiceId);
    if (selectedDate) params.set("date", selectedDate);
    if (selectedTime) params.set("slot", selectedTime);

    const trimmedNote = [
      note.trim(),
      fullName.trim() ? `Pemesan: ${fullName.trim()}` : "",
      phone.trim() ? `WA: ${phone.trim()}` : "",
    ]
      .filter(Boolean)
      .join(" | ");
    if (trimmedNote) params.set("note", trimmedNote);

    const qs = params.toString();
    setTimeout(() => {
      router.push(qs ? `/booking?${qs}` : "/booking");
    }, 320);
  }

  return (
    <section
      id="booking-cepat"
      className="relative overflow-hidden border-t border-[#ffffe3]/15 bg-[#111111] py-20 sm:py-28 lg:py-32 text-[#ffffe3] select-none"
    >
      <div className="mx-auto flex w-full max-w-[1600px] flex-col items-center px-4 sm:px-8 lg:px-12">
        {/* TOP CENTERED HEADER */}
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex items-center gap-2">
            <EyebrowScissorsSvg className="h-[16px] sm:h-[18px] lg:h-[20px] w-auto" />
            <span className="font-fc-condensed text-[18px] font-normal uppercase leading-[22px] tracking-[-0.02em] text-[#ffffe3]/85">
              BOOKING
            </span>
          </div>

          <h2 className="font-fc-condensed text-[48px] sm:text-[76px] md:text-[96px] lg:text-[140px] font-normal uppercase leading-[0.9] lg:leading-[140px] tracking-[-0.04em] text-[#ffffe3]">
            WE ARE AVAILABLE
          </h2>

          <p className="mt-3 max-w-[481px] text-[16px] sm:text-[20px] lg:text-[24px] font-normal leading-[1.6] tracking-[-0.02em] text-[#ffffe3]/75">
            Berdedikasi Memberikan Potongan Presisi &amp; Pelayanan Terbaik
          </p>
        </div>

        {/* MAIN 3-PART ROW: OPENING/CLOSING TIME + CENTER RISING SCISSORS + FORM */}
        <div className="relative mt-14 flex w-full max-w-[1472px] flex-col items-center justify-between gap-12 lg:mt-20 lg:flex-row lg:gap-8">
          {/* LEFT COLUMN: OPENING TIME & CLOSING / PRAYER BREAK */}
          <div className="z-10 flex w-full shrink-0 flex-col items-start justify-between gap-8 py-0 lg:w-[380px] lg:gap-[32px] lg:py-[24px] xl:w-[410px]">
            <div className="flex w-full flex-col items-start gap-4 lg:gap-[24px]">
              <h3 className="font-fc-condensed text-[36px] sm:text-[42px] lg:text-[48px] font-normal uppercase leading-[1.1] tracking-[-0.01em] text-[#ffffe3]">
                JAM OPERASIONAL
              </h3>

              <div className="flex w-full items-center justify-between gap-4">
                <span className="text-[16px] sm:text-[18px] lg:text-[20px] font-medium leading-[1.4] tracking-[-0.02em] text-[#ffffe3]/60">
                  Senin – Kamis
                </span>
                <span className="font-fc-condensed text-[20px] sm:text-[22px] lg:text-[24px] font-normal uppercase leading-[1.1] tracking-[-0.02em] text-[#ffffe3]/90 whitespace-nowrap tabular-nums">
                  {shop.open_time} – {shop.close_time} WIB
                </span>
              </div>

              <div className="flex w-full items-center justify-between gap-4">
                <span className="text-[16px] sm:text-[18px] lg:text-[20px] font-medium leading-[1.4] tracking-[-0.02em] text-[#ffffe3]/60">
                  Jumat – Minggu
                </span>
                <span className="font-fc-condensed text-[20px] sm:text-[22px] lg:text-[24px] font-normal uppercase leading-[1.1] tracking-[-0.02em] text-[#ffffe3]/90 whitespace-nowrap tabular-nums">
                  {shop.open_time} – {shop.close_time} WIB
                </span>
              </div>
            </div>

            {/* Divider Hairline under Opening Time */}
            <div className="h-px w-full bg-[#ffffe3]/15" />

            <div className="flex w-full flex-col items-start gap-4 lg:gap-[24px]">
              <h3 className="font-fc-condensed text-[36px] sm:text-[42px] lg:text-[48px] font-normal uppercase leading-[1.1] tracking-[-0.01em] text-[#ffffe3]">
                JEDA SHOLAT &amp; STUDIO
              </h3>

              <div className="flex w-full items-center justify-between gap-4">
                <span className="text-[16px] sm:text-[18px] lg:text-[20px] font-medium leading-[1.4] tracking-[-0.02em] text-[#ffffe3]/60">
                  Jeda Sholat Wajib
                </span>
                <span className="font-fc-condensed text-[20px] sm:text-[22px] lg:text-[24px] font-normal uppercase leading-[1.1] tracking-[-0.02em] text-[#ffffe3]/90 whitespace-nowrap tabular-nums">
                  {shop.break_slots.length > 0
                    ? `${shop.break_slots.join(" · ")} WIB`
                    : "12.00 · 15.00 · 18.00 WIB"}
                </span>
              </div>

              <div className="flex w-full items-center justify-between gap-4">
                <span className="text-[16px] sm:text-[18px] lg:text-[20px] font-medium leading-[1.4] tracking-[-0.02em] text-[#ffffe3]/60">
                  Status Studio Hari Ini
                </span>
                <span
                  className={`font-fc-condensed text-[20px] sm:text-[22px] lg:text-[24px] font-normal uppercase leading-[1.1] tracking-[-0.02em] whitespace-nowrap ${
                    shop.is_open ? "text-[#FF7723]" : "text-[#ea301f]"
                  }`}
                >
                  {shop.is_open
                    ? `BUKA · ${shop.availableSlotsTodayCount} SLOT`
                    : "TUTUP SEMENTARA"}
                </span>
              </div>
            </div>
          </div>

          {/* CENTER COLUMN: RISING PHOTOREALISTIC BARBER SHEARS ON SCROLL */}
          <motion.div
            initial={shouldReduce ? false : { opacity: 0, y: 180 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none hidden h-[520px] w-[160px] shrink-0 items-center justify-center lg:flex 2xl:h-[560px] 2xl:w-[173px]"
          >
            <Image
              src="/images/astrox-shears.png"
              alt="Gunting Barber Presisi Eigib"
              width={173}
              height={524}
              className="h-full w-full object-contain drop-shadow-[0_25px_25px_rgba(0,0,0,0.45)]"
            />
          </motion.div>

          {/* RIGHT COLUMN: QUICK RESERVATION FORM */}
          <form
            onSubmit={handleQuickReserve}
            className="z-10 flex w-full max-w-[660px] flex-col gap-4"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Nama Lengkap"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-[48px] w-full border border-[#ffffe3]/20 bg-[#09080a] px-3.5 text-[16px] text-[#ffffe3] placeholder:text-[#ffffe3]/45 transition-colors duration-200 focus:border-[#FF7723] focus:outline-none"
              />
              <AstroxSelectField
                label="Pilih Jam"
                value={selectedTime}
                displayText={selectedTime ? `${selectedTime} WIB` : ""}
                onChange={setSelectedTime}
                options={SLOT_OPTIONS.map((t) => ({
                  value: t,
                  label: `${t} WIB`,
                }))}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <AstroxSelectField
                label="Pilih Layanan"
                value={selectedServiceId}
                displayText={selectedService ? selectedService.name : ""}
                onChange={setSelectedServiceId}
                options={services.map((s) => ({
                  value: String(s.id),
                  label: `${s.name} (Rp ${s.price.toLocaleString("id-ID")})`,
                }))}
              />
              <AstroxSelectField
                label="Tanggal (Khibran Hawari)"
                value={selectedDate}
                displayText={selectedDateLabel}
                onChange={setSelectedDate}
                options={dates.map((d) => ({
                  value: d.ymd,
                  label: d.label,
                }))}
              />
            </div>

            <input
              type="tel"
              inputMode="tel"
              placeholder="Nomor WhatsApp"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-[48px] w-full border border-[#ffffe3]/20 bg-[#09080a] px-3.5 text-[16px] text-[#ffffe3] placeholder:text-[#ffffe3]/45 transition-colors duration-200 focus:border-[#FF7723] focus:outline-none"
            />

            <textarea
              placeholder="Catatan Model Rambut (Opsional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="h-[120px] w-full resize-none border border-[#ffffe3]/20 bg-[#09080a] p-3.5 text-[16px] text-[#ffffe3] placeholder:text-[#ffffe3]/45 transition-colors duration-200 focus:border-[#FF7723] focus:outline-none"
            />

            <button
              type="submit"
              data-cursor="cta"
              data-cursor-label="RESERVE ↗"
              className="flex h-[54px] lg:h-[59px] w-full cursor-pointer items-center justify-between bg-[#FF7723] px-6 font-fc-condensed text-[20px] sm:text-[22px] font-normal uppercase tracking-[0.02em] text-[#09080a] transition-all duration-300 hover:bg-[#ffffe3] press-tactile"
            >
              <span>
                {submitted
                  ? "✓ LANJUT KE KONFIRMASI JADWAL..."
                  : "KUNCI KURSI SEKARANG"}
              </span>
              <span className="text-[22px] leading-none" aria-hidden="true">
                {submitted ? "✓" : "↗"}
              </span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
