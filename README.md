# Eigib Barbershop — Web Platform & Reservation System

Website resmi dan sistem reservasi online **Eigib Barbershop** (Jl. Mangga I, Kuranji, Kec. Kuranji, Kota Padang, Sumatera Barat 25173) yang dibangun menggunakan **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, dan **Prisma ORM (MySQL)**.

Dirancang dengan pendekatan **Dark Editorial Architectural** dan **Android Mobile-First** untuk mendukung informasi layanan, etalase produk *hair care*, galeri *lookbook*, reservasi jadwal anti *double-booking*, hingga panel operasional tunggal (*solo operator*) bagi pemilik.

---

## Fitur Utama

### Pelanggan
- **Landing Page & Katalog (`/`):** Profil barbershop, daftar layanan & harga, etalase produk, testimoni pelanggan, serta FAQ.
- **Galeri Lookbook (`/gallery`) & Produk (`/products`):** Eksplorasi hasil potongan rambut dan katalog produk *hair care* (pengambilan di tempat).
- **Reservasi Jadwal Online (`/booking`):** Pemesanan kursi cukur H+0 s.d. H+7, validasi bentrok slot & jam istirahat sholat (`12:00`, `15:00`, `18:00` WIB), catatan gaya rambut, serta pilihan tambahan produk.
- **Tiket & Riwayat Reservasi (`/reservations`):** Pemantauan status reservasi, unggah bukti pembayaran Transfer/QRIS (batas waktu 60 menit), pembatalan, dan *reschedule* mandiri (minimal 1 jam sebelum jadwal).
- **Autentikasi & Profil (`/login`, `/register`, `/forgot-password`, `/profile`):** Login/registrasi akun, Google OAuth, lupa/reset password, serta notifikasi status reservasi.

### Admin / Solo Operator (`/admin`)
- **Manajemen Operasional Toko:** Pengaturan status toko (termasuk tutup darurat), QRIS/rekening, dan blokir slot jadwal.
- **Manajemen Reservasi & Walk-In:** Input tamu *walk-in*, verifikasi pembayaran, penyelesaian layanan, pembatalan, dan penandaan *no-show*.
- **Manajemen Konten (CRUD):** Layanan, produk *hair care*, galeri foto, testimoni, dan FAQ.
- **Laporan Omzet:** Ringkasan pendapatan berdasarkan rentang tanggal serta ekspor/cetak laporan.

---

## Tech Stack

| Kategori | Teknologi |
| :--- | :--- |
| **Framework** | Next.js `16.4.6` (App Router, Turbopack) |
| **UI & Animasi** | React `19.3.0`, Tailwind CSS `v4`, Motion, Lucide React, Sonner |
| **Bahasa & Validasi** | TypeScript `v5`, Zod `v4` |
| **Database & ORM** | MySQL, Prisma ORM `v6.19.3` |
| **Keamanan & Auth** | `jose` (JWT), `bcryptjs`, Google OAuth |
| **Testing & Linting** | Vitest `v3.2.7`, ESLint `v9` |

---

## Struktur Proyek

```text
src/
├── app/                # Halaman App Router & API Route Handlers
│   ├── admin/          # Panel operasional admin
│   ├── api/            # Endpoint REST (auth, booking, admin, upload, dll.)
│   ├── booking/        # Alur reservasi online
│   ├── gallery/        # Galeri lookbook
│   ├── products/       # Etalase produk hair care
│   ├── reservations/   # Tiket digital, reschedule, & upload bukti bayar
│   └── ...             # Login, register, forgot-password, profile
├── components/         # Komponen UI modular (admin, booking, landing, layout, motion, ui)
├── lib/                # Utilitas auth, datetime WIB, format, storage, prisma, export laporan
├── services/           # Business logic & akses database
├── validators/         # Skema validasi Zod
└── __tests__/          # Pengujian otomatis (white-box, black-box, slot, integration)
prisma/
├── schema.prisma       # Skema database MySQL
├── migrations/         # Riwayat migrasi awal
└── seed.ts             # Data awal (seeder)
```

---

## Menjalankan Proyek Secara Lokal

### 1. Prasyarat
- Node.js (disarankan v20+)
- MySQL Server (misal melalui XAMPP di `localhost:3306`)

### 2. Instalasi Dependensi
```bash
npm install
```

### 3. Konfigurasi Environment
Salin file `.env.example` menjadi `.env`, lalu sesuaikan nilainya:
```env
DATABASE_URL="mysql://root:@localhost:3306/eigib_barbershop"
AUTH_SECRET="ganti-dengan-string-acak-minimal-32-karakter"
PAYMENT_EXPIRY_MINUTES="60"
STORAGE_DRIVER="local"
```
*(Tambahkan kredensial Google OAuth di `.env` jika mengaktifkan login Google).*

### 4. Sinkronisasi Database & Seed
```bash
npx prisma db push
npm run db:seed
```
> **Catatan:** Gunakan `npx prisma db push` saat menyiapkan database baru agar seluruh perubahan skema dan enum terbaru langsung tersinkronisasi.

### 5. Jalankan Development Server
```bash
npm run dev
```
Buka [http://localhost:3000](http://localhost:3000) di browser.

---

## Skrip Pengujian & Build

```bash
# Type-checking TypeScript
npx tsc --noEmit

# Linting
npm run lint

# Menjalankan seluruh test (Vitest: white-box, black-box, unit, & integration)
npm test

# Build production
npm run build
```

---

## Dokumen Pendukung
- [PRODUCT.md](./PRODUCT.md) — Konteks produk, target pengguna, dan aturan bisnis Eigib Barbershop.
- [DESIGN.md](./DESIGN.md) — Pedoman desain sistem (*Dark Editorial Architectural*).
- [AGENTS.md](./AGENTS.md) — Aturan agen yang otomatis dihasilkan oleh Next.js (`next dev`).
