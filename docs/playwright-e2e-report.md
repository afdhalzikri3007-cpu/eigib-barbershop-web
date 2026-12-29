# Laporan Pengujian Black-Box End-to-End (Playwright) — Eigib Barbershop

## 1. Identitas Sistem & Lingkungan Pengujian

| Parameter | Nilai |
| --- | --- |
| **Nama Sistem** | Website Resmi & Portal Owner Eigib Barbershop |
| **Lokasi Usaha** | Jl. Mangga I, Kuranji, Kec. Kuranji, Kota Padang, Sumatera Barat 25173 |
| **Arsitektur & Stack** | Next.js 16 (App Router), React 19, TypeScript, Prisma ORM, MySQL |
| **Metode Pengujian** | Black-Box Testing End-to-End (E2E) Otomatis di Browser Nyata |
| **Tool Pengujian** | Playwright (`@playwright/test`) — Engine Chromium |
| **Target Perangkat** | Desktop Chrome (`1280×720`) & Android Mobile — Pixel 7 (`412×915`) |
| **Tanggal Eksekusi** | 29 Desember 2026 |
| **Total Kasus Uji** | **34 Kasus Uji** (17 Skenario Lengkap × 2 Perangkat) |
| **Hasil Keseluruhan** | **34 / 34 LULUS (100% Pass Rate — 0 Error)** |
| **Dokumen Word (.docx)** | [`Laporan_Pengujian_BlackBox_Playwright_Eigib_Barbershop.docx`](./Laporan_Pengujian_BlackBox_Playwright_Eigib_Barbershop.docx) |

---

## 2. Rekapitulasi Hasil Pengujian per Modul

| No | Modul / File Pengujian | Jumlah Skenario | Desktop Chrome | Android Mobile | Status |
| :-: | --- | :-: | :-: | :-: | :-: |
| 1 | Halaman Publik & Responsivitas (`e2e/public-pages.spec.ts`) | 4 | 4 / 4 Lulus | 4 / 4 Lulus | ✅ **LULUS** |
| 2 | Autentikasi & Proteksi Rute (`e2e/auth.spec.ts`) | 4 | 4 / 4 Lulus | 4 / 4 Lulus | ✅ **LULUS** |
| 3 | Booking Dasar & Tiket (`e2e/booking-and-reservations.spec.ts`) | 1 | 1 / 1 Lulus | 1 / 1 Lulus | ✅ **LULUS** |
| 4 | Pembayaran QRIS, Add-on 120m, Verifikasi, Reschedule & Anti-Bentrok (`e2e/payment-reschedule-addons.spec.ts`) | 1 | 1 / 1 Lulus | 1 / 1 Lulus | ✅ **LULUS** |
| 5 | Portal Owner: Akses, Navigasi 8 Tab, Walk-In/No-Show/Selesai, CRUD Penuh, Pengaturan & Laporan (`e2e/admin.spec.ts` & `e2e/admin-cashier-and-crud.spec.ts`) | 4 | 4 / 4 Lulus | 4 / 4 Lulus | ✅ **LULUS** |
| 6 | Profil, Notifikasi, Testimoni + Moderasi, Lupa Password & OAuth Guard (`e2e/profile-notifications-testimonials.spec.ts`) | 3 | 3 / 3 Lulus | 3 / 3 Lulus | ✅ **LULUS** |
| **TOTAL** | **Seluruh Suite Pengujian Black-Box E2E Playwright** | **17 Skenario (34 Run)** | **17 / 17 Lulus** | **17 / 17 Lulus** | ✅ **100% LULUS** |

---

## 3. Tabel Detail 17 Kasus Uji Black-Box End-to-End

