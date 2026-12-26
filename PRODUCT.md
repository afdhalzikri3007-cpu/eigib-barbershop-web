# Eigib Barbershop — Product Context

## Ringkasan Produk
Website resmi **Eigib Barbershop** (Jl. Mangga I, Kuranji, Kec. Kuranji, Kota Padang, Sumatera Barat 25173) untuk informasi bisnis, katalog layanan pangkas & perawatan, etalase produk *hair care*, reservasi jadwal online anti *double-booking*, serta panel operasional tunggal bagi pemilik (*solo operator*: **Khibran Hawari**).

## Target Pengguna & Perangkat Utama
- **Pelanggan**: Pengguna smartphone **Android (360px–430px)** maupun desktop yang mencari info jam buka/harga, memesan kursi cukur H+0 s.d. H+7, menulis catatan gaya rambut, menambah produk *hair care* (diambil di tempat), mengunggah bukti bayar atau bayar di tempat, dan memantau tiket digital.
- **Owner / Admin (Solo Operator)**: Khibran Hawari mengelola status toko (termasuk tutup darurat), blokir slot, entri tamu *walk-in*, verifikasi pembayaran, CRUD layanan & produk, dan laporan omzet langsung dari HP atau desktop.

## Aturan Bisnis & Komitmen Platform
- **Tema Wajib**: Dark Theme (karakter visual editorial gelap yang tegas, maskulin, dan modern).
- **Android Mobile-First**: Wajib nyaman di layar sentuh Android (`100dvh`/`100svh`, touch target `>= 44px`, input font `>= 16px` tanpa auto-zoom, `@media (hover: hover)` gating, `overflow-x: hidden`, cepat dimuat di 4G).
- **Jam Operasional & Istirahat**: Buka `10:00` s.d. slot terakhir `21:00` WIB, dengan jam istirahat sholat (`12:00`, `15:00`, `18:00`). Layanan 120 menit sebelum jam istirahat mengunci slot tersebut + slot aktif berikutnya; slot terakhir `21:00` bebas untuk layanan apa pun hingga selesai.
- **Pembayaran & Reschedule**: Transfer/QRIS (batas waktu upload bukti 60 menit) atau Bayar di Tempat (maksimal 1 booking aktif `CASH` per akun). Pelanggan dapat reschedule mandiri minimal 1 jam sebelum jadwal lama.
