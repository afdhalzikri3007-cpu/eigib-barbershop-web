"use client";

import { motion } from "motion/react";
import {
  ScrollCounter,
  ScrollHairline,
  ScrollMorphCard,
} from "@/components/motion/MotionPrimitives";
import { formatRupiah } from "@/lib/format";
import { exportReportCsv, printReportPdf } from "@/lib/report-export";
import { ADMIN_TAB_MOTION, type AdminReportData } from "./admin.types";

interface AdminReportsTabProps {
  report: AdminReportData;
  startDate: string;
  endDate: string;
  onStartDateChange: (val: string) => void;
  onEndDateChange: (val: string) => void;
  onApplyFilter: () => void;
  onResetFilter: () => void;
  filtering?: boolean;
}

export function AdminReportsTab({
  report,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onApplyFilter,
  onResetFilter,
  filtering = false,
}: AdminReportsTabProps) {
  return (
    <motion.div
      key="tab-reports"
      {...ADMIN_TAB_MOTION}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 border border-[#ffffe3]/20 bg-[#111111] p-4">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label
              htmlFor="report-start-date"
              className="mb-1 block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#a3a3a3]"
            >
              Dari Tanggal
            </label>
            <input
              id="report-start-date"
              type="date"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              className="min-h-[38px] border border-[#ffffe3]/25 bg-black px-3 font-mono-tech text-xs text-[#ffffe3] outline-none focus:border-[#ea301f] [color-scheme:dark]"
            />
          </div>
          <div>
            <label
              htmlFor="report-end-date"
              className="mb-1 block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#a3a3a3]"
            >
              Sampai Tanggal
            </label>
            <input
              id="report-end-date"
              type="date"
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              className="min-h-[38px] border border-[#ffffe3]/25 bg-black px-3 font-mono-tech text-xs text-[#ffffe3] outline-none focus:border-[#ea301f] [color-scheme:dark]"
            />
          </div>
          <button
            type="button"
            disabled={filtering}
            onClick={onApplyFilter}
            className="min-h-[38px] border border-[#ea301f] bg-[#ea301f] px-4 font-mono-tech text-[11px] font-bold uppercase text-[#ffffe3] transition-colors hover:bg-[#ffffe3] hover:border-[#ffffe3] hover:text-[#111111] disabled:opacity-50"
          >
            {filtering ? "Memuat..." : "Terapkan"}
          </button>
          {(startDate || endDate) && (
            <button
              type="button"
              disabled={filtering}
              onClick={onResetFilter}
              className="min-h-[38px] border border-[#ffffe3]/25 bg-black px-3 font-mono-tech text-[11px] uppercase text-[#d4d4d4] transition-colors hover:border-[#ea301f] hover:text-[#ea301f] disabled:opacity-50"
            >
              Reset
            </button>
          )}
        </div>
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#a3a3a3]">
          {startDate || endDate
            ? `Periode: ${startDate || "Awal"} s/d ${endDate || "Sekarang"}`
            : "Periode: Semua Transaksi Selesai"}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ScrollMorphCard
          delay={0}
          className="mugen-card dg-glow-hover border border-[#ffffe3]/20 bg-[#111111] p-5"
        >
          <span className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
            Total Omzet Bersih
          </span>
          <p className="mt-2 font-mono-tech text-2xl font-bold text-[#ea301f]">
            <ScrollCounter value={report.total_revenue} prefix="Rp " />
          </p>
        </ScrollMorphCard>
        <ScrollMorphCard
          delay={0.05}
          className="mugen-card dg-glow-hover border border-[#ffffe3]/20 bg-[#111111] p-5"
        >
          <span className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
            Omzet Layanan Pangkas
          </span>
          <p className="mt-2 font-mono-tech text-2xl font-bold text-[#ffffe3]">
            <ScrollCounter value={report.service_revenue} prefix="Rp " />
          </p>
        </ScrollMorphCard>
        <ScrollMorphCard
          delay={0.1}
          className="mugen-card dg-glow-hover border border-[#ffffe3]/20 bg-[#111111] p-5"
        >
          <span className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
            Omzet Produk Hair Care
          </span>
          <p className="mt-2 font-mono-tech text-2xl font-bold text-[#ffffe3]">
            <ScrollCounter value={report.product_revenue} prefix="Rp " />
          </p>
        </ScrollMorphCard>
        <ScrollMorphCard
          delay={0.15}
          className="mugen-card dg-glow-hover border border-[#ffffe3]/20 bg-[#111111] p-5"
        >
          <span className="font-mono-tech text-[11px] uppercase text-[#a3a3a3]">
            Order Selesai / Produk Terjual
          </span>
          <p className="mt-2 font-mono-tech text-2xl font-bold text-[#ffffe3]">
            <ScrollCounter value={report.total_completed_reservations} format="plain" /> /{" "}
            <ScrollCounter value={report.total_products_sold} format="plain" />
          </p>
        </ScrollMorphCard>
      </div>

      <ScrollMorphCard
        delay={0.1}
        className="mugen-card border border-[#ffffe3]/20 bg-[#111111] p-5"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-lg font-bold text-[#ffffe3] uppercase">
            Rekap Harian
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => exportReportCsv(report, { startDate, endDate })}
              className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#ffffe3]/25 bg-black px-3 py-1.5 font-mono-tech text-[11px] uppercase text-[#ffffe3] transition-colors hover:border-[#ea301f] hover:text-[#ea301f]"
            >
              Ekspor Excel (.CSV)
            </button>
            <button
              type="button"
              onClick={() => printReportPdf(report, { startDate, endDate })}
              className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#ea301f] bg-[#ea301f] px-3 py-1.5 font-mono-tech text-[11px] font-bold uppercase text-[#ffffe3] transition-colors hover:bg-[#ffffe3] hover:border-[#ffffe3] hover:text-[#111111]"
            >
              Cetak / Simpan PDF
            </button>
          </div>
        </div>
        <ScrollHairline className="mb-4" color="bg-[#ffffe3]/15" />
        {report.daily_trend.length === 0 ? (
          <p className="text-sm text-[#a3a3a3]">
            Belum ada transaksi selesai yang tercatat.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono-tech text-xs">
              <thead className="border-b border-[#ffffe3]/15 text-[#a3a3a3] uppercase">
                <tr>
                  <th className="py-2 pr-4">Tanggal</th>
                  <th className="py-2 pr-4">Order</th>
                  <th className="py-2 pr-4">Jasa</th>
                  <th className="py-2 pr-4">Produk</th>
                  <th className="py-2">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ffffe3]/10 text-[#ffffe3]">
                {report.daily_trend.map((row) => (
                  <tr key={row.date}>
                    <td className="py-2.5 pr-4">{row.date}</td>
                    <td className="py-2.5 pr-4">{row.reservations}</td>
                    <td className="py-2.5 pr-4">{formatRupiah(row.service_revenue)}</td>
                    <td className="py-2.5 pr-4">{formatRupiah(row.product_revenue)}</td>
                    <td className="py-2.5 font-bold text-[#ea301f]">
                      {formatRupiah(row.total_revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ScrollMorphCard>
    </motion.div>
  );
}
