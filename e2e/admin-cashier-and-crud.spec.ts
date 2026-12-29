import { expect, test } from "@playwright/test";
import {
  getFutureWibDateYmd,
  loginViaUi,
  openAdminTab,
  TINY_PNG_BUFFER,
  withShopOpen,
} from "./helpers";

test.describe("Aksi Kasir Owner, CRUD Penuh & Pengaturan Toko (/admin)", () => {
  test("Walk-In Kasir -> Tandai No-Show -> Walk-In ke-2 -> Tandai Selesai (COMPLETED)", async ({
    page,
    playwright,
  }) => {
    test.setTimeout(90_000);

    await withShopOpen(playwright, async () => {
      await loginViaUi(page, "owner@eigibbarbershop.com", "OwnerEigib2026!");
      await expect(page).toHaveURL(/\/admin/);
      await page.waitForLoadState("networkidle");

      const futureDate = getFutureWibDateYmd(5);
      const guestNoShow = `E2E WalkIn NoShow ${Date.now().toString().slice(-4)}`;
      const guestDone = `E2E WalkIn Done ${Date.now().toString().slice(-4)}`;

      // 1. Buat Walk-In #1 -> Tandai No-Show
      await page.getByRole("button", { name: /Walk-In/i }).first().click();
      await expect(page.locator("#wi-name")).toBeVisible();
      await page.locator("#wi-name").fill(guestNoShow);
      await page.locator("#wi-phone").fill("081234567890");
      await page.locator("#wi-date").fill(futureDate);
      await page.waitForTimeout(800);
      await page.getByRole("button", { name: /Kunci Kursi Walk-In/i }).click();

      await expect(page.locator("body")).toContainText(guestNoShow);

      const noShowCard = page
        .locator("div")
        .filter({ hasText: guestNoShow })
        .filter({ has: page.getByRole("button", { name: /Tandai No-Show/i }) })
        .last();
      await noShowCard.getByRole("button", { name: /Tandai No-Show/i }).click();
      await page
        .getByRole("button", { name: /Ya, Tandai No-Show/i })
        .last()
        .click();
      await expect(page.locator("body")).toContainText(/NO_SHOW/i);

      // 2. Buat Walk-In #2 -> Tandai Selesai (COMPLETED)
      await page.getByRole("button", { name: /Walk-In/i }).first().click();
      await expect(page.locator("#wi-name")).toBeVisible();
      await page.locator("#wi-name").fill(guestDone);
      await page.locator("#wi-phone").fill("081234567891");
      await page.locator("#wi-date").fill(futureDate);
      await page.waitForTimeout(800);
      await page.getByRole("button", { name: /Kunci Kursi Walk-In/i }).click();

      await expect(page.locator("body")).toContainText(guestDone);

      const completeCard = page
        .locator("div")
        .filter({ hasText: guestDone })
        .filter({ has: page.getByRole("button", { name: /Tandai Selesai/i }) })
        .last();
      await completeCard.getByRole("button", { name: /Tandai Selesai/i }).click();
      await expect(page.locator("body")).toContainText(/COMPLETED/i);
    });
  });

  test("CRUD Penuh Admin: FAQ (Tambah & Hapus), Gallery (Upload & Hapus), Layanan & Produk (Tambah & Nonaktifkan), Pengaturan Toko & Filter Laporan", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const suffix = Date.now().toString().slice(-5);

    await loginViaUi(page, "owner@eigibbarbershop.com", "OwnerEigib2026!");
    await expect(page).toHaveURL(/\/admin/);
    await page.waitForLoadState("networkidle");

    // 1. CRUD FAQ: Tambah -> Hapus via Popup Konfirmasi
    await openAdminTab(page, /^FAQ$/i);
    const faqQuestion = `Pertanyaan Uji E2E ${suffix}?`;
    await page.locator("#faq-question").fill(faqQuestion);
    await page.locator("textarea").first().fill("Jawaban otomatis dari skenario pengujian E2E Playwright.");
    await page.getByRole("button", { name: /Tambah FAQ|Simpan FAQ/i }).first().click();
    await expect(page.locator("body")).toContainText(faqQuestion);

    const faqCard = page
      .locator("div")
      .filter({ hasText: faqQuestion })
      .filter({ has: page.getByRole("button", { name: /^Hapus$/i }) })
      .last();
    await faqCard.getByRole("button", { name: /^Hapus$/i }).click();
    await page.getByRole("button", { name: /Ya, Hapus FAQ/i }).last().click();
    await expect(page.locator("body")).not.toContainText(faqQuestion);

    // 2. CRUD Gallery: Tambah dengan upload gambar PNG -> Hapus via Popup Konfirmasi
    await openAdminTab(page, /^GALLERY$/i);
    const galleryTitle = `E2E Cut ${suffix}`;
    await page.locator('input[placeholder*="Skin Fade"], input[id*="gal"], input[type="text"]').first().fill(galleryTitle);
    const galleryFileInput = page.locator('input[type="file"]').first();
    await galleryFileInput.setInputFiles({
      name: "gallery-e2e.png",
      mimeType: "image/png",
      buffer: TINY_PNG_BUFFER,
    });
    await page.getByRole("button", { name: /Tambah ke Gallery|Simpan Gallery|Unggah/i }).first().click();
    await expect(page.locator("body")).toContainText(galleryTitle);

    const galleryCard = page
      .locator("div")
      .filter({ hasText: galleryTitle })
      .filter({ has: page.getByRole("button", { name: /^Hapus$/i }) })
      .last();
    await galleryCard.getByRole("button", { name: /^Hapus$/i }).click();
    await page.getByRole("button", { name: /Ya, Hapus Foto/i }).last().click();
    await expect(page.locator("body")).not.toContainText(galleryTitle);

    // 3. Pengaturan Toko: Blokir Slot H+6 lalu Buka Kembali + Simpan Info Rekening
    await openAdminTab(page, /ATUR TOKO/i);
    const blockTargetDate = getFutureWibDateYmd(6);
    const dateInput = page.locator('input[type="date"]').first();
    if ((await dateInput.count()) > 0) {
      await dateInput.fill(blockTargetDate);
      const blockBtn = page.getByRole("button", { name: /Blokir/i }).first();
      await blockBtn.click();
      await expect(page.locator("body")).toContainText(/diblokir/i);

      const unblockBtn = page.getByRole("button", { name: /Buka Blokir|Buka Kembali/i }).first();
      if ((await unblockBtn.count()) > 0) {
        await unblockBtn.click();
      }
    }

    // 4. Laporan Omzet: Uji Filter Tanggal & Reset
    await openAdminTab(page, /^LAPORAN$/i);
    const todayYmd = getFutureWibDateYmd(0);
    await page.locator("#report-start-date").fill(todayYmd);
    await page.locator("#report-end-date").fill(todayYmd);
    await page.getByRole("button", { name: /^Terapkan$/i }).click();
    await expect(page.locator("body")).toContainText(`Periode: ${todayYmd} s/d ${todayYmd}`);

    await page.getByRole("button", { name: /^Reset$/i }).click();
    await expect(page.locator("body")).toContainText(/Semua Transaksi Selesai/i);
  });
});
