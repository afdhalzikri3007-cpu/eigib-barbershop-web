import { escapeHtml, formatRupiah } from "./format";

export interface ReportExportData {
  total_completed_reservations: number;
  total_products_sold: number;
  service_revenue: number;
  product_revenue: number;
  total_revenue: number;
  daily_trend: Array<{
    date: string;
    reservations: number;
    service_revenue: number;
    product_revenue: number;
    total_revenue: number;
  }>;
}

export interface ReportExportOptions {
  startDate?: string;
  endDate?: string;
}

function formatPeriodLabel(options?: ReportExportOptions): string {
  const start = options?.startDate?.trim();
  const end = options?.endDate?.trim();
  if (!start && !end) return "Semua Transaksi Selesai";
  return `${start || "Awal"} s/d ${end || "Sekarang"}`;
}

export function exportReportCsv(
  report: ReportExportData,
  options?: ReportExportOptions
) {
  const today = new Date().toISOString().slice(0, 10);
  const periodLabel = formatPeriodLabel(options);
  const lines = [
    ["LAPORAN OMZET & STATISTIK - EIGIB BARBERSHOP"],
    ["Periode Laporan", periodLabel],
    ["Tanggal Ekspor", today],
    [],
    ["RINGKASAN", "NILAI"],
    ["Total Omzet Bersih", String(report.total_revenue)],
    ["Omzet Layanan Pangkas", String(report.service_revenue)],
    ["Omzet Produk Hair Care", String(report.product_revenue)],
    ["Order Selesai", String(report.total_completed_reservations)],
    ["Produk Terjual", String(report.total_products_sold)],
    [],
    ["REKAP HARIAN"],
    ["Tanggal", "Order", "Omzet Jasa (Rp)", "Omzet Produk (Rp)", "Total Omzet (Rp)"],
    ...report.daily_trend.map((r) => [
      r.date,
      String(r.reservations),
      String(r.service_revenue),
      String(r.product_revenue),
      String(r.total_revenue),
    ]),
  ];
  const csvContent =
    "\uFEFF" +
    lines
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `laporan-eigib-barbershop-${today}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function printReportPdf(
  report: ReportExportData,
  options?: ReportExportOptions
) {
  const today = new Date().toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const periodLabel = formatPeriodLabel(options);
  const rowsHtml =
    report.daily_trend.length === 0
      ? `<tr><td colspan="5" style="text-align:center;padding:12px;color:#666;">Belum ada transaksi selesai.</td></tr>`
      : report.daily_trend
          .map(
            (row) => `
          <tr>
            <td>${escapeHtml(row.date)}</td>
            <td style="text-align:center;">${row.reservations}</td>
            <td style="text-align:right;">${formatRupiah(row.service_revenue)}</td>
            <td style="text-align:right;">${formatRupiah(row.product_revenue)}</td>
            <td style="text-align:right;font-weight:700;">${formatRupiah(row.total_revenue)}</td>
          </tr>`
          )
          .join("");

  const win = window.open("", "_blank", "width=900,height=700");
  if (!win) return;
  win.document.write(`<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Laporan Omzet — Eigib Barbershop</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; color: #141413; margin: 0; padding: 32px; background: #fff; }
    .sheet { max-width: 820px; margin: 0 auto; border: 1px solid #e5e5e0; padding: 28px 32px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #141413; padding-bottom: 16px; margin-bottom: 22px; }
    .brand { display: flex; align-items: center; gap: 12px; }
    .logo-box { width: 40px; height: 40px; background: #ea301f; color: #fff; font-weight: 900; font-size: 22px; display: flex; align-items: center; justify-content: center; letter-spacing: -0.04em; }
    .brand h1 { margin: 0; font-size: 20px; text-transform: uppercase; letter-spacing: 0.04em; }
    .brand p { margin: 2px 0 0; font-size: 11px; color: #666; text-transform: uppercase; letter-spacing: 0.08em; }
    .meta { text-align: right; font-size: 11px; color: #555; line-height: 1.5; }
    .meta strong { color: #141413; text-transform: uppercase; display: block; font-size: 12px; }
    .kpi { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
    .card { border: 1px solid #e2e2dc; border-left: 4px solid #141413; padding: 12px 14px; background: #fafaf8; }
    .card.accent { border-left-color: #ea301f; background: #fff7f6; }
    .card span { display: block; font-size: 10px; text-transform: uppercase; letter-spacing: 0.06em; color: #666; }
    .card strong { display: block; font-size: 16px; margin-top: 6px; font-variant-numeric: tabular-nums; }
    .card.accent strong { color: #ea301f; }
    .section-title { font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #141413; margin: 0 0 10px; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border-bottom: 1px solid #e5e5e0; padding: 9px 10px; font-variant-numeric: tabular-nums; }
    th { background: #141413; color: #ffffe3; text-transform: uppercase; font-size: 10px; letter-spacing: 0.08em; text-align: left; }
    tbody tr:nth-child(even) { background: #fafaf8; }
    tfoot td { border-top: 2px solid #141413; border-bottom: none; font-weight: 700; background: #f3f3ef; }
    .footer { margin-top: 28px; padding-top: 14px; border-top: dashed 1px #ccc; display: flex; justify-content: space-between; font-size: 11px; color: #666; }
    @media print {
      body { padding: 0; }
      .sheet { border: none; padding: 0; }
      .card, th, tbody tr:nth-child(even), tfoot td { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div class="brand">
        <div class="logo-box">E</div>
        <div>
          <h1>Eigib Barbershop</h1>
          <p>Laporan Omzet &amp; Statistik Operasional</p>
        </div>
      </div>
      <div class="meta">
        <strong>Dokumen Resmi Owner</strong>
        Periode: ${escapeHtml(periodLabel)}<br/>
        Dicetak: ${today}<br/>
        Kuranji, Padang · Solo Barber
      </div>
    </div>

    <div class="kpi">
      <div class="card accent"><span>Total Omzet Bersih</span><strong>${formatRupiah(report.total_revenue)}</strong></div>
      <div class="card"><span>Omzet Layanan Pangkas</span><strong>${formatRupiah(report.service_revenue)}</strong></div>
      <div class="card"><span>Omzet Produk Hair Care</span><strong>${formatRupiah(report.product_revenue)}</strong></div>
      <div class="card"><span>Order / Produk Terjual</span><strong>${report.total_completed_reservations} / ${report.total_products_sold}</strong></div>
    </div>

    <h2 class="section-title">Rekapitulasi Harian</h2>
    <table>
      <thead>
        <tr>
          <th>Tanggal</th>
          <th style="text-align:center;">Order</th>
          <th style="text-align:right;">Omzet Jasa</th>
          <th style="text-align:right;">Omzet Produk</th>
          <th style="text-align:right;">Total</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
      <tfoot>
        <tr>
          <td>Total Keseluruhan</td>
          <td style="text-align:center;">${report.total_completed_reservations}</td>
          <td style="text-align:right;">${formatRupiah(report.service_revenue)}</td>
          <td style="text-align:right;">${formatRupiah(report.product_revenue)}</td>
          <td style="text-align:right;color:#ea301f;">${formatRupiah(report.total_revenue)}</td>
        </tr>
      </tfoot>
    </table>

    <div class="footer">
      <span>Eigib Barbershop · Sistem Manajemen Antrean &amp; Kasir</span>
      <span>Owner: Khibran Hawari</span>
    </div>
  </div>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`);
  win.document.close();
}