| Kode | Modul | Skenario Uji | Aksi / Input | Hasil yang Diharapkan | Desktop | Android |
| :-: | --- | --- | --- | --- | :-: | :-: |
| `BB-E2E-01` | Halaman Publik | Landing Page (`/`) & Responsivitas | Membuka `/`, memeriksa teks utama (`EIGIB`, `Cukur Rambut`), mengecek `scrollWidth <= clientWidth` dan `0 pageerror`. | Status `200`, konten tampil utuh, bebas *horizontal overflow* & bebas error JS. | ✅ Lulus | ✅ Lulus |
| `BB-E2E-02` | Halaman Publik | Katalog Produk *Hair Care* (`/products`) | Membuka `/products` dan memeriksa etalase produk *hair care*. | Status `200`, katalog produk tampil tanpa error. | ✅ Lulus | ✅ Lulus |
| `BB-E2E-03` | Halaman Publik | Cut Archive & Gallery (`/gallery`) | Membuka `/gallery` dan memeriksa galeri hasil potongan. | Status `200`, halaman galeri tampil tanpa error. | ✅ Lulus | ✅ Lulus |
| `BB-E2E-04` | Halaman Publik | Lupa Password & Halaman 404 | Membuka `/forgot-password` dan URL tidak valid `/halaman-yang-tidak-ada-xyz`. | Form lupa password tampil (`200`) dan halaman tidak ditemukan mengembalikan `404`. | ✅ Lulus | ✅ Lulus |
| `BB-E2E-05` | Autentikasi | Validasi Login Gagal (Password Salah) | Mengisi email terdaftar dengan password salah lalu klik `Masuk Sekarang`. | Tetap di `/login` dan muncul pesan error kredensial tidak valid. | ✅ Lulus | ✅ Lulus |
| `BB-E2E-06` | Autentikasi | Login Customer & Akses Profil | Login dengan akun Customer demo lalu membuka `/profile`. | Redirect ke `/` dan halaman `/profile` menampilkan nama & email akun. | ✅ Lulus | ✅ Lulus |
| `BB-E2E-07` | Autentikasi | Registrasi Pelanggan Baru | Mengisi form registrasi (nama, no. WA, email unik, password ≥ 8 karakter) dan submit. | Akun terbuat, sesi aktif, dan diarahkan langsung ke `/booking`. | ✅ Lulus | ✅ Lulus |
| `BB-E2E-08` | Proteksi Rute | Akses `/admin` Tanpa Login | Mengakses `/admin` sebagai pengunjung tanpa sesi login. | Otomatis diarahkan (*redirect*) ke `/login`. | ✅ Lulus | ✅ Lulus |
| `BB-E2E-09` | Proteksi Rute | Akses `/admin` oleh Customer Biasa | Login sebagai Customer biasa lalu mencoba membuka `/admin`. | Akses ditolak; pengguna tidak diizinkan masuk ke `/admin`. | ✅ Lulus | ✅ Lulus |
| `BB-E2E-10` | Booking & Tiket | Booking Dasar, Cek Tiket & Pembatalan Mandiri | Login Customer → pilih slot tersedia di `/booking` → submit → cek kode `EIGIB-...` di `/reservations` → batalkan reservasi. | Reservasi terbuat, tiket tampil di `/reservations`, lalu status berubah `CANCELLED` & slot bebas kembali. | ✅ Lulus | ✅ Lulus |
| `BB-E2E-11` | Pembayaran, Reschedule & Anti-Bentrok | Layanan 120m + Add-on + QRIS → Upload Bukti → Owner Tolak → Upload Ulang → Owner Terima → Anti-Bentrok → Reschedule → Cleanup | Booking layanan 120 menit (kunci 2 slot) + add-on *Hair Care* + QRIS + upload PNG → Owner klik `Tolak` → Customer upload ulang → Owner klik `Terima` → cek slot terkunci `disabled` di `/booking` → Customer `Reschedule` ke H+4 → Cleanup batal. | Seluruh siklus status (`PENDING` → `WAITING_APPROVAL` → `REJECTED` → `WAITING_APPROVAL` → `CONFIRMED`/`PAID`), *anti-double-booking*, dan *reschedule* berjalan akurat. | ✅ Lulus | ✅ Lulus |
| `BB-E2E-12` | Portal Owner | Login Owner & Navigasi 8 Tab + Modal Walk-In | Login Owner → membuka seluruh tab (`Antrean`, `Layanan`, `Produk`, `Gallery`, `Testimoni`, `FAQ`, `Atur Toko`, `Laporan`) dan membuka modal Walk-In. | Seluruh tab dan modal tampil tanpa error JS (`pageerror = 0`). | ✅ Lulus | ✅ Lulus |
| `BB-E2E-13` | Kasir Owner | Walk-In Kasir → No-Show & Selesai (`COMPLETED`) | Owner mencatat tamu Walk-In #1 → klik `Tandai No-Show`; lalu Walk-In #2 → klik `Tandai Selesai`. | Tamu Walk-In tersimpan, status berubah tepat menjadi `NO_SHOW` dan `COMPLETED`. | ✅ Lulus | ✅ Lulus |
| `BB-E2E-14` | CRUD & Laporan Admin | CRUD FAQ & Gallery, Blokir Slot & Filter Laporan | Tambah & Hapus FAQ, Tambah & Hapus Gallery (upload PNG), Blokir & Buka Slot H+6 di `Atur Toko`, serta Filter Tanggal & Reset pada `Laporan`. | Data tersimpan, terhapus bersih saat konfirmasi, blokir slot sinkron, dan periode laporan berubah sesuai filter. | ✅ Lulus | ✅ Lulus |
| `BB-E2E-15` | Akun & Notifikasi | Edit Profil Customer & Panel Notifikasi | Customer membuka panel `LIVE NOTIFICATIONS` (dan klik `Baca Semua`), lalu mengubah nama di `/profile` dan memulihkannya. | Panel notifikasi berfungsi tanpa error dan perubahan profil tersimpan persisten. | ✅ Lulus | ✅ Lulus |
| `BB-E2E-16` | Testimoni & Moderasi | Kirim Testimoni di Beranda → Moderasi Owner | Customer mengirim testimoni di `/#tulis-testimoni` → Owner membuka tab `Testimoni` → `Setujui` lalu `Hapus`. | Testimoni masuk antrean kurasi, berhasil disetujui, dan terhapus bersih setelah uji. | ✅ Lulus | ✅ Lulus |
| `BB-E2E-17` | Keamanan & OAuth | Permintaan Reset Password & Tombol Google OAuth | Verifikasi link `Masuk dengan Google` mengarah ke `/api/auth/google`, lalu submit email terdaftar pada `/forgot-password`. | Link OAuth valid dan form lupa password memproses pengiriman kode verifikasi. | ✅ Lulus | ✅ Lulus |

---

## 4. Lampiran Bukti Screenshot Eksekusi Playwright

### A. Landing Page (Desktop Chrome vs Android Mobile Pixel 7)
![Landing Page - Desktop Chrome](./e2e-screenshots/landing-desktop.png)
![Landing Page - Android Mobile Pixel 7](./e2e-screenshots/landing-mobile.png)

### B. Autentikasi & Profil Pelanggan
![Validasi Login Gagal - Desktop Chrome](./e2e-screenshots/login-error-desktop.png)
![Profil Pelanggan - Desktop Chrome](./e2e-screenshots/profile-desktop.png)

### C. Alur Booking & Tiket Reservasi (Desktop Chrome vs Android Mobile Pixel 7)
![Booking & Tiket Reservasi - Desktop Chrome](./e2e-screenshots/booking-reservations-desktop.png)
![Booking & Tiket Reservasi - Android Mobile Pixel 7](./e2e-screenshots/booking-reservations-mobile.png)

### D. Portal Owner / Admin Dashboard & Moderasi Testimoni
![Admin Dashboard - Desktop Chrome](./e2e-screenshots/admin-desktop.png)
![Admin Dashboard - Android Mobile Pixel 7](./e2e-screenshots/admin-mobile.png)
![Moderasi Testimoni oleh Owner - Desktop Chrome](./e2e-screenshots/testimonial-moderation-desktop.png)

---

## 5. Catatan Batasan & Panduan Menjalankan Ulang

- **Batasan Google OAuth**: Pengujian otomatis memverifikasi keberadaan tombol `Masuk dengan Google` beserta endpoint `/api/auth/google` (`BB-E2E-17`). Autentikasi langsung ke server eksternal Google tidak diotomatisasi karena kebijakan keamanan anti-bot/CAPTCHA pihak Google.
- **Menjalankan seluruh pengujian headless (34 kasus uji)**:
  ```powershell
  npm run test:e2e
  ```
- **Menjalankan dengan browser terbuka (*headed mode*)**:
  ```powershell
  npm run test:e2e:headed
  ```
- **Menjalankan *headed mode* + merekam video (`.webm`) & screenshot (`.png`)**:
  ```powershell
  $env:PW_RECORD="1"; npm run test:e2e:headed
  ```
- **Membuka laporan HTML interaktif Playwright**:
  ```powershell
  npx playwright show-report
  ```
